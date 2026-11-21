// IT-LGPD: TS07 (RNF08). Visibilidade dos dados pessoais e exclusão da conta,
// conferindo no banco o que sobra depois do pedido.

const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");

const { api, banco, SENHA, limparBanco, criarEmpresa, criarJovemCompleto, publicarVaga } = require("./ajuda");
const { processarExclusoes } = require("../../src/contas/processar-exclusoes");

const com = (token) => ({ Authorization: `Bearer ${token}` });
const TELEFONE = "(47) 99999-1111";
const ENDERECO = "Rua A, 10";

let empresa;
let outraEmpresa;
let jovem;
let vaga;
let candidaturaId;

before(async () => {
  await limparBanco();
  empresa = await criarEmpresa("empresa@teste.com", "11.222.333/0001-81");
  outraEmpresa = await criarEmpresa("outra@teste.com", "11.444.777/0001-61");
  jovem = await criarJovemCompleto("carla@teste.com", "Carla Teste");
  vaga = await publicarVaga(empresa);
  const resposta = await api().post("/candidaturas").set(com(jovem)).send({ vagaId: vaga.id }).expect(201);
  candidaturaId = resposta.body.id;
});
after(() => banco.$disconnect());

test("TS07-1: empresa sem candidatura do jovem não vê o currículo dele", async () => {
  const resposta = await api().get(`/empresas/candidaturas/${candidaturaId}`).set(com(outraEmpresa)).expect(404);
  assert.doesNotMatch(JSON.stringify(resposta.body), /99999|Rua A/);
});

test("TS07-2: empresa com candidatura do jovem vê o currículo e o contato", async () => {
  const resposta = await api().get(`/empresas/candidaturas/${candidaturaId}`).set(com(empresa)).expect(200);
  const texto = JSON.stringify(resposta.body);
  assert.match(texto, /99999-1111/);
  assert.match(texto, /Primeiro emprego/);
});

test("TS07-4: rotas públicas não devolvem telefone nem endereço", async () => {
  const mural = await api().get("/vagas").expect(200);
  const detalhe = await api().get(`/vagas/${vaga.id}`).expect(200);

  for (const corpo of [mural.body, detalhe.body]) {
    const texto = JSON.stringify(corpo);
    assert.ok(!texto.includes(TELEFONE), "telefone apareceu numa rota pública");
    assert.ok(!texto.includes(ENDERECO), "endereço apareceu numa rota pública");
    assert.ok(!texto.includes("carla@teste.com"), "e-mail do jovem apareceu numa rota pública");
  }
});

test("TS07-3: pedido de exclusão exige a senha certa", async () => {
  await api().post("/conta/exclusao").set(com(jovem)).send({}).expect(400);
  await api().post("/conta/exclusao").set(com(jovem)).send({ senha: "errada123" }).expect(401);
  assert.equal(await banco.pedidoExclusao.count(), 0);
});

test("TS07-3: empresa não pede exclusão por esta rota", async () => {
  await api().post("/conta/exclusao").set(com(empresa)).send({ senha: SENHA }).expect(403);
});

test("TS07-3: jovem pede a exclusão → pedido registrado com prazo de 15 dias e concluído", async () => {
  const resposta = await api().post("/conta/exclusao").set(com(jovem)).send({ senha: SENHA }).expect(201);

  const pedido = await banco.pedidoExclusao.findFirst();
  const dias = (pedido.prazo - pedido.solicitadoEm) / 86400000;
  assert.equal(dias, 15);
  assert.ok(pedido.concluidoEm, "o pedido devia estar concluído");
  assert.ok(resposta.body.concluidoEm);
});

test("TS07-3: depois da exclusão o login falha e o token antigo para de valer", async () => {
  await api().post("/sessao").send({ email: "carla@teste.com", senha: SENHA }).expect(401);
  await api().get("/sessao/eu").set(com(jovem)).expect(401);
  await api().get("/perfil").set(com(jovem)).expect(401);
});

test("TS07-3: os dados pessoais somem do banco, a candidatura fica sem identificar o jovem", async () => {
  assert.equal(await banco.usuario.count({ where: { email: "carla@teste.com" } }), 0);
  assert.equal(await banco.perfil.count(), 0);
  assert.equal(await banco.curriculo.count(), 0);
  assert.equal(await banco.escolaridade.count(), 0);

  const candidatura = await banco.candidatura.findUnique({ where: { id: candidaturaId }, include: { jovem: true } });
  assert.equal(candidatura.jovem.nome, "Conta excluída");

  const daEmpresa = await api().get(`/empresas/candidaturas/${candidaturaId}`).set(com(empresa)).expect(200);
  const texto = JSON.stringify(daEmpresa.body);
  assert.doesNotMatch(texto, /Carla|carla@teste|99999|Rua A/);
});

test("TS07-3: o e-mail fica livre para um cadastro novo", async () => {
  await api()
    .post("/jovens")
    .send({ nome: "Carla Nova", email: "carla@teste.com", senha: SENHA, dataNascimento: "2007-05-10" })
    .expect(201);
});

test("TS07: a rotina conclui pedido que ficou pendente", async () => {
  const outro = await criarJovemCompleto("davi@teste.com", "Davi Teste");
  const usuario = await banco.usuario.findUnique({ where: { email: "davi@teste.com" } });
  const agora = new Date();
  await banco.usuario.update({ where: { id: usuario.id }, data: { excluidoEm: agora } });
  await banco.pedidoExclusao.create({
    data: { usuarioId: usuario.id, solicitadoEm: agora, prazo: new Date(agora.getTime() + 15 * 86400000) },
  });

  assert.equal(await processarExclusoes(), 1);
  assert.equal(await processarExclusoes(), 0);
  await api().get("/perfil").set(com(outro)).expect(401);
  assert.equal(await banco.usuario.count({ where: { email: "davi@teste.com" } }), 0);
});
