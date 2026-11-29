const crypto = require("node:crypto");

const banco = require("../banco");
const { dadosAnonimos } = require("./exclusao");

// TS07: conclui os pedidos de exclusão pendentes. Apaga perfil, currículo e
// notificações do jovem e troca nome, e-mail, nascimento e senha por valores
// que não identificam ninguém. As candidaturas ficam (com o nome "Conta
// excluída") para não apagar o histórico das vagas das empresas.
// Tudo de um pedido vai numa transação: ou some tudo, ou nada muda.
async function concluirPedido(pedido, agora = new Date()) {
  const usuarioId = pedido.usuarioId;
  const anonimo = dadosAnonimos(usuarioId);

  await banco.$transaction(async (tx) => {
    const jovem = await tx.jovem.findUnique({ where: { usuarioId }, include: { curriculo: true } });

    if (jovem) {
      // Escolaridades e experiências saem junto com o currículo (onDelete: Cascade).
      if (jovem.curriculo) await tx.curriculo.delete({ where: { id: jovem.curriculo.id } });
      await tx.perfil.deleteMany({ where: { jovemId: jovem.id } });
      await tx.jovem.update({
        where: { id: jovem.id },
        data: {
          nome: anonimo.nome,
          dataNascimento: anonimo.dataNascimento,
          nomeResponsavel: null,
          consentimentoEm: null,
        },
      });
    }

    await tx.notificacao.deleteMany({ where: { destinatarioId: usuarioId } });

    await tx.usuario.update({
      where: { id: usuarioId },
      data: {
        email: anonimo.email,
        // Hash de um valor aleatório que ninguém conhece: a senha antiga deixa de valer.
        senhaHash: crypto.randomBytes(32).toString("hex"),
        excluidoEm: pedido.solicitadoEm,
      },
    });

    await tx.pedidoExclusao.update({ where: { id: pedido.id }, data: { concluidoEm: agora } });
  });
}

async function processarExclusoes(agora = new Date()) {
  const pendentes = await banco.pedidoExclusao.findMany({ where: { concluidoEm: null } });

  for (const pedido of pendentes) {
    await concluirPedido(pedido, agora);
  }

  return pendentes.length;
}

const UMA_HORA = 60 * 60 * 1000;

// Roda quando o servidor sobe e de hora em hora, igual ao encerramento das
// vagas vencidas. Na prática o pedido é concluído na hora (a rota já chama),
// e a rotina pega o que tiver ficado para trás, bem dentro dos 15 dias.
function agendarExclusoes() {
  const rodar = () =>
    processarExclusoes()
      .then((quantos) => {
        if (quantos > 0) console.log(`${quantos} pedido(s) de exclusão de conta concluído(s).`);
      })
      .catch((erro) => console.error("Falha ao processar exclusões de conta:", erro.message));

  rodar();
  setInterval(rodar, UMA_HORA).unref();
}

module.exports = { concluirPedido, processarExclusoes, agendarExclusoes };
