// Vagas de exemplo para o mural não ficar vazio na apresentação e no site
// publicado. São 3 empresas fictícias, já validadas, com 10 vagas abertas em
// cidades da região. Tudo leva "(exemplo)" no nome da empresa, para ninguém
// confundir com vaga de verdade.
//
// Uso, dentro de backend/:  npm run vagas:exemplo
// Rodar de novo não duplica: vaga com o mesmo título na mesma empresa é pulada.
// Os prazos são contados a partir do dia em que o script roda.

require("dotenv/config");

const crypto = require("node:crypto");

const banco = require("../banco");
const { conferirVaga } = require("../vagas/regras");
const { cnpjValido } = require("../empresas/regras");

const UM_DIA = 24 * 60 * 60 * 1000;

// CNPJ válido a partir de 12 dígitos (calcula os 2 verificadores). Os números
// começam com 98, faixa que não usamos em mais nada do projeto.
function cnpjComDigitos(base) {
  const digito = (numeros) => {
    const pesos = numeros.length === 12 ? [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2] : [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
    const soma = numeros.split("").reduce((total, n, i) => total + Number(n) * pesos[i], 0);
    const resto = soma % 11;
    return resto < 2 ? "0" : String(11 - resto);
  };
  const primeiro = base + digito(base);
  const completo = primeiro + digito(primeiro);
  return completo.replace(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/, "$1.$2.$3/$4-$5");
}

const EMPRESAS = [
  { chave: "mercado", email: "exemplo-mercado@teste.com", razaoSocial: "Mercado Bom Preço (exemplo)", base: "980000000001" },
  { chave: "transportes", email: "exemplo-transportes@teste.com", razaoSocial: "Rota Sul Transportes (exemplo)", base: "980000000002" },
  { chave: "escritorio", email: "exemplo-escritorio@teste.com", razaoSocial: "Escritório Contábil Farol (exemplo)", base: "980000000003" },
];

const VAGAS = [
  {
    empresa: "mercado", dias: 45, tipo: "APRENDIZAGEM", area: "Atendimento e vendas", cidade: "Itajaí",
    titulo: "Jovem aprendiz de atendimento ao cliente",
    descricao: "Atender os clientes no salão e no caixa de apoio, organizar as gôndolas e ajudar na conferência de preços. Jornada de 4 horas, no contraturno da escola, com curso de aprendizagem uma vez por semana.",
    requisitos: "Ter entre 14 e 24 anos e estar matriculado na escola. Gostar de conversar com as pessoas.",
  },
  {
    empresa: "mercado", dias: 30, tipo: "APRENDIZAGEM", area: "Comércio", cidade: "Navegantes",
    titulo: "Jovem aprendiz de reposição e estoque",
    descricao: "Receber mercadorias, conferir notas, repor os produtos nas prateleiras e ajudar no controle de validade. Treinamento no primeiro mês com um colega da equipe.",
    requisitos: "Estar cursando o ensino fundamental ou médio.",
  },
  {
    empresa: "mercado", dias: 60, tipo: "ESTAGIO", area: "Administração", cidade: "Itajaí",
    titulo: "Estágio em administração e compras",
    descricao: "Apoiar o setor de compras: cotação com fornecedores, lançamento de pedidos e acompanhamento das entregas. Contato direto com o gerente da loja.",
    requisitos: "Cursando Administração, Gestão Comercial ou curso técnico em Administração.",
  },
  {
    empresa: "transportes", dias: 40, tipo: "APRENDIZAGEM", area: "Logística", cidade: "Itajaí",
    titulo: "Jovem aprendiz de logística portuária",
    descricao: "Acompanhar a programação de cargas, conferir documentos de embarque e ajudar no controle do pátio. Ótima porta de entrada para quem quer trabalhar com o porto.",
    requisitos: "Ter entre 16 e 24 anos e estar estudando.",
  },
  {
    empresa: "transportes", dias: 50, tipo: "ESTAGIO", area: "Tecnologia", cidade: "Itajaí",
    titulo: "Estágio em suporte de TI",
    descricao: "Atender os chamados dos colegas, configurar computadores e impressoras, cuidar do cadastro de usuários e ajudar a manter as planilhas de controle da frota.",
    requisitos: "Cursando Ciência da Computação, Sistemas de Informação ou curso técnico em Informática.",
  },
  {
    empresa: "transportes", dias: 35, tipo: "ESTAGIO", area: "Logística", cidade: "Navegantes",
    titulo: "Estágio em planejamento de rotas",
    descricao: "Montar as rotas de entrega do dia, acompanhar os motoristas pelo sistema de rastreamento e registrar os atrasos e ocorrências.",
    requisitos: "Cursando Logística, Engenharia de Produção ou Administração. Saber usar planilhas.",
  },
  {
    empresa: "escritorio", dias: 55, tipo: "APRENDIZAGEM", area: "Administração", cidade: "Balneário Camboriú",
    titulo: "Jovem aprendiz de auxiliar administrativo",
    descricao: "Organizar documentos dos clientes, digitalizar e arquivar papéis, atender o telefone e agendar visitas. Ambiente tranquilo, com acompanhamento de um tutor.",
    requisitos: "Estar matriculado no ensino médio. Ter organização e cuidado com documentos.",
  },
  {
    empresa: "escritorio", dias: 60, tipo: "ESTAGIO", area: "Administração", cidade: "Itajaí",
    titulo: "Estágio em contabilidade",
    descricao: "Lançar notas fiscais, conferir extratos bancários e ajudar no fechamento mensal das empresas clientes, sempre com a revisão de um contador.",
    requisitos: "Cursando Ciências Contábeis a partir do segundo semestre.",
  },
  {
    empresa: "escritorio", dias: 25, tipo: "APRENDIZAGEM", area: "Atendimento e vendas", cidade: "Camboriú",
    titulo: "Jovem aprendiz de recepção",
    descricao: "Receber os clientes, organizar a agenda das reuniões, cuidar da sala de espera e encaminhar os recados para a equipe.",
    requisitos: "Ter entre 14 e 24 anos e estar estudando. Boa comunicação.",
  },
  {
    empresa: "escritorio", dias: 45, tipo: "ESTAGIO", area: "Tecnologia", cidade: "Balneário Camboriú",
    titulo: "Estágio em automação de planilhas",
    descricao: "Criar e melhorar planilhas que automatizam tarefas repetidas do escritório, como a conferência de notas e os relatórios dos clientes.",
    requisitos: "Cursando Computação, Sistemas de Informação ou Análise e Desenvolvimento de Sistemas. Conhecer Excel ou Google Planilhas.",
  },
];

function dataDaqui(dias, agora) {
  return new Date(agora.getTime() + dias * UM_DIA).toISOString().slice(0, 10);
}

// A senha é aleatória e ninguém sabe: essas contas existem só para mostrar vagas.
async function garantirEmpresa({ email, razaoSocial, base }) {
  const cnpj = cnpjComDigitos(base);
  if (!cnpjValido(cnpj)) throw new Error(`CNPJ gerado inválido: ${cnpj}`);

  const usuario = await banco.usuario.upsert({
    where: { email },
    update: {},
    create: { email, perfil: "EMPRESA", senhaHash: crypto.randomBytes(32).toString("hex") },
  });

  return banco.empresa.upsert({
    where: { usuarioId: usuario.id },
    update: { status: "VALIDADA" },
    create: { usuarioId: usuario.id, razaoSocial, cnpj, status: "VALIDADA" },
  });
}

async function criarExemplos() {
  const agora = new Date();
  const empresas = {};
  for (const dados of EMPRESAS) empresas[dados.chave] = await garantirEmpresa(dados);

  let criadas = 0;
  for (const { empresa, dias, ...campos } of VAGAS) {
    const empresaId = empresas[empresa].id;
    const jaExiste = await banco.vaga.findFirst({ where: { empresaId, titulo: campos.titulo, removidaEm: null } });
    if (jaExiste) continue;

    // Passa pelas mesmas regras da tela da empresa (US08): nada de vaga inválida no mural.
    const conferida = conferirVaga({ ...campos, expiraEm: dataDaqui(dias, agora) }, agora);
    if (!conferida.valido) {
      throw new Error(`Vaga de exemplo inválida (${campos.titulo}): ${conferida.erros.map((e) => e.mensagem).join(" ")}`);
    }

    await banco.vaga.create({ data: { ...conferida.vaga, empresaId } });
    criadas += 1;
  }

  console.log(`${criadas} vaga(s) de exemplo criada(s); ${VAGAS.length - criadas} já existia(m).`);
}

criarExemplos()
  .catch((erro) => {
    console.error("Falha ao criar as vagas de exemplo:", erro.message);
    process.exitCode = 1;
  })
  .finally(() => banco.$disconnect());
