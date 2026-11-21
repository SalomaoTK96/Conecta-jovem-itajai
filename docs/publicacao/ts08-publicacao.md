# TS08 (RNF05) · Publicação

Como colocar o Conecta Jovem no ar com HTTPS, banco e monitoramento. A configuração
está pronta no repositório (`render.yaml`); falta só criar as contas e clicar.

## Escolha da hospedagem

**Render**, plano grátis. Motivos:

- Lê um arquivo do repositório (`render.yaml`) e cria tudo: serviço Node, PostgreSQL e as variáveis.
- HTTPS com certificado automático, sem configurar nada.
- Faz deploy sozinho a cada push na `main`.
- Tem verificação de saúde embutida.

### Limites do plano grátis (para saber antes da apresentação)

| Limite | O que acontece | O que fazer |
|---|---|---|
| O serviço dorme depois de ~15 min sem acesso | O primeiro acesso depois disso demora perto de 1 minuto | Abrir o site uns 2 minutos antes de apresentar (ou deixar o monitoramento chamando a cada 5 min) |
| O PostgreSQL grátis vence 30 dias depois de criado | O banco é apagado | Criar perto da data da apresentação; para ficar no ar depois, trocar de plano |
| Disco não é permanente | Os documentos que as empresas enviam na validação (US06) somem a cada deploy | Para a demonstração, validar a empresa e não fazer deploy no meio. Para produção, disco permanente (pago) ou guardar os arquivos num serviço de armazenamento |

## Passo a passo (uma vez só)

1. Criar conta em https://render.com entrando com o GitHub do grupo.
2. Liberar para o Render o acesso ao repositório `Conecta-jovem-itajai`.
3. No painel: **New > Blueprint**, escolher o repositório, branch `main`.
4. O Render mostra o que vai criar (o serviço `conecta-jovem-itajai` e o banco `conecta-jovem-banco`)
   e pede `ADMIN_EMAIL` e `ADMIN_SENHA`. Usar um e-mail do grupo e uma senha forte, guardada só com o grupo.
5. **Apply**. O primeiro deploy leva alguns minutos. As migrações rodam sozinhas antes do servidor subir.
6. Quando ficar verde, abrir `https://conecta-jovem-itajai.onrender.com/saude` (o endereço exato aparece no painel).
7. Criar o administrador: no painel do serviço, aba **Shell**, rodar `npm run criar-admin`.
   (Se a aba Shell não existir no plano grátis, rodar o mesmo comando no seu PC com o `DATABASE_URL`
   externo do banco, que aparece na página do banco em **Connections**.)

## Variáveis de ambiente

Nenhum segredo fica no repositório. Todas ficam no painel do Render (**Environment**):

| Variável | De onde vem |
|---|---|
| `DATABASE_URL` | Ligada ao banco pelo próprio Render |
| `JWT_SECRET` | Gerada pelo Render (256 bits aleatórios) |
| `FORCAR_HTTPS` | `true`: HTTP é redirecionado para HTTPS e o cabeçalho HSTS vai em toda resposta |
| `ADMIN_EMAIL`, `ADMIN_SENHA` | Digitadas na criação do Blueprint |
| `NODE_VERSION` | `22`, a mesma do CI |
| `PORT` | O Render preenche sozinho; o `server.js` já lê |

## Monitoramento

Duas camadas:

1. **Render**: chama `GET /saude` de tempos em tempos. Se falhar, reinicia o serviço e mostra o
   alerta no painel (e manda e-mail para o dono da conta).
2. **UptimeRobot** (grátis, https://uptimerobot.com): monitor HTTP(s) em
   `https://<endereço>/saude/banco` a cada 5 minutos, com alerta por e-mail.
   Essa rota faz um `SELECT 1` no banco: responde 200 se está tudo bem e 503 se o banco caiu.
   De quebra, o acesso a cada 5 minutos impede o serviço de dormir.

Os logs do servidor (erros, acessos negados registrados pelo US11, exclusões de conta do TS07)
ficam na aba **Logs** do serviço.

## Como conferir depois de publicado

| Critério do card | Como conferir |
|---|---|
| Publicado e acessível | Abrir o endereço no navegador e no celular |
| HTTPS | Cadeado no navegador; `curl -I http://<endereço>/vagas` responde `301` para `https://` |
| HSTS | `curl -I https://<endereço>/vagas` mostra `Strict-Transport-Security` |
| Segredos fora do código | `git grep JWT_SECRET` só acha o `.env.example` vazio e a leitura no código |
| Monitoramento | Painel do UptimeRobot verde; desligar o serviço no Render (Suspend) e ver o alerta chegar |
| Saúde com banco | `curl https://<endereço>/saude/banco` → `{"status":"ok","banco":"ok",...}` |

Guardar os prints dessas conferências em `entrega-m3/m3-evidencias` (não no repositório).

## O que mudou no código para isto

- `render.yaml` na raiz.
- `GET /saude/banco`: rota de saúde que confere o banco.
- A rota de saúde não é redirecionada para HTTPS: o verificador do Render chama por dentro, em HTTP,
  e o redirecionamento faria ele achar que o serviço caiu. Ela não devolve dado nenhum.
- Testes em `test/integracao/seguranca.test.js` ("TS08: ...").
