const path = require("node:path");

const express = require("express");
const cors = require("cors");
const forcarHttps = require("./https");
const banco = require("./banco");
const { cabecalhosDeSeguranca } = require("./seguranca/cabecalhos");
const { bloquearContaExcluida } = require("./contas/conta-ativa");

const app = express();

// Na hospedagem quem recebe o HTTPS é o proxy da plataforma, que repassa para cá
// em HTTP. Sem isso, req.secure fica sempre falso e o redirecionamento entra em loop.
app.set("trust proxy", 1);

// Não anuncia que o servidor é Express: quem procura falha conhecida de uma
// versão não ganha a dica de graça (defeito DEF-02).
app.disable("x-powered-by");

// Vem antes de tudo: nenhuma rota pode responder por HTTP quando o HTTPS é obrigatório.
app.use(forcarHttps);
app.use(cabecalhosDeSeguranca);

// CORS: por padrão nenhum outro site pode chamar a API pelo navegador, porque
// a tela sai deste mesmo servidor. O OWASP ZAP apontou o "*" que estava aqui
// (defeito DEF-08). Se a tela for publicada em outro endereço, ponha esse
// endereço em CORS_ORIGENS no .env (vários separados por vírgula).
const origensPermitidas = (process.env.CORS_ORIGENS || "")
  .split(",")
  .map((origem) => origem.trim())
  .filter(Boolean);
app.use(cors({ origin: origensPermitidas.length ? origensPermitidas : false }));

// Sem esta linha, req.body chega vazio quando a tela manda JSON.
app.use(express.json());

// TS07: token de conta excluída não passa, mesmo antes de vencer.
app.use(bloquearContaExcluida);

// Rota de saúde: serve para saber se a API está de pé sem depender de banco
// nem de login. É o que o monitoramento do TS08 vai consultar depois.
app.get("/saude", (req, res) => {
  res.json({
    status: "ok",
    servico: "Conecta Jovem Itajai",
    horario: new Date().toISOString(),
  });
});

// TS08: a mesma coisa, mas conferindo o banco. O monitoramento externo chama
// esta: API de pé com banco fora do ar também é sistema fora do ar.
app.get("/saude/banco", async (req, res) => {
  try {
    await banco.$queryRaw`SELECT 1`;
    res.json({ status: "ok", banco: "ok", horario: new Date().toISOString() });
  } catch (falha) {
    console.error("Banco fora do ar na verificação de saúde:", falha.message);
    res.status(503).json({ status: "erro", banco: "fora do ar", horario: new Date().toISOString() });
  }
});

// As rotas de cada item do backlog entram aqui embaixo, uma linha por assunto.
app.use("/jovens", require("./rotas/jovens"));
app.use("/empresas/validacao", require("./rotas/validacao"));
app.use("/empresas/vagas", require("./rotas/vagas-da-empresa"));
app.use("/empresas/candidaturas", require("./rotas/candidaturas-da-empresa"));
app.use("/empresas", require("./rotas/empresas"));
app.use("/sessao", require("./rotas/sessao"));
app.use("/perfil", require("./rotas/perfil"));
app.use("/curriculo", require("./rotas/curriculo"));
app.use("/admin/validacoes", require("./rotas/admin-validacoes"));
app.use("/vagas", require("./rotas/mural"));
app.use("/candidaturas", require("./rotas/candidaturas"));
app.use("/notificacoes", require("./rotas/notificacoes"));
app.use("/conta", require("./rotas/conta"));

// O mesmo servidor entrega as telas. Em desenvolvimento isso evita precisar de
// dois programas no ar, e a tela passa a falar com a API no mesmo endereço.
// As camadas continuam separadas nas pastas: aqui só se define quem serve.
app.use(express.static(path.join(__dirname, "..", "..", "frontend")));

// Qualquer endereço que não casou com nada acima cai aqui.
app.use((req, res) => {
  res.status(404).json({ erro: "Endereço não encontrado" });
});

module.exports = app;
