// TS07 (RNF08 · LGPD): regras da exclusão de conta.

const { test } = require("node:test");
const assert = require("node:assert/strict");

const {
  PRAZO_EM_DIAS,
  prazoDaExclusao,
  dadosAnonimos,
  podePedirExclusao,
  pedidoPendente,
} = require("../../src/contas/exclusao");

test("o prazo é de 15 dias corridos depois do pedido", () => {
  assert.equal(PRAZO_EM_DIAS, 15);
  const pedido = new Date("2026-11-21T10:00:00Z");
  assert.equal(prazoDaExclusao(pedido).toISOString(), "2026-12-06T10:00:00.000Z");
});

test("o prazo atravessa a virada do mês e do ano", () => {
  assert.equal(prazoDaExclusao(new Date("2026-12-25T00:00:00Z")).toISOString(), "2027-01-09T00:00:00.000Z");
});

test("os dados anônimos não guardam nada do usuario", () => {
  const anonimo = dadosAnonimos(42);
  assert.equal(anonimo.email, "conta-excluida-42@excluida.invalid");
  assert.equal(anonimo.nome, "Conta excluída");
  assert.equal(anonimo.dataNascimento.toISOString().slice(0, 10), "1900-01-01");
});

test("cada conta excluída ganha um e-mail diferente (o e-mail é único no banco)", () => {
  assert.notEqual(dadosAnonimos(1).email, dadosAnonimos(2).email);
});

test("jovem com conta ativa pode pedir a exclusão", () => {
  assert.deepEqual(podePedirExclusao({ perfil: "JOVEM", excluidoEm: null }), { pode: true });
});

test("empresa e administrador não usam esta rota", () => {
  assert.equal(podePedirExclusao({ perfil: "EMPRESA", excluidoEm: null }).status, 403);
  assert.equal(podePedirExclusao({ perfil: "ADMIN", excluidoEm: null }).status, 403);
});

test("sem usuario, não pode", () => {
  assert.equal(podePedirExclusao(null).pode, false);
});

test("pedido repetido é recusado", () => {
  const resposta = podePedirExclusao({ perfil: "JOVEM", excluidoEm: new Date() });
  assert.equal(resposta.pode, false);
  assert.equal(resposta.status, 409);
});

test("pedido sem data de conclusão está pendente", () => {
  assert.equal(pedidoPendente({ concluidoEm: null }), true);
  assert.equal(pedidoPendente({ concluidoEm: new Date() }), false);
  assert.equal(pedidoPendente(null), false);
});
