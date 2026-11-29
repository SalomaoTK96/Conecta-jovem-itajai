// Tempo de resposta das rotas principais em uso normal (M3 desempenho).
// Um usuario só, pedidos em sequência: mede o tempo que cada rota leva quando
// o servidor não está sob carga. Complementa o teste de carga do mural.
//
// Uso, com a API no ar:  node test/carga/rotas.js --email ana@teste.com --senha senha1234
// O usuario informado precisa ser um jovem com perfil completo.

const { percentil } = require("./mural");

function argumento(nome, padrao) {
  const i = process.argv.indexOf(`--${nome}`);
  return i >= 0 && process.argv[i + 1] ? process.argv[i + 1] : padrao;
}

const ENDERECO = argumento("endereco", "http://localhost:3000");
const REPETICOES = Number(argumento("repeticoes", "100"));

async function medir(nome, pedir) {
  const tempos = [];
  let erros = 0;
  for (let i = 0; i < REPETICOES; i += 1) {
    const inicio = performance.now();
    const resposta = await pedir();
    await resposta.arrayBuffer();
    if (resposta.ok) tempos.push(performance.now() - inicio);
    else erros += 1;
  }
  const ordenados = tempos.sort((a, b) => a - b);
  const media = ordenados.reduce((s, t) => s + t, 0) / (ordenados.length || 1);
  const arred = (n) => Math.round(n * 10) / 10;
  return { rota: nome, pedidos: REPETICOES, erros, mediaMs: arred(media), p95Ms: arred(percentil(ordenados, 95)), maximoMs: arred(ordenados.at(-1) || 0) };
}

async function principal() {
  const email = argumento("email", "ana@teste.com");
  const senha = argumento("senha", "senha1234");
  const json = { "Content-Type": "application/json" };

  const login = await fetch(`${ENDERECO}/sessao`, { method: "POST", headers: json, body: JSON.stringify({ email, senha }) });
  const { token } = await login.json();
  if (!token) throw new Error("Não consegui entrar. Confira --email e --senha.");
  const comToken = { Authorization: `Bearer ${token}` };

  const mural = await fetch(`${ENDERECO}/vagas`).then((r) => r.json());
  const idDeVaga = mural.vagas[0].id;

  const resultados = [];
  resultados.push(await medir("GET /saude", () => fetch(`${ENDERECO}/saude`)));
  resultados.push(await medir("GET /vagas (mural)", () => fetch(`${ENDERECO}/vagas`)));
  resultados.push(await medir("GET /vagas?q=atendimento", () => fetch(`${ENDERECO}/vagas?q=atendimento`)));
  resultados.push(await medir("GET /vagas/:id (detalhe)", () => fetch(`${ENDERECO}/vagas/${idDeVaga}`)));
  resultados.push(await medir("GET /perfil", () => fetch(`${ENDERECO}/perfil`, { headers: comToken })));
  resultados.push(await medir("GET /candidaturas", () => fetch(`${ENDERECO}/candidaturas`, { headers: comToken })));
  resultados.push(await medir("GET /notificacoes/nao-lidas", () => fetch(`${ENDERECO}/notificacoes/nao-lidas`, { headers: comToken })));
  // O login é lento de propósito: o BCrypt com custo 10 leva dezenas de ms (TS01).
  // Login certo não conta para a trava de força bruta, só os errados.
  resultados.push(await medir("POST /sessao (login)", () =>
    fetch(`${ENDERECO}/sessao`, { method: "POST", headers: json, body: JSON.stringify({ email, senha }) })));

  console.table(resultados);

  const saida = argumento("saida", null);
  if (saida) {
    require("node:fs").writeFileSync(saida, JSON.stringify({ data: new Date().toISOString(), resultados }, null, 2));
    console.log(`Resultados gravados em ${saida}`);
  }
  return resultados;
}

if (require.main === module) {
  principal().catch((erro) => {
    console.error("Falha:", erro.message);
    process.exitCode = 1;
  });
}
