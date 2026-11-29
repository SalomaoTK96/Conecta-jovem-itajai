-- AlterTable
ALTER TABLE "Usuario" ADD COLUMN     "excluidoEm" TIMESTAMP(3);

-- CreateTable
CREATE TABLE "PedidoExclusao" (
    "id" SERIAL NOT NULL,
    "usuarioId" INTEGER NOT NULL,
    "solicitadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "prazo" TIMESTAMP(3) NOT NULL,
    "concluidoEm" TIMESTAMP(3),

    CONSTRAINT "PedidoExclusao_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "PedidoExclusao_usuarioId_key" ON "PedidoExclusao"("usuarioId");

-- AddForeignKey
ALTER TABLE "PedidoExclusao" ADD CONSTRAINT "PedidoExclusao_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "Usuario"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
