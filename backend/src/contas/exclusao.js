// Regras da exclusão de conta (TS07 · RNF08 · LGPD). Funções puras, sem
// banco, para dar para testar sozinho.

// A LGPD dá ao titular o direito de pedir a eliminação dos dados. O prazo
// combinado no RNF08 é de até 15 dias corridos depois do pedido.
const PRAZO_EM_DIAS = 15;
const UM_DIA = 24 * 60 * 60 * 1000;

function prazoDaExclusao(solicitadoEm) {
  return new Date(solicitadoEm.getTime() + PRAZO_EM_DIAS * UM_DIA);
}

// O que fica no lugar dos dados pessoais. A linha do usuario e a do jovem
// continuam existindo porque as candidaturas e o histórico das vagas apontam
// para elas (a empresa precisa saber que teve um candidato), mas nada ali
// identifica mais a pessoa. O e-mail usa o domínio .invalid, que nunca
// existe, então ninguém recebe nada nele nem consegue cadastrá-lo.
function dadosAnonimos(usuarioId) {
  return {
    email: `conta-excluida-${usuarioId}@excluida.invalid`,
    nome: "Conta excluída",
    // dataNascimento é obrigatória no banco; uma data fixa não diz nada sobre ninguém.
    dataNascimento: new Date("1900-01-01T00:00:00Z"),
  };
}

// Só o jovem pede a exclusão por esta rota. A conta da empresa guarda dados
// da empresa (razão social, CNPJ, vagas), não de uma pessoa, e tem vagas e
// candidaturas de terceiros ligadas a ela: fica para um fluxo próprio.
function podePedirExclusao(usuario) {
  if (!usuario || usuario.perfil !== "JOVEM") {
    return { pode: false, status: 403, mensagem: "Só a conta de jovem pode ser excluída por aqui." };
  }
  if (usuario.excluidoEm) {
    return { pode: false, status: 409, mensagem: "A exclusão desta conta já foi pedida." };
  }
  return { pode: true };
}

// Pedidos que a rotina ainda precisa concluir.
function pedidoPendente(pedido) {
  return Boolean(pedido) && !pedido.concluidoEm;
}

module.exports = { PRAZO_EM_DIAS, prazoDaExclusao, dadosAnonimos, podePedirExclusao, pedidoPendente };
