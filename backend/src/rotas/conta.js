const express = require("express");

const banco = require("../banco");
const { exigirLogin } = require("../seguranca/porta");
const { conferirSenha } = require("../seguranca/senha");
const { prazoDaExclusao, podePedirExclusao, PRAZO_EM_DIAS } = require("../contas/exclusao");
const { concluirPedido } = require("../contas/processar-exclusoes");

const rotas = express.Router();

rotas.use(exigirLogin);

function erro(mensagem, campo = null) {
  return { erros: [{ campo, mensagem }] };
}

// POST /conta/exclusao { senha } -> registra o pedido de exclusão (TS07).
// Pede a senha de novo: com o computador aberto, outra pessoa não apaga a
// conta de ninguém só com um clique.
rotas.post("/exclusao", async (req, res) => {
  const senha = req.body?.senha;
  if (typeof senha !== "string" || !senha) {
    return res.status(400).json(erro("Digite sua senha para confirmar.", "senha"));
  }

  try {
    const usuario = await banco.usuario.findUnique({ where: { id: req.usuario.id } });

    const conferencia = podePedirExclusao(usuario);
    if (!conferencia.pode) return res.status(conferencia.status).json(erro(conferencia.mensagem));

    if (!(await conferirSenha(senha, usuario.senhaHash))) {
      return res.status(401).json(erro("Senha incorreta.", "senha"));
    }

    const agora = new Date();
    // A conta para de entrar no mesmo instante; o pedido fica registrado com o prazo.
    const pedido = await banco.$transaction(async (tx) => {
      await tx.usuario.update({ where: { id: usuario.id }, data: { excluidoEm: agora } });
      return tx.pedidoExclusao.create({
        data: { usuarioId: usuario.id, solicitadoEm: agora, prazo: prazoDaExclusao(agora) },
      });
    });

    // Conclui já, sem esperar a rotina de hora em hora. Se falhar aqui, a
    // rotina tenta de novo; o pedido já está gravado e não se perde.
    let concluidoEm = null;
    try {
      concluidoEm = new Date();
      await concluirPedido(pedido, concluidoEm);
    } catch (falha) {
      concluidoEm = null;
      console.error("Falha ao concluir a exclusão agora (a rotina tenta de novo):", falha.message);
    }

    return res.status(201).json({
      solicitadoEm: pedido.solicitadoEm,
      prazo: pedido.prazo,
      concluidoEm,
      mensagem: `Pedido registrado. Seus dados pessoais serão apagados em até ${PRAZO_EM_DIAS} dias; em geral, na hora.`,
    });
  } catch (falha) {
    console.error("Falha ao pedir a exclusão da conta:", falha);
    return res.status(500).json(erro("Não foi possível registrar o pedido agora."));
  }
});

module.exports = rotas;
