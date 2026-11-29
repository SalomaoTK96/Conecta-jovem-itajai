// Contas prontas para a apresentação: um jovem com perfil e currículo
// completos, uma empresa validada com 2 vagas e um administrador. Assim a
// demonstração ao vivo não depende de cadastrar tudo na hora.
//
// O jovem já se candidatou a uma das vagas, para a empresa ter um candidato
// para mostrar e mudar o status. A outra vaga fica livre para a candidatura
// ao vivo.
//
// Uso, dentro de backend/:  npm run contas:demo
// A senha das 3 contas vem de DEMO_SENHA no .env (o repositório é público,
// então nada de senha no código). Rodar de novo não duplica nem troca senha.

require("dotenv/config");

const banco = require("../banco");
const { gerarHash } = require("../seguranca/senha");
const { conferirVaga } = require("../vagas/regras");
const { cnpjValido } = require("../empresas/regras");
const { TAMANHO_MINIMO_DA_SENHA } = require("../jovens/regras");
const { mensagemDeConfirmacao } = require("../candidaturas/regras");
const { criarNotificacao } = require("../notificacoes/criar");

const UM_DIA = 24 * 60 * 60 * 1000;

const CONTAS = {
  jovem: "jovem-demo@teste.com",
  empresa: "empresa-demo@teste.com",
  admin: "admin-demo@teste.com",
};

// CNPJ válido da faixa 97, que não é usada em mais nada do projeto.
const CNPJ_DA_EMPRESA = "97.000.000/0001-23";

const VAGAS = [
  {
    titulo: "Jovem aprendiz de atendimento na loja",
    tipo: "APRENDIZAGEM", area: "Atendimento e vendas", cidade: "Itajaí", dias: 40,
    descricao: "Atender os clientes no balcão, organizar a vitrine e ajudar no caixa. Jornada de 4 horas, no contraturno da escola.",
    requisitos: "Ter entre 14 e 24 anos e estar estudando.",
  },
  {
    titulo: "Estágio em marketing digital",
    tipo: "ESTAGIO", area: "Tecnologia", cidade: "Itajaí", dias: 50,
    descricao: "Cuidar das redes sociais da loja, criar posts simples e acompanhar os números de alcance com a equipe.",
    requisitos: "Cursando Publicidade, Marketing ou Design.",
  },
];

function dataDaqui(dias, agora) {
  return new Date(agora.getTime() + dias * UM_DIA).toISOString().slice(0, 10);
}

// Cria o usuario se ainda não existe. Se o e-mail já é de outro perfil, para:
// melhor avisar do que mexer na conta de alguém.
async function garantirUsuario(email, perfil, senhaHash) {
  const existente = await banco.usuario.findUnique({ where: { email } });
  if (existente && existente.perfil !== perfil) {
    throw new Error(`O e-mail ${email} já é de uma conta de ${existente.perfil.toLowerCase()}.`);
  }
  return existente || banco.usuario.create({ data: { email, perfil, senhaHash } });
}

async function garantirJovem(usuario) {
  const jovem =
    (await banco.jovem.findUnique({ where: { usuarioId: usuario.id } })) ||
    (await banco.jovem.create({
      // 19 anos: maior de idade, então não precisa de responsável (RN09).
      data: { usuarioId: usuario.id, nome: "Lucas Demonstração", dataNascimento: new Date("2007-03-15T12:00:00Z") },
    }));

  await banco.perfil.upsert({
    where: { jovemId: jovem.id },
    update: {},
    create: { jovemId: jovem.id, telefone: "(47) 90000-0000", endereco: "Rua de Exemplo, 100 - Centro, Itajaí", habilidades: "Atendimento, Excel básico, redes sociais" },
  });

  const curriculo = await banco.curriculo.upsert({
    where: { jovemId: jovem.id },
    update: {},
    create: { jovemId: jovem.id, objetivo: "Primeira experiência profissional como jovem aprendiz ou estagiário." },
  });

  if ((await banco.escolaridade.count({ where: { curriculoId: curriculo.id } })) === 0) {
    await banco.escolaridade.create({
      data: { curriculoId: curriculo.id, instituicao: "Escola Estadual de Exemplo", curso: "Ensino médio", nivel: "Ensino médio", anoInicio: 2022, anoFim: 2024 },
    });
  }

  return jovem;
}

async function garantirEmpresa(usuario) {
  if (!cnpjValido(CNPJ_DA_EMPRESA)) throw new Error(`CNPJ de demonstração inválido: ${CNPJ_DA_EMPRESA}`);

  return banco.empresa.upsert({
    where: { usuarioId: usuario.id },
    update: { status: "VALIDADA" },
    create: {
      usuarioId: usuario.id,
      razaoSocial: "Loja Demonstração (exemplo)",
      cnpj: CNPJ_DA_EMPRESA,
      status: "VALIDADA",
      nomeResponsavel: "Responsável de Exemplo",
      telefone: "(47) 90000-0001",
    },
  });
}

async function garantirVagas(empresa, agora) {
  const vagas = [];
  for (const { dias, ...campos } of VAGAS) {
    const existente = await banco.vaga.findFirst({ where: { empresaId: empresa.id, titulo: campos.titulo, removidaEm: null } });
    if (existente) {
      vagas.push(existente);
      continue;
    }

    // As mesmas regras da tela da empresa (US08).
    const conferida = conferirVaga({ ...campos, expiraEm: dataDaqui(dias, agora) }, agora);
    if (!conferida.valido) throw new Error(`Vaga de demonstração inválida: ${conferida.erros.map((e) => e.mensagem).join(" ")}`);

    vagas.push(await banco.vaga.create({ data: { ...conferida.vaga, empresaId: empresa.id } }));
  }
  return vagas;
}

// Mesmo caminho da rota de candidatura (US10): candidatura, histórico e
// notificação na mesma transação.
async function garantirCandidatura(jovem, usuarioDoJovem, vaga) {
  const existente = await banco.candidatura.findUnique({ where: { jovemId_vagaId: { jovemId: jovem.id, vagaId: vaga.id } } });
  if (existente) return;

  await banco.$transaction(async (tx) => {
    const nova = await tx.candidatura.create({ data: { jovemId: jovem.id, vagaId: vaga.id, status: "EM_ANALISE" } });
    await tx.historicoCandidatura.create({
      data: { candidaturaId: nova.id, statusAnterior: null, statusNovo: "EM_ANALISE", alteradoPorId: usuarioDoJovem.id },
    });
    await criarNotificacao(tx, { destinatarioId: usuarioDoJovem.id, mensagem: mensagemDeConfirmacao(vaga), candidaturaId: nova.id });
  });
}

async function criarContas() {
  const senha = process.env.DEMO_SENHA || "";
  if (senha.length < TAMANHO_MINIMO_DA_SENHA) {
    console.error(`Preencha DEMO_SENHA no .env com pelo menos ${TAMANHO_MINIMO_DA_SENHA} caracteres.`);
    process.exitCode = 1;
    return;
  }

  const senhaHash = await gerarHash(senha);
  const agora = new Date();

  const usuarioDoJovem = await garantirUsuario(CONTAS.jovem, "JOVEM", senhaHash);
  const usuarioDaEmpresa = await garantirUsuario(CONTAS.empresa, "EMPRESA", senhaHash);
  await garantirUsuario(CONTAS.admin, "ADMIN", senhaHash);

  const jovem = await garantirJovem(usuarioDoJovem);
  const empresa = await garantirEmpresa(usuarioDaEmpresa);
  const [primeiraVaga] = await garantirVagas(empresa, agora);
  await garantirCandidatura(jovem, usuarioDoJovem, primeiraVaga);

  console.log("Contas de demonstração prontas (senha: a do DEMO_SENHA):");
  console.log(`  Jovem:   ${CONTAS.jovem}`);
  console.log(`  Empresa: ${CONTAS.empresa}`);
  console.log(`  Admin:   ${CONTAS.admin}`);
}

criarContas()
  .catch((erro) => {
    console.error("Falha ao criar as contas de demonstração:", erro.message);
    process.exitCode = 1;
  })
  .finally(() => banco.$disconnect());
