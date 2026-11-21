const banco = require("../banco");
const { lerToken } = require("../seguranca/token");
const { tokenDoPedido } = require("../seguranca/porta");

// TS07: o token vale 8 horas. Sem esta trava, quem pediu a exclusão ainda
// usaria o token que já tinha até ele vencer. Aqui, todo pedido com token de
// uma conta excluída é recusado, como se o token não existisse.
// Pedido sem token passa direto: as rotas públicas continuam públicas.
async function bloquearContaExcluida(req, res, next) {
  const conteudo = lerToken(tokenDoPedido(req));
  if (!conteudo) return next();

  try {
    const usuario = await banco.usuario.findUnique({
      where: { id: conteudo.id },
      select: { excluidoEm: true },
    });

    if (!usuario || usuario.excluidoEm) {
      return res.status(401).json({ erros: [{ campo: null, mensagem: "Faça login para continuar." }] });
    }
    return next();
  } catch (falha) {
    console.error("Falha ao conferir a conta:", falha);
    return res.status(500).json({ erros: [{ campo: null, mensagem: "Não foi possível conferir a sessão." }] });
  }
}

module.exports = { bloquearContaExcluida };
