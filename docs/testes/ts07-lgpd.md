# TS07 (RNF08) · Regras de LGPD

Roteiro do que foi feito e de como conferir. Branch `ts07-lgpd`.

## O que o sistema faz

| Critério do card | Como ficou |
|---|---|
| Telefone, endereço e currículo só aparecem para a empresa depois da candidatura | Já valia desde o US11: a única rota que mostra esses dados para a empresa é `GET /empresas/candidaturas/:id`, que confere se a vaga da candidatura é dela. Sem candidatura, não existe caminho. |
| Nenhuma rota pública devolve dado pessoal | `GET /vagas` e `GET /vagas/:id` só devolvem dados da vaga e da empresa. Conferido por teste. |
| Pedido de exclusão pela tela de perfil | "Excluir minha conta" no fim de `perfil.html`, fechado por padrão, pede a senha e uma confirmação. |
| Exclusão concluída em até 15 dias | A rota já conclui na hora. Se falhar, a rotina de hora em hora (`agendarExclusoes`) conclui depois. Prazo gravado: pedido + 15 dias corridos. |
| Pedido registrado com data de solicitação e de conclusão | Tabela `PedidoExclusao` (`solicitadoEm`, `prazo`, `concluidoEm`). Continua no banco depois de concluído, como registro. |
| Depois da exclusão não entra e os dados somem | Login recusado com a mesma mensagem de senha errada. Token antigo também para de valer (`bloquearContaExcluida`). Perfil, currículo (escolaridades e experiências junto) e notificações são apagados; nome, e-mail, nascimento, responsável e senha são trocados por valores que não identificam ninguém. |

### Por que a candidatura não é apagada

A candidatura e o histórico de status pertencem também ao processo seletivo da empresa. Apagar a linha
faria a vaga "perder" um candidato sem explicação. Ela fica, mas o jovem ligado a ela passa a se chamar
"Conta excluída", sem contato, sem currículo e com e-mail `conta-excluida-<id>@excluida.invalid`
(o domínio `.invalid` nunca existe). O e-mail original fica livre para um cadastro novo.

### Fora do escopo

- Exclusão de conta de **empresa**: os dados são da empresa (CNPJ, razão social), não de uma pessoa, e
  há vagas e candidaturas de terceiros ligadas a ela. A rota responde 403 para empresa e admin.
- Os documentos que a empresa enviou na validação (US07) não entram aqui pelo mesmo motivo.

## Como conferir

Testes automatizados:

```bash
cd backend
npm test                 # inclui test/unit/exclusao-conta.test.js (9 testes)
npm run test:integracao  # inclui test/integracao/lgpd.test.js (10 testes)
```

| Teste do card | Teste automatizado |
|---|---|
| 1. Empresa sem candidatura tenta ver o currículo → recusado | `TS07-1` |
| 2. Empresa com candidatura → vê o currículo | `TS07-2` |
| 3. Jovem pede exclusão → registrado; login falha; dados somem | `TS07-3` (6 testes) e "a rotina conclui pedido que ficou pendente" |
| 4. Rotas públicas não expõem telefone nem endereço | `TS07-4` |

Pela tela:

1. Entrar como jovem e abrir **Meu perfil**.
2. Abrir **Excluir minha conta**, digitar a senha e confirmar.
3. A tela mostra "Conta excluída" e volta para o início.
4. Tentar entrar de novo com o mesmo e-mail e senha → "E-mail ou senha incorretos".

## Banco

Migração `prisma/migrations/20261121150000_pedido_de_exclusao`: coluna `Usuario.excluidoEm` e tabela
`PedidoExclusao`. Aplicar com `npx prisma migrate deploy`.
