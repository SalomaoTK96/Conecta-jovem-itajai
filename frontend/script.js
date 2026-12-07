
// =========================
// TEMA CLARO E ESCURO
// =========================

const themeButton = document.querySelector(".theme-button");
const temaSalvo = localStorage.getItem("tema");

if (temaSalvo === "dark") {
    document.documentElement.setAttribute("data-theme", "dark");
} else {
    document.documentElement.removeAttribute("data-theme");
}

if (themeButton) {
    themeButton.addEventListener("click", () => {
        const temaEscuro =
            document.documentElement.getAttribute("data-theme") === "dark";

        if (temaEscuro) {
            document.documentElement.removeAttribute("data-theme");
            localStorage.setItem("tema", "light");
        } else {
            document.documentElement.setAttribute("data-theme", "dark");
            localStorage.setItem("tema", "dark");
        }
    });
}

// =========================
// VALIDAÇÃO DAS SENHAS
// =========================

// Cada formulário que confere senha limpa o aviso de "não coincidem" assim que
// a pessoa volta a digitar. O envio em si fica com o dono de cada formulário,
// mais abaixo: aqui não entra manipulador de envio, senão o mesmo formulário
// teria dois donos brigando pelo mesmo clique.
document.querySelectorAll(".auth-form").forEach((form) => {
    const confirmarSenha = form.querySelector("#confirmar-senha");

    if (!confirmarSenha) {
        return;
    }

    confirmarSenha.addEventListener("input", () => {
        confirmarSenha.setCustomValidity("");
    });
});

const nascimento = document.querySelector("#nascimento");
const dadosResponsavel = document.querySelector("#dados-responsavel");
const responsavel = document.querySelector("#responsavel");
const consentimento = document.querySelector("#consentimento");

if (nascimento && dadosResponsavel && responsavel && consentimento) {
    function verificarIdade() {
        if (!nascimento.value) {
            dadosResponsavel.hidden = true;
            responsavel.required = false;
            consentimento.required = false;
            return;
        }

        const hoje = new Date();
        const dataNascimento = new Date(`${nascimento.value}T00:00:00`);

        let idade = hoje.getFullYear() - dataNascimento.getFullYear();

        const aindaNaoFezAniversario =
            hoje.getMonth() < dataNascimento.getMonth() ||
            (hoje.getMonth() === dataNascimento.getMonth() &&
             hoje.getDate() < dataNascimento.getDate());

        if (aindaNaoFezAniversario) idade--;

        // Só pede responsável de quem está dentro da faixa de 14 a 24 (RN09).
        // Sem esta conferência, alguém de 13 anos ficava preso num campo de
        // responsável obrigatório em vez de receber o aviso de que a
        // plataforma não atende essa idade.
        const dentroDaFaixa = idade >= 14 && idade <= 24;
        const precisaResponsavel = dentroDaFaixa && idade < 16;

        dadosResponsavel.hidden = !precisaResponsavel;
        responsavel.required = precisaResponsavel;
        consentimento.required = precisaResponsavel;
    }

    nascimento.addEventListener("change", verificarIdade);
    verificarIdade();
}
// =========================
// CADASTRO DE JOVEM: ENVIO PARA A API
// =========================

// A tela é entregue pelo mesmo servidor da API, então basta o caminho. Se um
// dia o front for publicado separado, é aqui que entra o endereço completo.
const ENDERECO_DA_API = "";

// Monta o objeto que a API espera a partir dos campos da tela.
function montarCadastroDeJovem(formulario) {
    const texto = (id) => {
        const campo = formulario.querySelector(`#${id}`);
        return campo ? campo.value.trim() : "";
    };

    return {
        nome: texto("nome"),
        email: texto("email"),
        senha: formulario.querySelector("#senha").value,
        dataNascimento: texto("nascimento"),
        telefone: texto("telefone"),
        nomeResponsavel: texto("responsavel"),
        consentimento: formulario.querySelector("#consentimento").checked,
    };
}

// Monta o aviso com textContent, nunca innerHTML. O título e os itens podem
// trazer texto digitado por um usuario (o título de uma vaga, por exemplo), e
// com innerHTML um título como <img src=x onerror=...> virava código rodando
// na página e conseguia ler o token da sessão (defeito DEF-01 da M3).
function mostrarAviso(elemento, tipo, titulo, itens = []) {
    const forte = document.createElement("strong");
    forte.textContent = titulo;

    elemento.className = `aviso aviso--${tipo}`;
    elemento.replaceChildren(forte);

    if (itens.length) {
        const lista = document.createElement("ul");
        lista.append(...itens.map((texto) => {
            const item = document.createElement("li");
            item.textContent = texto;
            return item;
        }));
        elemento.append(lista);
    }

    elemento.hidden = false;
    elemento.scrollIntoView({ block: "nearest", behavior: "smooth" });
}

const formularioDeJovem = document.querySelector("#form-cadastro-jovem");

if (formularioDeJovem) {
    const aviso = formularioDeJovem.querySelector("#aviso");
    const botao = formularioDeJovem.querySelector("button[type=submit]");

    formularioDeJovem.addEventListener("submit", async (evento) => {
        evento.preventDefault();
        aviso.hidden = true;

        const senha = formularioDeJovem.querySelector("#senha");
        const confirmarSenha = formularioDeJovem.querySelector("#confirmar-senha");

        if (senha.value !== confirmarSenha.value) {
            confirmarSenha.setCustomValidity("As senhas não coincidem.");
            confirmarSenha.reportValidity();
            return;
        }
        confirmarSenha.setCustomValidity("");

        // Trava o botão enquanto espera. Sem isso, dois cliques rápidos viram
        // dois cadastros, e o usuário ainda fica sem saber se algo aconteceu.
        const textoOriginal = botao.textContent;
        botao.disabled = true;
        botao.textContent = "Criando conta...";

        try {
            const resposta = await fetch(`${ENDERECO_DA_API}/jovens`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(montarCadastroDeJovem(formularioDeJovem)),
            });

            const corpo = await resposta.json().catch(() => ({}));

            if (resposta.status === 201) {
                mostrarAviso(aviso, "sucesso", "Conta criada. Redirecionando para a tela de entrada...");
                formularioDeJovem.reset();
                setTimeout(() => { window.location.href = "login.html"; }, 2000);
                return;
            }

            // 400 são as regras de negócio; 409 é e-mail que já tem dono.
            const mensagens = (corpo.erros || []).map((e) => e.mensagem);
            mostrarAviso(
                aviso,
                "erro",
                mensagens.length ? "Não foi possível criar a conta:" : "Não foi possível criar a conta.",
                mensagens
            );
        } catch (erro) {
            // Cai aqui quando o servidor está fora do ar ou a rede falhou.
            mostrarAviso(aviso, "erro", "Não conseguimos falar com o servidor. Confira a conexão e tente de novo.");
        } finally {
            botao.disabled = false;
            botao.textContent = textoOriginal;
        }
    });
}

// =========================
// SESSÃO: ENTRAR, SAIR E SABER QUEM ESTÁ LOGADO
// =========================

// O token fica no navegador para o usuário não precisar entrar a cada página.
// Guardar aqui é o caminho simples e tem um custo: se alguém conseguir rodar
// script na nossa página, consegue ler o token. É aceitável porque o token
// vale 8 horas e não carrega dado pessoal, e porque o TS04 vai revisar isso.
const CHAVE_DO_TOKEN = "conecta-jovem-token";

function guardarToken(token) {
    localStorage.setItem(CHAVE_DO_TOKEN, token);
}

function pegarToken() {
    return localStorage.getItem(CHAVE_DO_TOKEN);
}

function esquecerToken() {
    localStorage.removeItem(CHAVE_DO_TOKEN);
}

// Toda chamada à API que exige login passa por aqui, para o token ir junto
// sem precisar lembrar disso em cada lugar.
function chamarComToken(caminho, opcoes = {}) {
    const token = pegarToken();

    return fetch(`${ENDERECO_DA_API}${caminho}`, {
        ...opcoes,
        headers: {
            ...(opcoes.headers || {}),
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
    });
}

// Troca os botões "Entrar" e "Criar conta" pelo nome de quem entrou e um
// botão de sair. Roda em todas as páginas que tiverem cabeçalho.
// Sino do cabeçalho com o número de notificações não lidas (US13).
function sinoDeNotificacoes() {
    const sino = document.createElement("a");
    sino.href = "notificacoes.html";
    sino.className = "login-button sino";
    sino.setAttribute("aria-label", "Notificações");
    sino.textContent = "🔔";

    const contador = document.createElement("span");
    contador.className = "contador-notificacoes";
    contador.hidden = true;
    sino.append(contador);

    chamarComToken("/notificacoes/nao-lidas")
        .then((resposta) => (resposta.ok ? resposta.json() : null))
        .then((dados) => {
            if (!dados || !dados.total) return;
            contador.textContent = dados.total > 99 ? "99+" : String(dados.total);
            contador.hidden = false;
            sino.setAttribute("aria-label", `Notificações: ${dados.total} não lida(s)`);
        })
        .catch(() => {});

    return sino;
}

async function mostrarQuemEstaLogado() {
    const acoes = document.querySelector(".header-actions");
    if (!acoes || !pegarToken()) return;

    const resposta = await chamarComToken("/sessao/eu").catch(() => null);

    // Token vencido ou inválido: limpa e deixa a tela como visitante.
    if (!resposta || !resposta.ok) {
        esquecerToken();
        return;
    }

    const usuario = await resposta.json();
    const primeiroNome = (usuario.nome || usuario.email).split(" ")[0];

    acoes.querySelectorAll(".login-button, .register-button").forEach((b) => b.remove());

    const saudacao = document.createElement("span");
    saudacao.className = "saudacao";
    saudacao.textContent = `Olá, ${primeiroNome}`;

    const sair = document.createElement("button");
    sair.type = "button";
    sair.className = "login-button";
    sair.textContent = "Sair";
    sair.addEventListener("click", () => {
        esquecerToken();
        window.location.href = "index.html";
    });

    // A empresa acompanha daqui o pedido de validação (US06).
    if (usuario.perfil === "EMPRESA") {
        const validacao = document.createElement("a");
        validacao.href = "validacao-empresa.html";
        validacao.className = "login-button";
        validacao.textContent = "Validação";
        const vagas = document.createElement("a");
        vagas.href = "minhas-vagas.html";
        vagas.className = "login-button";
        vagas.textContent = "Minhas vagas";
        acoes.append(saudacao, vagas, validacao, sinoDeNotificacoes(), sair);
        return;
    }

    // O admin vai direto para a fila de validação (US07).
    if (usuario.perfil === "ADMIN") {
        saudacao.textContent = "Olá, Administrador";
        const fila = document.createElement("a");
        fila.href = "admin-validacoes.html";
        fila.className = "login-button";
        fila.textContent = "Validar empresas";
        acoes.append(saudacao, fila, sair);
        return;
    }

    // Só jovem tem perfil para preencher (US04).
    if (usuario.perfil === "JOVEM") {
        const meuPerfil = document.createElement("a");
        meuPerfil.href = "perfil.html";
        meuPerfil.className = "login-button";
        meuPerfil.textContent = "Meu perfil";
        const meuCurriculo = document.createElement("a");
        meuCurriculo.href = "curriculo.html";
        meuCurriculo.className = "login-button";
        meuCurriculo.textContent = "Meu currículo";
        const candidaturas = document.createElement("a");
        candidaturas.href = "minhas-candidaturas.html";
        candidaturas.className = "login-button";
        candidaturas.textContent = "Minhas candidaturas";
        acoes.append(saudacao, meuPerfil, meuCurriculo, candidaturas, sinoDeNotificacoes(), sair);
        return;
    }

    acoes.append(saudacao, sair);
}

mostrarQuemEstaLogado();

// --- tela de login ---

// Depois do login, volta para a tela de onde o usuario veio (?voltar=vaga.html?id=3).
// Só aceita uma tela deste site, como "vaga.html?id=3". Endereço de fora, como
// "https://site-falso.com" ou "//site-falso.com", é ignorado e vai para o início:
// assim ninguém usa o link de login para mandar o usuario para outro site.
function destinoDepoisDoLogin() {
    const voltar = new URLSearchParams(window.location.search).get("voltar") || "";
    return /^[a-z-]+\.html(\?[\w=&%-]*)?$/.test(voltar) ? voltar : "index.html";
}

const formularioDeLogin = document.querySelector("#form-login");

if (formularioDeLogin) {
    const aviso = formularioDeLogin.querySelector("#aviso");
    const botao = formularioDeLogin.querySelector("button[type=submit]");

    formularioDeLogin.addEventListener("submit", async (evento) => {
        evento.preventDefault();
        aviso.hidden = true;

        const textoOriginal = botao.textContent;
        botao.disabled = true;
        botao.textContent = "Entrando...";

        try {
            const resposta = await fetch(`${ENDERECO_DA_API}/sessao`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    email: formularioDeLogin.querySelector("#email").value.trim(),
                    senha: formularioDeLogin.querySelector("#senha").value,
                }),
            });

            const corpo = await resposta.json().catch(() => ({}));

            if (resposta.ok && corpo.token) {
                guardarToken(corpo.token);
                mostrarAviso(aviso, "sucesso", "Tudo certo. Entrando...");
                setTimeout(() => { window.location.href = destinoDepoisDoLogin(); }, 1200);
                return;
            }

            mostrarAviso(
                aviso,
                "erro",
                (corpo.erros || [])[0]?.mensagem || "Não foi possível entrar."
            );
        } catch (erro) {
            mostrarAviso(aviso, "erro", "Não conseguimos falar com o servidor. Confira a conexão e tente de novo.");
        } finally {
            botao.disabled = false;
            botao.textContent = textoOriginal;
        }
    });
}

// =========================
// CADASTRO DE EMPRESA: ENVIO PARA A API
// =========================

// Vai desenhando 00.000.000/0000-00 enquanto a pessoa digita. É só conforto:
// quem vale é a conferência dos dígitos, que roda na API.
function formatarCnpj(valor) {
    const numeros = valor.replace(/\D/g, "").slice(0, 14);

    return numeros
        .replace(/^(\d{2})(\d)/, "$1.$2")
        .replace(/^(\d{2})\.(\d{3})(\d)/, "$1.$2.$3")
        .replace(/\.(\d{3})(\d)/, ".$1/$2")
        .replace(/(\d{4})(\d)/, "$1-$2");
}

const formularioDeEmpresa = document.querySelector("#form-cadastro-empresa");

if (formularioDeEmpresa) {
    const aviso = formularioDeEmpresa.querySelector("#aviso");
    const botao = formularioDeEmpresa.querySelector("button[type=submit]");
    const campoCnpj = formularioDeEmpresa.querySelector("#cnpj");
    const confirmarSenha = formularioDeEmpresa.querySelector("#confirmar-senha");

    campoCnpj.addEventListener("input", () => {
        campoCnpj.value = formatarCnpj(campoCnpj.value);
    });

    formularioDeEmpresa.addEventListener("submit", async (evento) => {
        evento.preventDefault();
        aviso.hidden = true;

        const senha = formularioDeEmpresa.querySelector("#senha");

        if (senha.value !== confirmarSenha.value) {
            confirmarSenha.setCustomValidity("As senhas não coincidem.");
            confirmarSenha.reportValidity();
            return;
        }
        confirmarSenha.setCustomValidity("");

        const textoOriginal = botao.textContent;
        botao.disabled = true;
        botao.textContent = "Enviando...";

        const texto = (id) => {
            const campo = formularioDeEmpresa.querySelector(`#${id}`);
            return campo ? campo.value.trim() : "";
        };

        try {
            const resposta = await fetch(`${ENDERECO_DA_API}/empresas`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    razaoSocial: texto("nome-empresa"),
                    cnpj: texto("cnpj"),
                    nomeResponsavel: texto("responsavel"),
                    email: texto("email"),
                    telefone: texto("telefone"),
                    senha: senha.value,
                }),
            });

            const corpo = await resposta.json().catch(() => ({}));

            if (resposta.status === 201) {
                mostrarAviso(
                    aviso,
                    "sucesso",
                    "Cadastro enviado. A conta fica pendente até a validação dos documentos. Redirecionando para a tela de entrada..."
                );
                formularioDeEmpresa.reset();
                setTimeout(() => { window.location.href = "login.html"; }, 2600);
                return;
            }

            const mensagens = (corpo.erros || []).map((e) => e.mensagem);
            mostrarAviso(
                aviso,
                "erro",
                mensagens.length ? "Não foi possível criar a conta:" : "Não foi possível criar a conta.",
                mensagens
            );
        } catch (erro) {
            mostrarAviso(aviso, "erro", "Não conseguimos falar com o servidor. Confira a conexão e tente de novo.");
        } finally {
            botao.disabled = false;
            botao.textContent = textoOriginal;
        }
    });
}

// =========================
// VALIDAÇÃO DA EMPRESA (US06)
// =========================

const formularioDeValidacao = document.querySelector("#form-validacao");

const SITUACOES_DA_VALIDACAO = {
    SEM_ENVIO: {
        classe: "pendente",
        titulo: "Nenhum documento enviado ainda.",
        texto: "Sua empresa só publica vagas depois de validada.",
    },
    EM_ANALISE: {
        classe: "analise",
        titulo: "Em análise.",
        texto: "Recebemos os documentos. Você vê a resposta nesta tela.",
    },
    DOCUMENTOS_PENDENTES: {
        classe: "pendente",
        titulo: "A equipe pediu documentos adicionais.",
        texto: "Envie abaixo o que foi pedido. Ele entra na mesma solicitação.",
    },
    VALIDADA: {
        classe: "validada",
        titulo: "Empresa validada.",
        texto: "Você já pode publicar vagas.",
    },
    REJEITADA: {
        classe: "rejeitada",
        titulo: "Solicitação rejeitada.",
        texto: "Para rever a decisão, entre em contato com a equipe do Conecta Jovem.",
    },
};

function situacaoDaValidacao(dados) {
    if (dados.solicitacao?.status === "DOCUMENTOS_PENDENTES") return "DOCUMENTOS_PENDENTES";
    if (dados.statusEmpresa === "PENDENTE") return "SEM_ENVIO";
    return dados.statusEmpresa;
}

function formatarData(texto) {
    return new Date(texto).toLocaleDateString("pt-BR");
}

// Monta a caixa de situação com textContent, nunca innerHTML: o motivo vem do
// administrador, e texto digitado por alguém não deve virar código na página.
function mostrarSituacaoDaValidacao(dados) {
    const caixa = document.querySelector("#situacao-validacao");
    const situacao = SITUACOES_DA_VALIDACAO[situacaoDaValidacao(dados)];

    caixa.className = `situacao-validacao situacao-validacao--${situacao.classe}`;
    caixa.replaceChildren();

    const titulo = document.createElement("strong");
    titulo.textContent = situacao.titulo;
    caixa.append(titulo);

    if (situacao.texto) caixa.append(` ${situacao.texto}`);

    if (dados.solicitacao?.motivo) {
        const motivo = document.createElement("p");
        motivo.textContent = `Mensagem da equipe: ${dados.solicitacao.motivo}`;
        caixa.append(motivo);
    }

    if (dados.solicitacao?.documentos.length) {
        const lista = document.createElement("ul");
        dados.solicitacao.documentos.forEach((documento) => {
            const item = document.createElement("li");
            item.textContent = `${documento.nome}, enviado em ${formatarData(documento.enviadoEm)}`;
            lista.append(item);
        });
        caixa.append(lista);
    }

    caixa.hidden = false;
}

// Um campo de arquivo para cada documento exigido. No reenvio nenhum é
// obrigatório, porque a empresa manda só o que foi pedido.
function montarCamposDeDocumentos(dados) {
    const conjunto = document.querySelector("#documentos-exigidos");
    const campos = document.querySelector("#campos-documentos");
    const botao = formularioDeValidacao.querySelector("button[type=submit]");
    const { exigencias, envio } = dados;

    document.querySelector("#regras-arquivo").textContent =
        `Formatos aceitos: ${exigencias.formatos}. Tamanho máximo: ${exigencias.tamanhoMaximoEmMb} MB por arquivo.`;

    campos.replaceChildren();

    exigencias.documentos.forEach((documento) => {
        const rotulo = document.createElement("label");
        rotulo.htmlFor = documento.campo;
        rotulo.textContent = envio.reenvio ? documento.nome : `${documento.nome} (obrigatório)`;

        const campo = document.createElement("input");
        campo.type = "file";
        campo.id = documento.campo;
        campo.name = documento.campo;
        campo.accept = ".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png";
        campo.required = !envio.reenvio;
        campo.setAttribute("aria-describedby", `dica-${documento.campo} regras-arquivo`);

        const dica = document.createElement("p");
        dica.className = "dica";
        dica.id = `dica-${documento.campo}`;
        dica.textContent = documento.descricao;

        campos.append(rotulo, campo, dica);
    });

    conjunto.hidden = !envio.pode;
    botao.hidden = !envio.pode;
    document.querySelector("#explicacao-validacao").hidden = !envio.pode;
    botao.textContent = envio.reenvio ? "Reenviar documentos" : "Enviar documentos";
}

// Confere no navegador antes de mandar, para não esperar o envio de um arquivo
// grande só para ouvir um "não". A API confere de novo, porque esta parte
// qualquer pessoa contorna.
function conferirArquivosNaTela(dados) {
    const erros = [];
    const limite = dados.exigencias.tamanhoMaximoEmMb * 1024 * 1024;
    let algumArquivo = false;

    dados.exigencias.documentos.forEach((documento) => {
        const arquivo = document.querySelector(`#${documento.campo}`).files[0];

        if (!arquivo) {
            if (!dados.envio.reenvio) erros.push(`Anexe o ${documento.nome}.`);
            return;
        }

        algumArquivo = true;

        if (!/\.(pdf|jpe?g|png)$/i.test(arquivo.name)) {
            erros.push(`${documento.nome}: envie em ${dados.exigencias.formatos}.`);
        } else if (arquivo.size > limite) {
            erros.push(`${documento.nome}: o arquivo passa de ${dados.exigencias.tamanhoMaximoEmMb} MB.`);
        }
    });

    if (dados.envio.reenvio && !algumArquivo) {
        erros.push("Anexe pelo menos um documento para reenviar.");
    }

    return erros;
}

if (formularioDeValidacao) {
    const aviso = formularioDeValidacao.querySelector("#aviso");
    const botao = formularioDeValidacao.querySelector("button[type=submit]");
    let dadosAtuais = null;

    if (!pegarToken()) {
        window.location.href = "login.html";
    }

    function atualizarTela(dados) {
        dadosAtuais = dados;
        mostrarSituacaoDaValidacao(dados);
        montarCamposDeDocumentos(dados);
    }

    function avisarRecusa(resposta, corpo, titulo) {
        if (resposta.status === 401) {
            esquecerToken();
            window.location.href = "login.html";
            return;
        }

        if (resposta.status === 403) {
            mostrarAviso(aviso, "erro", "A validação é só para contas de empresa.");
            return;
        }

        const mensagens = (corpo.erros || []).map((e) => e.mensagem);
        mostrarAviso(aviso, "erro", titulo, mensagens);
    }

    async function carregarValidacao() {
        try {
            const resposta = await chamarComToken("/empresas/validacao");
            const corpo = await resposta.json().catch(() => ({}));

            if (resposta.ok) {
                atualizarTela(corpo);
                return;
            }

            avisarRecusa(resposta, corpo, "Não foi possível abrir a validação.");
        } catch (erro) {
            mostrarAviso(aviso, "erro", "Não conseguimos falar com o servidor. Confira a conexão e tente de novo.");
        }
    }

    formularioDeValidacao.addEventListener("submit", async (evento) => {
        evento.preventDefault();
        aviso.hidden = true;

        const errosNaTela = conferirArquivosNaTela(dadosAtuais);
        if (errosNaTela.length) {
            mostrarAviso(aviso, "erro", "Confira os arquivos:", errosNaTela);
            return;
        }

        const textoOriginal = botao.textContent;
        botao.disabled = true;
        botao.textContent = "Enviando...";

        try {
            // FormData monta o envio de arquivos. O Content-Type fica por conta
            // do navegador, que inclui a separação entre os arquivos.
            const resposta = await chamarComToken("/empresas/validacao", {
                method: "POST",
                body: new FormData(formularioDeValidacao),
            });

            const corpo = await resposta.json().catch(() => ({}));

            if (resposta.ok) {
                atualizarTela(corpo);
                mostrarAviso(aviso, "sucesso", "Documentos enviados. A solicitação está em análise.");
                return;
            }

            botao.textContent = textoOriginal;
            avisarRecusa(resposta, corpo, "Não foi possível enviar os documentos:");
        } catch (erro) {
            botao.textContent = textoOriginal;
            mostrarAviso(aviso, "erro", "Não conseguimos falar com o servidor. Confira a conexão e tente de novo.");
        } finally {
            botao.disabled = false;
        }
    });

    carregarValidacao();
}

// =========================
// PERFIL DO JOVEM (US04)
// =========================

// Trava (ou destrava) os campos e botões de um formulário. Usado enquanto os
// dados salvos ainda estão vindo do servidor: se o usuario começa a digitar
// antes, a resposta chega logo depois e apaga o que ele escreveu, e aí ele
// salva o formulário em branco sem perceber (DEF-20).
function travarCampos(area, travar) {
    area.querySelectorAll("input, textarea, select, button").forEach((campo) => {
        campo.disabled = travar;
    });
}

const formularioDePerfil = document.querySelector("#form-perfil");

// Mostra se o perfil está completo ou o que falta (RN02).
function mostrarSituacaoDoPerfil(situacao) {
    const caixa = document.querySelector("#situacao-perfil");

    if (situacao.completo) {
        caixa.className = "situacao-perfil situacao-perfil--completo";
        caixa.textContent = "Perfil completo.";
    } else {
        caixa.className = "situacao-perfil situacao-perfil--incompleto";
        const titulo = document.createElement("strong");
        titulo.textContent = "Perfil incompleto.";
        caixa.replaceChildren(
            titulo,
            ` Sem estes dados você ainda não consegue se candidatar: ${situacao.faltando.join(", ")}.`
        );

        // O currículo fica em outra tela (US05), então leva o jovem até lá.
        if (situacao.faltando.includes("Currículo")) {
            const link = document.createElement("a");
            link.href = "curriculo.html";
            link.textContent = "Montar meu currículo";
            caixa.append(" ", link);
        }
    }

    caixa.hidden = false;
}

function preencherPerfil(formulario, perfil) {
    ["telefone", "endereco", "habilidades"].forEach((campo) => {
        formulario.querySelector(`#${campo}`).value = perfil[campo] || "";
    });
    mostrarSituacaoDoPerfil(perfil.situacao);
}

if (formularioDePerfil) {
    const aviso = formularioDePerfil.querySelector("#aviso");
    const botao = formularioDePerfil.querySelector("button[type=submit]");

    // Sem login não há perfil para mostrar.
    if (!pegarToken()) {
        window.location.href = "login.html";
    }

    // Trata as respostas que não são de sucesso do mesmo jeito no carregar e no salvar.
    function avisarRecusa(resposta, corpo, titulo) {
        if (resposta.status === 401) {
            esquecerToken();
            window.location.href = "login.html";
            return;
        }

        if (resposta.status === 403) {
            botao.disabled = true;
            mostrarAviso(aviso, "erro", "O perfil é só para contas de jovem.");
            return;
        }

        const mensagens = (corpo.erros || []).map((e) => e.mensagem);
        mostrarAviso(aviso, "erro", titulo, mensagens);
    }

    async function carregarPerfil() {
        travarCampos(formularioDePerfil, true);
        try {
            const resposta = await chamarComToken("/perfil");
            const corpo = await resposta.json().catch(() => ({}));
            travarCampos(formularioDePerfil, false);

            if (resposta.ok) {
                preencherPerfil(formularioDePerfil, corpo);
                return;
            }

            avisarRecusa(resposta, corpo, "Não foi possível abrir o perfil.");
        } catch (erro) {
            travarCampos(formularioDePerfil, false);
            mostrarAviso(aviso, "erro", "Não conseguimos falar com o servidor. Confira a conexão e tente de novo.");
        }
    }

    formularioDePerfil.addEventListener("submit", async (evento) => {
        evento.preventDefault();
        aviso.hidden = true;

        const textoOriginal = botao.textContent;
        botao.disabled = true;
        botao.textContent = "Salvando...";

        try {
            const resposta = await chamarComToken("/perfil", {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    telefone: formularioDePerfil.querySelector("#telefone").value,
                    endereco: formularioDePerfil.querySelector("#endereco").value,
                    habilidades: formularioDePerfil.querySelector("#habilidades").value,
                }),
            });

            const corpo = await resposta.json().catch(() => ({}));

            if (resposta.ok) {
                preencherPerfil(formularioDePerfil, corpo);
                mostrarAviso(aviso, "sucesso", "Perfil salvo.");
                return;
            }

            avisarRecusa(resposta, corpo, "Não foi possível salvar o perfil:");
        } catch (erro) {
            mostrarAviso(aviso, "erro", "Não conseguimos falar com o servidor. Confira a conexão e tente de novo.");
        } finally {
            botao.disabled = false;
            botao.textContent = textoOriginal;
        }
    });

    carregarPerfil();

    // TS07 (LGPD): pedido de exclusão da conta.
    const botaoExcluir = formularioDePerfil.querySelector("#botao-excluir-conta");
    const avisoExclusao = formularioDePerfil.querySelector("#aviso-exclusao");
    const campoSenha = formularioDePerfil.querySelector("#senha-exclusao");

    botaoExcluir?.addEventListener("click", async () => {
        avisoExclusao.hidden = true;

        if (!campoSenha.value) {
            mostrarAviso(avisoExclusao, "erro", "Digite sua senha para confirmar.");
            campoSenha.focus();
            return;
        }

        // Última chance: confirm() é simples e o leitor de tela lê a pergunta.
        if (!window.confirm("Tem certeza? Sua conta e seus dados pessoais serão apagados e isso não tem volta.")) {
            return;
        }

        botaoExcluir.disabled = true;
        try {
            const resposta = await chamarComToken("/conta/exclusao", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ senha: campoSenha.value }),
            });
            const corpo = await resposta.json().catch(() => ({}));

            if (resposta.ok) {
                const prazo = new Date(corpo.prazo).toLocaleDateString("pt-BR");
                const texto = corpo.concluidoEm
                    ? "Conta excluída. Seus dados pessoais foram apagados."
                    : `Pedido registrado. Seus dados serão apagados até ${prazo}.`;
                esquecerToken();
                mostrarAviso(avisoExclusao, "sucesso", texto);
                setTimeout(() => { window.location.href = "index.html"; }, 4000);
                return;
            }

            const mensagens = (corpo.erros || []).map((e) => e.mensagem);
            mostrarAviso(avisoExclusao, "erro", "Não foi possível pedir a exclusão:", mensagens);
            botaoExcluir.disabled = false;
        } catch (erro) {
            mostrarAviso(avisoExclusao, "erro", "Não conseguimos falar com o servidor. Confira a conexão e tente de novo.");
            botaoExcluir.disabled = false;
        }
    });
}

// =========================
// VALIDAÇÃO DE EMPRESAS PELO ADMIN (US07)
// =========================

const painelDoAdmin = document.querySelector(".painel-admin");

const NOMES_DAS_DECISOES = {
    APROVADA: "aprovada",
    REJEITADA: "rejeitada",
    DOCUMENTOS_PENDENTES: "devolvida pedindo documentos",
};

function formatarDataEHora(texto) {
    return new Date(texto).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" });
}

// Uma linha "rótulo: valor" da lista de dados da empresa. Sempre textContent:
// o que a empresa digitou no cadastro não pode virar código na tela do admin.
function linhaDeDado(rotulo, valor) {
    const termo = document.createElement("dt");
    termo.textContent = rotulo;
    const descricao = document.createElement("dd");
    descricao.textContent = valor || "não informado";
    return [termo, descricao];
}

if (painelDoAdmin) {
    const aviso = painelDoAdmin.querySelector("#aviso");
    const fila = painelDoAdmin.querySelector("#fila-validacoes");
    const filaVazia = painelDoAdmin.querySelector("#fila-vazia");
    const analise = painelDoAdmin.querySelector("#analise");
    const formulario = painelDoAdmin.querySelector("#form-decisao");
    const decisaoRegistrada = painelDoAdmin.querySelector("#decisao-registrada");
    let aberta = null;

    if (!pegarToken()) {
        window.location.href = "login.html";
    }

    function avisarRecusa(resposta, corpo, titulo) {
        if (resposta.status === 401) {
            esquecerToken();
            window.location.href = "login.html";
            return;
        }

        if (resposta.status === 403) {
            mostrarAviso(aviso, "erro", "Esta tela é só para administradores.");
            return;
        }

        const mensagens = (corpo.erros || []).map((e) => e.mensagem);
        mostrarAviso(aviso, "erro", titulo, mensagens);
    }

    function montarFila(pendentes) {
        fila.replaceChildren();
        filaVazia.hidden = pendentes.length > 0;

        pendentes.forEach((pedido) => {
            const item = document.createElement("li");
            const botao = document.createElement("button");
            botao.type = "button";
            botao.textContent =
                `${pedido.razaoSocial} · CNPJ ${formatarCnpj(pedido.cnpj)} · ` +
                `enviado em ${formatarData(pedido.enviadaEm)} · ${pedido.documentos} documento(s)`;
            if (aberta && aberta.id === pedido.id) botao.setAttribute("aria-current", "true");
            botao.addEventListener("click", () => abrirSolicitacao(pedido.id));
            item.append(botao);
            fila.append(item);
        });
    }

    async function carregarFila() {
        try {
            const resposta = await chamarComToken("/admin/validacoes");
            const corpo = await resposta.json().catch(() => ({}));

            if (resposta.ok) {
                montarFila(corpo);
                return;
            }

            avisarRecusa(resposta, corpo, "Não foi possível carregar a fila.");
        } catch (erro) {
            mostrarAviso(aviso, "erro", "Não conseguimos falar com o servidor. Confira a conexão e tente de novo.");
        }
    }

    // O documento só sai da API com o token, então não dá para usar um link
    // simples. A aba abre antes da chamada para o navegador não bloquear.
    async function abrirDocumento(solicitacaoId, documento) {
        const aba = window.open("", "_blank");

        try {
            const resposta = await chamarComToken(
                `/admin/validacoes/${solicitacaoId}/documentos/${documento.id}`
            );

            if (!resposta.ok) {
                if (aba) aba.close();
                const corpo = await resposta.json().catch(() => ({}));
                avisarRecusa(resposta, corpo, `Não foi possível abrir ${documento.nome}.`);
                return;
            }

            const endereco = URL.createObjectURL(await resposta.blob());
            if (aba) aba.location.href = endereco;
            else window.location.href = endereco;
        } catch (erro) {
            if (aba) aba.close();
            mostrarAviso(aviso, "erro", "Não conseguimos falar com o servidor. Confira a conexão e tente de novo.");
        }
    }

    // Se o pedido já foi decidido, esconde os botões e mostra quem decidiu.
    function mostrarDecisao(solicitacao) {
        const pendente = solicitacao.status === "PENDENTE";
        formulario.hidden = !pendente;
        decisaoRegistrada.hidden = pendente;
        if (pendente) return;

        decisaoRegistrada.replaceChildren();
        const titulo = document.createElement("strong");
        titulo.textContent = `Solicitação ${NOMES_DAS_DECISOES[solicitacao.status] || solicitacao.status}.`;
        decisaoRegistrada.append(titulo);

        if (solicitacao.decisao) {
            const quem = document.createElement("p");
            quem.textContent =
                `Decidido por ${solicitacao.decisao.analisadoPor || "um administrador"} ` +
                `em ${formatarDataEHora(solicitacao.decisao.analisadaEm)}.`;
            decisaoRegistrada.append(quem);

            if (solicitacao.decisao.motivo) {
                const motivo = document.createElement("p");
                motivo.textContent = `Motivo: ${solicitacao.decisao.motivo}`;
                decisaoRegistrada.append(motivo);
            }
        }
    }

    function montarAnalise(solicitacao) {
        aberta = solicitacao;
        const { empresa } = solicitacao;

        analise.querySelector("#analise-titulo").textContent = empresa.razaoSocial;

        analise.querySelector("#dados-empresa").replaceChildren(
            ...linhaDeDado("CNPJ", formatarCnpj(empresa.cnpj)),
            ...linhaDeDado("Responsável", empresa.nomeResponsavel),
            ...linhaDeDado("E-mail", empresa.email),
            ...linhaDeDado("Telefone", empresa.telefone),
            ...linhaDeDado("Pedido enviado em", formatarDataEHora(solicitacao.enviadaEm))
        );

        const documentos = analise.querySelector("#documentos-empresa");
        documentos.replaceChildren(
            ...solicitacao.documentos.map((documento) => {
                const item = document.createElement("li");
                const nome = document.createElement("span");
                nome.textContent = `${documento.nome} (enviado em ${formatarData(documento.enviadoEm)})`;
                const botao = document.createElement("button");
                botao.type = "button";
                botao.className = "secondary-button";
                botao.textContent = "Abrir";
                botao.setAttribute("aria-label", `Abrir ${documento.nome}`);
                botao.addEventListener("click", () => abrirDocumento(solicitacao.id, documento));
                item.append(nome, botao);
                return item;
            })
        );

        formulario.reset();
        mostrarDecisao(solicitacao);
        analise.hidden = false;
    }

    async function abrirSolicitacao(id) {
        aviso.hidden = true;

        try {
            const resposta = await chamarComToken(`/admin/validacoes/${id}`);
            const corpo = await resposta.json().catch(() => ({}));

            if (resposta.ok) {
                montarAnalise(corpo);
                // Recarrega a fila para marcar o pedido aberto e tirar os que
                // outro admin decidiu enquanto esta tela estava aberta.
                carregarFila();
                analise.scrollIntoView({ behavior: "smooth", block: "start" });
                return;
            }

            avisarRecusa(resposta, corpo, "Não foi possível abrir a solicitação.");
        } catch (erro) {
            mostrarAviso(aviso, "erro", "Não conseguimos falar com o servidor. Confira a conexão e tente de novo.");
        }
    }

    formulario.addEventListener("submit", async (evento) => {
        evento.preventDefault();
        aviso.hidden = true;
        if (!aberta) return;

        // Cada botão do formulário leva a decisão no próprio value.
        const decisao = evento.submitter ? evento.submitter.value : "";
        const motivo = formulario.querySelector("#motivo").value;
        const botoes = formulario.querySelectorAll("button");
        botoes.forEach((b) => { b.disabled = true; });

        try {
            const resposta = await chamarComToken(`/admin/validacoes/${aberta.id}/decisao`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ decisao, motivo }),
            });
            const corpo = await resposta.json().catch(() => ({}));

            if (resposta.ok) {
                montarAnalise(corpo);
                mostrarAviso(aviso, "sucesso", "Decisão registrada. A empresa foi avisada.");
                carregarFila();
                return;
            }

            // Outro admin decidiu antes: mostra o que ficou registrado.
            if (resposta.status === 409 && corpo.solicitacao) {
                montarAnalise(corpo.solicitacao);
                mostrarAviso(aviso, "erro", "Outro administrador já analisou esta solicitação.");
                carregarFila();
                return;
            }

            avisarRecusa(resposta, corpo, "Não foi possível registrar a decisão:");
        } catch (erro) {
            mostrarAviso(aviso, "erro", "Não conseguimos falar com o servidor. Confira a conexão e tente de novo.");
        } finally {
            botoes.forEach((b) => { b.disabled = false; });
        }
    });

    carregarFila();
}

// =========================
// MINHAS VAGAS (US08)
// =========================

const painelDeVagas = document.querySelector(".painel-vagas");

const NOMES_DOS_TIPOS = { APRENDIZAGEM: "Aprendizagem", ESTAGIO: "Estágio" };

// A API guarda o fim do dia em UTC. Para o campo de data, volta para o dia
// no horário de Itajaí.
function diaDoPrazo(texto) {
    return new Date(texto).toLocaleDateString("sv-SE", { timeZone: "America/Sao_Paulo" });
}

function hojeEmItajai() {
    return new Date().toLocaleDateString("sv-SE", { timeZone: "America/Sao_Paulo" });
}

if (painelDeVagas) {
    const aviso = painelDeVagas.querySelector("#aviso");
    const formulario = painelDeVagas.querySelector("#form-vaga");
    const tituloDoFormulario = painelDeVagas.querySelector("#form-vaga-titulo");
    const botaoSalvar = formulario.querySelector("button[type=submit]");
    const cancelar = painelDeVagas.querySelector("#cancelar-edicao");
    const lista = painelDeVagas.querySelector("#lista-vagas");
    const semVagas = painelDeVagas.querySelector("#sem-vagas");
    let editando = null;
    let podePublicar = false;

    if (!pegarToken()) {
        window.location.href = "login.html";
    }

    function avisarRecusa(resposta, corpo, titulo) {
        if (resposta.status === 401) {
            esquecerToken();
            window.location.href = "login.html";
            return;
        }

        const mensagens = (corpo.erros || []).map((e) => e.mensagem);

        if (resposta.status === 403 && !mensagens.length) {
            mostrarAviso(aviso, "erro", "Esta tela é só para contas de empresa.");
            return;
        }

        mostrarAviso(aviso, "erro", titulo, mensagens);
    }

    async function chamar(caminho, opcoes, tituloDoErro) {
        try {
            const resposta = await chamarComToken(caminho, opcoes);
            const corpo = resposta.status === 204 ? {} : await resposta.json().catch(() => ({}));
            if (resposta.ok) return corpo;
            avisarRecusa(resposta, corpo, tituloDoErro);
        } catch (erro) {
            mostrarAviso(aviso, "erro", "Não conseguimos falar com o servidor. Confira a conexão e tente de novo.");
        }
        return null;
    }

    function preencherAreas(areas) {
        const campo = formulario.querySelector("#area");
        if (campo.options.length) return;
        campo.replaceChildren(...areas.map((area) => new Option(area, area)));
    }

    function voltarParaNovaVaga() {
        editando = null;
        formulario.reset();
        tituloDoFormulario.textContent = "Nova vaga";
        botaoSalvar.textContent = "Publicar vaga";
        cancelar.hidden = true;
    }

    function editarVaga(vaga) {
        editando = vaga.id;
        ["titulo", "tipo", "area", "cidade", "descricao"].forEach((campo) => {
            formulario.querySelector(`#${campo}`).value = vaga[campo];
        });
        formulario.querySelector("#requisitos").value = vaga.requisitos || "";
        formulario.querySelector("#expiraEm").value = diaDoPrazo(vaga.expiraEm);
        tituloDoFormulario.textContent = `Editar vaga: ${vaga.titulo}`;
        botaoSalvar.textContent = "Salvar alterações";
        cancelar.hidden = false;
        formulario.scrollIntoView({ behavior: "smooth", block: "start" });
        formulario.querySelector("#titulo").focus();
    }

    // Remover pede um segundo clique em vez de um alert, que trava a página.
    // Se o usuário não confirmar em 5 segundos, o botão volta ao normal.
    function botaoComConfirmacao(texto, textoDeConfirmacao, acao) {
        const botao = document.createElement("button");
        botao.type = "button";
        botao.className = "botao-rejeitar";
        botao.textContent = texto;
        let espera = null;

        botao.addEventListener("click", () => {
            if (!espera) {
                botao.textContent = textoDeConfirmacao;
                espera = setTimeout(() => {
                    botao.textContent = texto;
                    espera = null;
                }, 5000);
                return;
            }

            clearTimeout(espera);
            espera = null;
            acao();
        });

        return botao;
    }

    function botaoSimples(texto, rotuloAcessivel, acao) {
        const botao = document.createElement("button");
        botao.type = "button";
        botao.className = "secondary-button";
        botao.textContent = texto;
        botao.setAttribute("aria-label", rotuloAcessivel);
        botao.addEventListener("click", acao);
        return botao;
    }

    // Monta o cartão de uma vaga sempre com textContent: título e descrição
    // foram digitados pela empresa e não podem virar código na página.
    function cartaoDaVaga(vaga) {
        const item = document.createElement("li");
        item.className = "cartao-vaga";

        const titulo = document.createElement("h3");
        titulo.textContent = vaga.titulo;

        const aberta = vaga.status === "ABERTA";
        const selo = document.createElement("span");
        selo.className = `selo-vaga selo-vaga--${aberta ? "aberta" : "encerrada"}`;
        selo.textContent = aberta ? "Aberta" : "Encerrada";

        const resumo = document.createElement("p");
        resumo.textContent = `${NOMES_DOS_TIPOS[vaga.tipo]} · ${vaga.area} · ${vaga.cidade}`;

        const prazo = document.createElement("p");
        prazo.textContent =
            `Recebe candidaturas até ${formatarData(vaga.expiraEm)} · ` +
            `${vaga.candidaturas} candidatura(s)`;

        const acoes = document.createElement("div");
        acoes.className = "acoes-vaga";

        if (aberta && podePublicar) {
            acoes.append(botaoSimples("Editar", `Editar ${vaga.titulo}`, () => editarVaga(vaga)));
        }

        if (aberta) {
            acoes.append(
                botaoSimples("Encerrar", `Encerrar ${vaga.titulo}`, () => encerrarVaga(vaga))
            );
        }

        acoes.append(
            botaoComConfirmacao("Remover", "Confirmar remoção", () => removerVaga(vaga))
        );

        // US11: dali a empresa abre os candidatos desta vaga.
        const candidatos = document.createElement("a");
        candidatos.href = `candidatos.html?vaga=${vaga.id}`;
        candidatos.className = "link-candidatos";
        candidatos.textContent = `Ver candidatos (${vaga.candidaturas})`;

        item.append(titulo, selo, resumo, prazo, candidatos, acoes);
        return item;
    }

    async function carregarVagas() {
        const dados = await chamar("/empresas/vagas", {}, "Não foi possível carregar suas vagas.");
        if (!dados) return;

        podePublicar = dados.podePublicarVagas;
        painelDeVagas.querySelector("#aviso-validacao").hidden = podePublicar;
        formulario.hidden = !podePublicar;
        preencherAreas(dados.opcoes.areas);
        formulario.querySelector("#expiraEm").min = hojeEmItajai();

        lista.replaceChildren(...dados.vagas.map(cartaoDaVaga));
        semVagas.hidden = dados.vagas.length > 0;
    }

    async function encerrarVaga(vaga) {
        aviso.hidden = true;
        const feito = await chamar(`/empresas/vagas/${vaga.id}/encerrar`, { method: "POST" },
            "Não foi possível encerrar a vaga.");
        if (!feito) return;
        if (editando === vaga.id) voltarParaNovaVaga();
        mostrarAviso(aviso, "sucesso", `A vaga "${vaga.titulo}" foi encerrada e não recebe mais candidaturas.`);
        carregarVagas();
    }

    async function removerVaga(vaga) {
        aviso.hidden = true;
        const feito = await chamar(`/empresas/vagas/${vaga.id}`, { method: "DELETE" },
            "Não foi possível remover a vaga.");
        if (!feito) return;
        if (editando === vaga.id) voltarParaNovaVaga();
        mostrarAviso(aviso, "sucesso", `A vaga "${vaga.titulo}" foi removida.`);
        carregarVagas();
    }

    cancelar.addEventListener("click", voltarParaNovaVaga);

    formulario.addEventListener("submit", async (evento) => {
        evento.preventDefault();
        aviso.hidden = true;

        const dados = Object.fromEntries(new FormData(formulario));
        const textoOriginal = botaoSalvar.textContent;
        botaoSalvar.disabled = true;
        botaoSalvar.textContent = "Salvando...";

        const caminho = editando ? `/empresas/vagas/${editando}` : "/empresas/vagas";
        const salva = await chamar(caminho, {
            method: editando ? "PUT" : "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(dados),
        }, editando ? "Não foi possível salvar a vaga:" : "Não foi possível publicar a vaga:");

        botaoSalvar.disabled = false;
        botaoSalvar.textContent = textoOriginal;
        if (!salva) return;

        mostrarAviso(aviso, "sucesso", editando ? "Alterações salvas." : "Vaga publicada.");
        voltarParaNovaVaga();
        carregarVagas();
    });

    carregarVagas();
}

// =========================
// MEU CURRÍCULO (US05)
// =========================

const painelDoCurriculo = document.querySelector(".painel-curriculo");

// Os campos de cada tipo de item. A tela monta as caixas a partir desta lista,
// e a mesma lista é usada para ler o que foi digitado na hora de salvar.
const CAMPOS_DA_ESCOLARIDADE = [
    { nome: "instituicao", rotulo: "Escola ou instituição", tipo: "text", maximo: 100 },
    { nome: "curso", rotulo: "Curso ou série", tipo: "text", maximo: 100, exemplo: "Ex.: 2º ano, Técnico em Logística" },
    { nome: "nivel", rotulo: "Nível", tipo: "select" },
    { nome: "anoInicio", rotulo: "Ano de início", tipo: "number" },
    { nome: "anoFim", rotulo: "Ano de conclusão (vazio se ainda cursa)", tipo: "number" },
];

const CAMPOS_DA_EXPERIENCIA = [
    { nome: "empresa", rotulo: "Onde foi", tipo: "text", maximo: 100, exemplo: "Ex.: mercado do bairro, igreja, ONG" },
    { nome: "cargo", rotulo: "O que você fazia", tipo: "text", maximo: 100 },
    { nome: "inicio", rotulo: "Começou em", tipo: "month" },
    { nome: "fim", rotulo: "Saiu em (vazio se ainda está)", tipo: "month" },
    { nome: "descricao", rotulo: "Conte um pouco (opcional)", tipo: "textarea", maximo: 500, largo: true },
];

function nomeDoMes(texto) {
    if (!texto) return "";
    const [ano, mes] = texto.split("-");
    return `${mes}/${ano}`;
}

if (painelDoCurriculo) {
    const aviso = painelDoCurriculo.querySelector("#aviso");
    const formulario = painelDoCurriculo.querySelector("#form-curriculo");
    const botaoSalvar = formulario.querySelector("button[type=submit]");
    const listaDeEscolaridades = painelDoCurriculo.querySelector("#lista-escolaridades");
    const listaDeExperiencias = painelDoCurriculo.querySelector("#lista-experiencias");
    const previa = painelDoCurriculo.querySelector("#previa-curriculo");
    let niveis = [];
    let nomeDoJovem = "";
    let contador = 0;

    if (!pegarToken()) {
        window.location.href = "login.html";
    }

    function avisarRecusa(resposta, corpo, titulo) {
        if (resposta.status === 401) {
            esquecerToken();
            window.location.href = "login.html";
            return;
        }

        if (resposta.status === 403) {
            botaoSalvar.disabled = true;
            mostrarAviso(aviso, "erro", "O currículo é só para contas de jovem.");
            return;
        }

        const mensagens = (corpo.erros || []).map((e) => e.mensagem);
        mostrarAviso(aviso, "erro", titulo, mensagens);
    }

    function mostrarSituacao(completo) {
        const caixa = painelDoCurriculo.querySelector("#situacao-curriculo");
        caixa.className = `situacao-perfil situacao-perfil--${completo ? "completo" : "incompleto"}`;
        caixa.textContent = completo
            ? "Currículo pronto: ele já conta para o seu perfil completo."
            : "Para o currículo contar no perfil completo, preencha o objetivo e pelo menos uma escolaridade.";
        caixa.hidden = false;
    }

    // Cria um campo com rótulo. O id leva um número único para cada rótulo
    // apontar para o seu campo, mesmo com vários itens na tela.
    function criarCampo(definicao, valor) {
        const id = `item-${contador}-${definicao.nome}`;
        const caixa = document.createElement("div");
        caixa.className = definicao.largo ? "campo campo--largo" : "campo";

        const rotulo = document.createElement("label");
        rotulo.htmlFor = id;
        rotulo.textContent = definicao.rotulo;

        let campo;
        if (definicao.tipo === "select") {
            campo = document.createElement("select");
            campo.append(...niveis.map((nivel) => new Option(nivel, nivel)));
        } else if (definicao.tipo === "textarea") {
            campo = document.createElement("textarea");
            campo.rows = 2;
        } else {
            campo = document.createElement("input");
            campo.type = definicao.tipo;
            // Firefox e Safari antigos mostram o campo de mês como texto comum;
            // o exemplo diz o formato que a API espera.
            if (definicao.tipo === "month") campo.placeholder = "AAAA-MM";
            if (definicao.tipo === "number") {
                campo.min = 1990;
                campo.max = new Date().getFullYear() + 6;
                campo.inputMode = "numeric";
            }
        }

        campo.id = id;
        campo.dataset.campo = definicao.nome;
        if (definicao.maximo) campo.maxLength = definicao.maximo;
        if (definicao.exemplo) campo.placeholder = definicao.exemplo;
        if (valor !== undefined && valor !== null) campo.value = valor;

        caixa.append(rotulo, campo);
        return caixa;
    }

    // Renumera as legendas depois de remover um item, para "Escolaridade 2"
    // virar "Escolaridade 1" e bater com as mensagens de erro da API.
    function renumerar(lista, nome) {
        lista.querySelectorAll(".item-curriculo").forEach((item, posicao) => {
            item.querySelector("legend").textContent = `${nome} ${posicao + 1}`;
            item.querySelector(".botao-rejeitar").setAttribute("aria-label", `Remover ${nome.toLowerCase()} ${posicao + 1}`);
        });
    }

    function adicionarItem(lista, nome, campos, dados = {}) {
        contador += 1;
        const item = document.createElement("fieldset");
        item.className = "item-curriculo";

        const legenda = document.createElement("legend");
        item.append(legenda, ...campos.map((definicao) => criarCampo(definicao, dados[definicao.nome])));

        const remover = document.createElement("button");
        remover.type = "button";
        remover.className = "botao-rejeitar";
        remover.textContent = "Remover";
        remover.addEventListener("click", () => {
            item.remove();
            renumerar(lista, nome);
            // O foco não pode sumir com o item: volta para o botão de adicionar.
            lista.parentElement.querySelector(".secondary-button").focus();
        });
        item.append(remover);

        lista.append(item);
        renumerar(lista, nome);
        return item;
    }

    function lerItens(lista) {
        return [...lista.querySelectorAll(".item-curriculo")].map((item) =>
            Object.fromEntries(
                [...item.querySelectorAll("[data-campo]")].map((campo) => [campo.dataset.campo, campo.value])
            )
        );
    }

    function lerFormulario() {
        return {
            objetivo: formulario.querySelector("#objetivo").value,
            escolaridades: lerItens(listaDeEscolaridades),
            experiencias: lerItens(listaDeExperiencias),
        };
    }

    function preencher(curriculo) {
        niveis = curriculo.niveis;
        formulario.querySelector("#objetivo").value = curriculo.objetivo;
        listaDeEscolaridades.replaceChildren();
        listaDeExperiencias.replaceChildren();
        curriculo.escolaridades.forEach((e) =>
            adicionarItem(listaDeEscolaridades, "Escolaridade", CAMPOS_DA_ESCOLARIDADE, e));
        curriculo.experiencias.forEach((e) =>
            adicionarItem(listaDeExperiencias, "Experiência", CAMPOS_DA_EXPERIENCIA, e));
        mostrarSituacao(curriculo.completo);
    }

    // Monta a prévia com o que está digitado agora, mesmo antes de salvar.
    // Tudo por textContent: o que o jovem digitou nunca vira código na página.
    function montarPrevia() {
        const dados = lerFormulario();
        const conteudo = previa.querySelector("#conteudo-previa");
        const blocos = [];

        const nome = document.createElement("p");
        const forte = document.createElement("strong");
        forte.textContent = nomeDoJovem || "Seu nome";
        nome.append(forte);
        blocos.push(nome);

        const secao = (titulo, itens, vazio) => {
            const cabecalho = document.createElement("h3");
            cabecalho.textContent = titulo;
            blocos.push(cabecalho);

            if (!itens.length) {
                const nada = document.createElement("p");
                nada.textContent = vazio;
                blocos.push(nada);
                return;
            }

            const lista = document.createElement("ul");
            itens.forEach((texto) => {
                const item = document.createElement("li");
                item.textContent = texto;
                lista.append(item);
            });
            blocos.push(lista);
        };

        secao("Objetivo", dados.objetivo.trim() ? [dados.objetivo.trim()] : [], "Não informado.");

        secao(
            "Escolaridade",
            dados.escolaridades.map((e) =>
                `${e.curso} (${e.nivel}), ${e.instituicao}, ${e.anoInicio}` +
                (e.anoFim ? ` a ${e.anoFim}` : ", cursando")),
            "Não informada."
        );

        secao(
            "Experiências",
            dados.experiencias.map((e) =>
                `${e.cargo}, ${e.empresa}, ${nomeDoMes(e.inicio)}` +
                (e.fim ? ` a ${nomeDoMes(e.fim)}` : " até hoje") +
                (e.descricao.trim() ? `. ${e.descricao.trim()}` : "")),
            "Ainda sem experiência. Buscando a primeira oportunidade."
        );

        conteudo.replaceChildren(...blocos);
        previa.hidden = false;
        previa.focus();
    }

    async function carregar() {
        travarCampos(painelDoCurriculo, true);
        try {
            const [resposta, sessao] = await Promise.all([
                chamarComToken("/curriculo"),
                chamarComToken("/sessao/eu"),
            ]);
            const corpo = await resposta.json().catch(() => ({}));
            travarCampos(painelDoCurriculo, false);

            if (sessao.ok) nomeDoJovem = (await sessao.json()).nome || "";

            if (resposta.ok) {
                preencher(corpo);
                return;
            }

            avisarRecusa(resposta, corpo, "Não foi possível abrir o currículo.");
        } catch (erro) {
            travarCampos(painelDoCurriculo, false);
            mostrarAviso(aviso, "erro", "Não conseguimos falar com o servidor. Confira a conexão e tente de novo.");
        }
    }

    painelDoCurriculo.querySelector("#adicionar-escolaridade").addEventListener("click", () => {
        const item = adicionarItem(listaDeEscolaridades, "Escolaridade", CAMPOS_DA_ESCOLARIDADE);
        item.querySelector("input").focus();
    });

    painelDoCurriculo.querySelector("#adicionar-experiencia").addEventListener("click", () => {
        const item = adicionarItem(listaDeExperiencias, "Experiência", CAMPOS_DA_EXPERIENCIA);
        item.querySelector("input").focus();
    });

    painelDoCurriculo.querySelector("#ver-previa").addEventListener("click", montarPrevia);

    formulario.addEventListener("submit", async (evento) => {
        evento.preventDefault();
        aviso.hidden = true;

        const textoOriginal = botaoSalvar.textContent;
        botaoSalvar.disabled = true;
        botaoSalvar.textContent = "Salvando...";

        try {
            const resposta = await chamarComToken("/curriculo", {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(lerFormulario()),
            });
            const corpo = await resposta.json().catch(() => ({}));

            if (resposta.ok) {
                preencher(corpo);
                mostrarAviso(aviso, "sucesso", "Currículo salvo.");
                if (!previa.hidden) montarPrevia();
                return;
            }

            avisarRecusa(resposta, corpo, "Não foi possível salvar o currículo:");
        } catch (erro) {
            mostrarAviso(aviso, "erro", "Não conseguimos falar com o servidor. Confira a conexão e tente de novo.");
        } finally {
            botaoSalvar.disabled = false;
            botaoSalvar.textContent = textoOriginal;
        }
    });

    carregar();
}

// =========================
// MURAL DE VAGAS (US09)
// =========================

// Prazo em texto curto, no horário de Itajaí: "15/12/2026".
function prazoParaLer(texto) {
    return new Date(texto).toLocaleDateString("pt-BR", { timeZone: "America/Sao_Paulo" });
}

const painelDoMural = document.querySelector(".painel-mural");

if (painelDoMural) {
    const aviso = painelDoMural.querySelector("#aviso");
    const filtros = painelDoMural.querySelector("#form-filtros");
    const campoArea = filtros.querySelector("#filtro-area");
    const lista = painelDoMural.querySelector("#lista-mural");
    const resumo = painelDoMural.querySelector("#resumo-mural");
    const semResultado = painelDoMural.querySelector("#sem-resultado");
    const paginacao = painelDoMural.querySelector("#paginacao");
    const anterior = paginacao.querySelector("#pagina-anterior");
    const seguinte = paginacao.querySelector("#pagina-seguinte");
    const paginaAtual = paginacao.querySelector("#pagina-atual");

    // Os filtros moram no endereço (?area=&cidade=&q=&pagina=). Assim o botão
    // voltar do navegador funciona e a busca pode ser compartilhada.
    function filtrosDoEndereco() {
        return new URLSearchParams(window.location.search);
    }

    function irPara(parametros) {
        const limpos = new URLSearchParams();
        parametros.forEach((valor, chave) => {
            if (valor.trim()) limpos.set(chave, valor.trim());
        });
        const busca = limpos.toString();
        history.pushState(null, "", busca ? `?${busca}` : "vagas.html");
        carregarMural();
    }

    function preencherAreas(areas) {
        if (campoArea.options.length > 1) return;
        campoArea.append(...areas.map((area) => new Option(area, area)));
    }

    function cartaoDoMural(vaga) {
        const item = document.createElement("li");
        item.className = "cartao-vaga cartao-mural";

        const titulo = document.createElement("h2");
        const link = document.createElement("a");
        link.href = `vaga.html?id=${vaga.id}`;
        link.textContent = vaga.titulo;
        titulo.append(link);

        const empresa = document.createElement("p");
        empresa.className = "empresa-vaga";
        empresa.textContent = vaga.empresa;

        const dados = document.createElement("p");
        dados.textContent = `${NOMES_DOS_TIPOS[vaga.tipo] || vaga.tipo} · ${vaga.area} · ${vaga.cidade}`;

        const prazo = document.createElement("p");
        prazo.className = "dica";
        prazo.textContent = `Candidaturas até ${prazoParaLer(vaga.expiraEm)}`;

        item.append(titulo, empresa, dados, prazo);
        return item;
    }

    function mostrarPaginacao(dados) {
        paginacao.hidden = dados.totalDePaginas <= 1;
        paginaAtual.textContent = `Página ${dados.pagina} de ${dados.totalDePaginas}`;
        anterior.disabled = dados.pagina <= 1;
        seguinte.disabled = dados.pagina >= dados.totalDePaginas;
        anterior.dataset.pagina = dados.pagina - 1;
        seguinte.dataset.pagina = dados.pagina + 1;
    }

    async function carregarMural() {
        const parametros = filtrosDoEndereco();
        aviso.hidden = true;

        filtros.querySelector("#filtro-q").value = parametros.get("q") || "";
        filtros.querySelector("#filtro-cidade").value = parametros.get("cidade") || "";

        try {
            const resposta = await fetch(`${ENDERECO_DA_API}/vagas?${parametros}`);
            const dados = await resposta.json();
            if (!resposta.ok) {
                mostrarAviso(aviso, "erro", "Não foi possível carregar as vagas.");
                return;
            }

            preencherAreas(dados.opcoes.areas);
            campoArea.value = dados.filtros.area || "";

            lista.replaceChildren(...dados.vagas.map(cartaoDoMural));
            semResultado.hidden = dados.total > 0;
            resumo.textContent = dados.total === 1 ? "1 vaga encontrada." : `${dados.total} vagas encontradas.`;
            mostrarPaginacao(dados);
        } catch (erro) {
            mostrarAviso(aviso, "erro", "Não conseguimos falar com o servidor. Confira a conexão e tente de novo.");
        }
    }

    filtros.addEventListener("submit", (evento) => {
        evento.preventDefault();
        // Busca nova sempre começa da página 1.
        irPara(new URLSearchParams(new FormData(filtros)));
    });

    const limpar = () => {
        filtros.reset();
        irPara(new URLSearchParams());
    };
    painelDoMural.querySelector("#limpar-filtros").addEventListener("click", limpar);
    painelDoMural.querySelector("#limpar-sem-resultado").addEventListener("click", limpar);

    [anterior, seguinte].forEach((botao) =>
        botao.addEventListener("click", () => {
            const parametros = filtrosDoEndereco();
            parametros.set("pagina", botao.dataset.pagina);
            irPara(parametros);
            painelDoMural.scrollIntoView({ behavior: "smooth" });
        })
    );

    window.addEventListener("popstate", carregarMural);
    carregarMural();
}

// --- detalhes da vaga ---

const painelDaVaga = document.querySelector(".painel-detalhe-vaga");

if (painelDaVaga) {
    const aviso = painelDaVaga.querySelector("#aviso");
    const artigo = painelDaVaga.querySelector("#detalhe-vaga");
    const id = new URLSearchParams(window.location.search).get("id");

    function escrever(seletor, texto) {
        painelDaVaga.querySelector(seletor).textContent = texto;
    }

    async function carregarVaga() {
        try {
            const resposta = await fetch(`${ENDERECO_DA_API}/vagas/${encodeURIComponent(id || "")}`);
            const corpo = await resposta.json().catch(() => ({}));

            if (!resposta.ok) {
                const mensagem = corpo.erros?.[0]?.mensagem || "Vaga não encontrada.";
                mostrarAviso(aviso, "erro", mensagem);
                return;
            }

            document.title = `${corpo.titulo} | Conecta Jovem`;
            escrever("#vaga-titulo", corpo.titulo);
            escrever("#vaga-empresa", corpo.empresa);
            escrever("#vaga-tipo", NOMES_DOS_TIPOS[corpo.tipo] || corpo.tipo);
            escrever("#vaga-area", corpo.area);
            escrever("#vaga-cidade", corpo.cidade);
            escrever("#vaga-prazo", prazoParaLer(corpo.expiraEm));
            escrever("#vaga-descricao", corpo.descricao);

            if (corpo.requisitos) {
                escrever("#vaga-requisitos", corpo.requisitos);
                painelDaVaga.querySelector("#bloco-requisitos").hidden = false;
            }

            artigo.hidden = false;
            prepararCandidatura(corpo);
        } catch (erro) {
            mostrarAviso(aviso, "erro", "Não conseguimos falar com o servidor. Confira a conexão e tente de novo.");
        }
    }

    // --- candidatura (US10) ---

    const botao = painelDaVaga.querySelector("#candidatar");
    const entrar = painelDaVaga.querySelector("#entrar-para-candidatar");
    const situacao = painelDaVaga.querySelector("#situacao-candidatura");

    // Escreve a situação com textContent: o texto vem da API e nunca vira HTML.
    function mostrarSituacao(texto, link = null) {
        situacao.replaceChildren(texto);
        if (link) {
            const a = document.createElement("a");
            a.href = link.href;
            a.textContent = link.texto;
            situacao.append(" ", a);
        }
        situacao.hidden = false;
    }

    const LINK_DO_PERFIL = { href: "perfil.html", texto: "Completar meu perfil" };
    const LINK_DAS_CANDIDATURAS = { href: "minhas-candidaturas.html", texto: "Ver minhas candidaturas" };

    async function prepararCandidatura(vaga) {
        // Visitante: leva ao login e volta para esta mesma vaga depois.
        if (!pegarToken()) {
            entrar.href = `login.html?voltar=${encodeURIComponent(`vaga.html?id=${vaga.id}`)}`;
            entrar.hidden = false;
            return;
        }

        const sessao = await chamarComToken("/sessao/eu").catch(() => null);
        if (!sessao || !sessao.ok) {
            esquecerToken();
            entrar.hidden = false;
            return;
        }

        const usuario = await sessao.json();
        if (usuario.perfil !== "JOVEM") {
            mostrarSituacao("Só contas de jovem podem se candidatar às vagas.");
            return;
        }

        const resposta = await chamarComToken(`/candidaturas/vaga/${vaga.id}`).catch(() => null);
        const dados = resposta && resposta.ok ? await resposta.json() : null;

        if (dados?.jaCandidatou) {
            mostrarSituacao("Você já se candidatou a esta vaga.", LINK_DAS_CANDIDATURAS);
            return;
        }

        // RN02: avisa antes do clique o que falta no perfil.
        if (dados && !dados.perfilCompleto) {
            mostrarSituacao(`Para se candidatar, complete seu perfil. Falta: ${dados.faltando.join(", ")}.`, LINK_DO_PERFIL);
        }

        botao.hidden = false;
    }

    botao.addEventListener("click", async () => {
        botao.disabled = true;
        botao.textContent = "Enviando...";

        try {
            const resposta = await chamarComToken("/candidaturas", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ vagaId: Number(id) }),
            });
            const corpo = await resposta.json().catch(() => ({}));

            if (resposta.ok) {
                botao.hidden = true;
                mostrarSituacao("Candidatura enviada! Status: Em análise.", LINK_DAS_CANDIDATURAS);
                return;
            }

            if (resposta.status === 401) {
                esquecerToken();
                window.location.href = `login.html?voltar=${encodeURIComponent(`vaga.html?id=${id}`)}`;
                return;
            }

            const mensagem = corpo.erros?.[0]?.mensagem || "Não foi possível enviar a candidatura.";
            mostrarSituacao(mensagem, corpo.irPara === "perfil.html" ? LINK_DO_PERFIL : null);

            // Vaga encerrada ou candidatura repetida: o botão não serve mais.
            if (resposta.status === 409 || resposta.status === 404) botao.hidden = true;
        } catch (erro) {
            mostrarSituacao("Não conseguimos falar com o servidor. Confira a conexão e tente de novo.");
        } finally {
            botao.disabled = false;
            botao.textContent = "Candidatar-se";
        }
    });

    carregarVaga();
}

// =========================
// CANDIDATOS DA VAGA (US11)
// =========================

const NOMES_DOS_STATUS = {
    EM_ANALISE: "Em análise",
    EM_SELECAO: "Em seleção",
    APROVADA: "Aprovada",
    RECUSADA: "Recusada",
};

// Mês e ano de uma data da API: "03/2025".
function mesEAno(texto) {
    if (!texto) return "atual";
    const data = new Date(texto);
    return `${String(data.getUTCMonth() + 1).padStart(2, "0")}/${data.getUTCFullYear()}`;
}

// Cria um elemento com texto. textContent: nada vindo da API vira HTML.
function elemento(tag, texto, classe) {
    const el = document.createElement(tag);
    if (texto !== undefined && texto !== null) el.textContent = texto;
    if (classe) el.className = classe;
    return el;
}

const painelDeCandidatos = document.querySelector(".painel-candidatos");

if (painelDeCandidatos) {
    const aviso = painelDeCandidatos.querySelector("#aviso");
    const lista = painelDeCandidatos.querySelector("#lista-candidatos");
    const resumo = painelDeCandidatos.querySelector("#resumo-candidatos");
    const filtro = painelDeCandidatos.querySelector("#filtro-status");
    const vagaId = new URLSearchParams(window.location.search).get("vaga");

    if (!pegarToken()) {
        window.location.href = `login.html?voltar=${encodeURIComponent(`candidatos.html?vaga=${vagaId}`)}`;
    }

    filtro.append(...Object.entries(NOMES_DOS_STATUS).map(([valor, nome]) => new Option(nome, valor)));

    function curriculoDoCandidato(c) {
        const bloco = document.createElement("details");
        bloco.className = "curriculo-candidato";
        bloco.append(elemento("summary", "Ver currículo"));

        const contato = elemento("p", `E-mail: ${c.jovem.email || "-"} · Telefone: ${c.jovem.telefone || "-"}`);
        bloco.append(contato);

        if (c.jovem.habilidades) bloco.append(elemento("p", `Habilidades: ${c.jovem.habilidades}`));
        if (c.curriculo.objetivo) bloco.append(elemento("p", `Objetivo: ${c.curriculo.objetivo}`));

        bloco.append(elemento("h4", "Escolaridade"));
        const escolas = elemento("ul");
        c.curriculo.escolaridades.forEach((e) => {
            const fim = e.anoFim ? e.anoFim : "cursando";
            escolas.append(elemento("li", `${e.nivel} · ${e.curso} · ${e.instituicao} (${e.anoInicio} a ${fim})`));
        });
        bloco.append(escolas);

        bloco.append(elemento("h4", "Experiência"));
        if (!c.curriculo.experiencias.length) {
            bloco.append(elemento("p", "Sem experiência registrada."));
        } else {
            const experiencias = elemento("ul");
            c.curriculo.experiencias.forEach((e) => {
                const texto = `${e.cargo} · ${e.empresa} (${mesEAno(e.inicio)} a ${mesEAno(e.fim)})`;
                experiencias.append(elemento("li", e.descricao ? `${texto}: ${e.descricao}` : texto));
            });
            bloco.append(experiencias);
        }

        return bloco;
    }

    function cartaoDoCandidato(c) {
        const item = elemento("li", null, "cartao-vaga cartao-candidato");
        item.append(elemento("h2", c.jovem.nome));

        const selo = elemento("span", NOMES_DOS_STATUS[c.status], `selo-status selo-status--${c.status.toLowerCase()}`);
        const data = elemento("p", `Candidatura em ${formatarData(c.criadaEm)}`, "dica");

        // Troca de status direto na lista (critério da US11).
        const formulario = document.createElement("form");
        formulario.className = "mudar-status";
        const idDoCampo = `status-${c.id}`;
        const rotulo = elemento("label", "Mudar status para");
        rotulo.htmlFor = idDoCampo;
        const campo = document.createElement("select");
        campo.id = idDoCampo;
        campo.append(
            ...Object.entries(NOMES_DOS_STATUS)
                .filter(([valor]) => valor !== c.status)
                .map(([valor, nome]) => new Option(nome, valor))
        );
        const salvar = elemento("button", "Salvar status", "register-button");
        salvar.type = "submit";
        formulario.append(rotulo, campo, salvar);

        formulario.addEventListener("submit", async (evento) => {
            evento.preventDefault();
            salvar.disabled = true;
            await mudarStatus(c, campo.value);
            salvar.disabled = false;
        });

        item.append(selo, data, curriculoDoCandidato(c), formulario);
        return item;
    }

    async function mudarStatus(c, novo) {
        aviso.hidden = true;
        try {
            const resposta = await chamarComToken(`/empresas/candidaturas/${c.id}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ status: novo }),
            });
            const corpo = await resposta.json().catch(() => ({}));
            if (!resposta.ok) {
                aviso.className = "aviso aviso--erro";
                aviso.replaceChildren(elemento("strong", corpo.erros?.[0]?.mensagem || "Não foi possível mudar o status."));
                aviso.hidden = false;
                return;
            }
            aviso.className = "aviso aviso--sucesso";
            aviso.replaceChildren(
                elemento("strong", `${c.jovem.nome}: status mudou para ${NOMES_DOS_STATUS[novo]}. O jovem foi notificado.`)
            );
            aviso.hidden = false;
            carregarCandidatos();
        } catch (erro) {
            mostrarAviso(aviso, "erro", "Não conseguimos falar com o servidor. Confira a conexão e tente de novo.");
        }
    }

    // DEF-19: salvar um status recarrega a lista, e trocar o filtro logo em
    // seguida dispara outro pedido. Se a resposta antiga chegasse por último,
    // ela sobrescrevia a lista: filtro em "Aprovada" mostrando todo mundo.
    // Cada pedido ganha um número, e só a resposta do mais recente vale.
    let ultimoPedido = 0;

    async function carregarCandidatos() {
        const estePedido = ++ultimoPedido;
        const status = filtro.value;
        const busca = new URLSearchParams({ vagaId: vagaId || "" });
        if (status) busca.set("status", status);

        try {
            const resposta = await chamarComToken(`/empresas/candidaturas?${busca}`);
            const corpo = await resposta.json().catch(() => ({}));
            if (estePedido !== ultimoPedido) return;

            if (resposta.status === 401) {
                esquecerToken();
                window.location.href = "login.html";
                return;
            }
            if (!resposta.ok) {
                const mensagem = resposta.status === 403
                    ? "Esta tela é só para contas de empresa."
                    : corpo.erros?.[0]?.mensagem || "Não foi possível carregar os candidatos.";
                mostrarAviso(aviso, "erro", mensagem);
                return;
            }

            painelDeCandidatos.querySelector("#vaga-dos-candidatos").textContent = `Vaga: ${corpo.vaga.titulo}`;
            lista.replaceChildren(...corpo.candidaturas.map(cartaoDoCandidato));

            const total = corpo.candidaturas.length;
            const nomeDoFiltro = status ? ` com status "${NOMES_DOS_STATUS[status]}"` : "";
            resumo.textContent = total
                ? `${total} candidato(s)${nomeDoFiltro}.`
                : `Nenhum candidato${nomeDoFiltro} nesta vaga.`;
        } catch (erro) {
            mostrarAviso(aviso, "erro", "Não conseguimos falar com o servidor. Confira a conexão e tente de novo.");
        }
    }

    filtro.addEventListener("change", carregarCandidatos);
    carregarCandidatos();
}

// =========================
// MINHAS CANDIDATURAS (US12)
// =========================

const painelDeMinhasCandidaturas = document.querySelector(".painel-minhas-candidaturas");

if (painelDeMinhasCandidaturas) {
    const aviso = painelDeMinhasCandidaturas.querySelector("#aviso");
    const lista = painelDeMinhasCandidaturas.querySelector("#lista-minhas-candidaturas");
    const semCandidaturas = painelDeMinhasCandidaturas.querySelector("#sem-candidaturas");

    if (!pegarToken()) {
        window.location.href = "login.html?voltar=minhas-candidaturas.html";
    }

    // Linha do tempo do histórico (RN08), carregada só quando o jovem abre.
    async function mostrarHistorico(c, destino) {
        if (destino.dataset.carregado) return;
        destino.replaceChildren(elemento("p", "Carregando...", "dica"));

        const resposta = await chamarComToken(`/candidaturas/${c.id}`).catch(() => null);
        if (!resposta || !resposta.ok) {
            destino.replaceChildren(elemento("p", "Não foi possível carregar o histórico."));
            return;
        }

        const dados = await resposta.json();
        const linha = elemento("ol", null, "linha-do-tempo");
        dados.historico.forEach((passo) => {
            const texto = passo.de ? `${passo.de} → ${passo.para}` : `Candidatura enviada: ${passo.para}`;
            const item = elemento("li");
            item.append(elemento("strong", texto), elemento("span", ` · ${formatarDataEHora(passo.em)}`, "dica"));
            linha.append(item);
        });
        destino.replaceChildren(linha);
        destino.dataset.carregado = "sim";
    }

    function cartaoDaCandidatura(c) {
        const item = elemento("li", null, "cartao-vaga cartao-candidato");
        item.id = `candidatura-${c.id}`;

        const titulo = elemento("h2");
        const link = elemento("a", c.vaga.titulo);
        link.href = `vaga.html?id=${c.vaga.id}`;
        titulo.append(link);

        const selo = elemento("span", c.nomeDoStatus, `selo-status selo-status--${c.status.toLowerCase()}`);
        const empresa = elemento("p", `${c.vaga.empresa} · ${c.vaga.cidade}`, "empresa-vaga");
        const atualizada = elemento("p", `Última atualização: ${formatarDataEHora(c.atualizadaEm)}`, "dica");

        const detalhes = document.createElement("details");
        detalhes.className = "curriculo-candidato";
        detalhes.append(elemento("summary", "Ver histórico"));
        const historico = elemento("div");
        detalhes.append(historico);
        detalhes.addEventListener("toggle", () => {
            if (detalhes.open) mostrarHistorico(c, historico);
        });

        item.append(titulo, selo, empresa, atualizada, detalhes);
        return item;
    }

    async function carregarMinhasCandidaturas() {
        try {
            const resposta = await chamarComToken("/candidaturas");
            const corpo = await resposta.json().catch(() => ({}));

            if (resposta.status === 401) {
                esquecerToken();
                window.location.href = "login.html?voltar=minhas-candidaturas.html";
                return;
            }
            if (!resposta.ok) {
                const mensagem = resposta.status === 403
                    ? "Esta tela é só para contas de jovem."
                    : corpo.erros?.[0]?.mensagem || "Não foi possível carregar suas candidaturas.";
                mostrarAviso(aviso, "erro", mensagem);
                return;
            }

            lista.replaceChildren(...corpo.candidaturas.map(cartaoDaCandidatura));
            semCandidaturas.hidden = corpo.candidaturas.length > 0;

            // Veio de uma notificação (#candidatura-3): abre o histórico dela.
            const alvo = window.location.hash && lista.querySelector(window.location.hash);
            if (alvo) {
                alvo.querySelector("details").open = true;
                alvo.scrollIntoView({ block: "start" });
            }
        } catch (erro) {
            mostrarAviso(aviso, "erro", "Não conseguimos falar com o servidor. Confira a conexão e tente de novo.");
        }
    }

    carregarMinhasCandidaturas();
}

// =========================
// NOTIFICAÇÕES (US13)
// =========================

const painelDeNotificacoes = document.querySelector(".painel-notificacoes");

if (painelDeNotificacoes) {
    const aviso = painelDeNotificacoes.querySelector("#aviso");
    const lista = painelDeNotificacoes.querySelector("#lista-notificacoes");
    const semNotificacoes = painelDeNotificacoes.querySelector("#sem-notificacoes");

    if (!pegarToken()) {
        window.location.href = "login.html?voltar=notificacoes.html";
    }

    // Abrir marca como lida e depois leva para a candidatura (ou validação).
    async function abrirNotificacao(n, item) {
        if (!n.lida) {
            await chamarComToken(`/notificacoes/${n.id}/lida`, { method: "POST" }).catch(() => null);
            n.lida = true;
            item.classList.remove("notificacao--nova");
        }
        if (n.link) window.location.href = n.link;
    }

    function itemDaNotificacao(n) {
        const item = elemento("li", null, `cartao-vaga notificacao${n.lida ? "" : " notificacao--nova"}`);

        const botao = elemento("button", null, "abrir-notificacao");
        botao.type = "button";
        if (!n.lida) botao.append(elemento("span", "Nova", "selo-nova"));
        botao.append(elemento("span", n.mensagem, "texto-notificacao"));

        const detalhes = [n.vaga, formatarDataEHora(n.criadaEm)].filter(Boolean).join(" · ");
        botao.append(elemento("span", detalhes, "dica"));

        botao.addEventListener("click", () => abrirNotificacao(n, item));
        item.append(botao);
        return item;
    }

    async function carregarNotificacoes() {
        try {
            const resposta = await chamarComToken("/notificacoes");
            if (resposta.status === 401) {
                esquecerToken();
                window.location.href = "login.html?voltar=notificacoes.html";
                return;
            }
            const corpo = await resposta.json().catch(() => ({}));
            if (!resposta.ok) {
                mostrarAviso(aviso, "erro", "Não foi possível carregar as notificações.");
                return;
            }
            lista.replaceChildren(...corpo.notificacoes.map(itemDaNotificacao));
            semNotificacoes.hidden = corpo.notificacoes.length > 0;
        } catch (erro) {
            mostrarAviso(aviso, "erro", "Não conseguimos falar com o servidor. Confira a conexão e tente de novo.");
        }
    }

    carregarNotificacoes();
}
