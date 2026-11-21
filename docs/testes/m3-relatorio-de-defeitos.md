# Relatório de defeitos - M3 · Conecta Jovem Itajaí

Defeitos encontrados pelos testes da M3, com a gravidade na classificação vista em aula: **pequeno** (incomoda, mas não compromete o uso nem os dados), **grande** (compromete uma função ou a segurança, mas tem contorno ou depende de condição específica) e **muito sério** (expõe dados ou contas, ou impede o uso).

DEF-01 a DEF-09 foram corrigidos na branch `m3-testes-seguranca` e retestados no mesmo dia (16/11/2026). DEF-10 e DEF-11 foram corrigidos na branch `m3-lighthouse` em 21/11/2026. As correções de DEF-01 a DEF-09 ganharam um teste automatizado, então o defeito não volta sem que a verificação do GitHub acuse (teste de regressão). DEF-10 e DEF-11 são conferidos rodando o Lighthouse de novo.

## Resumo

| ID | Defeito | Gravidade | Achado por | Caso de teste | Situação |
|---|---|---|---|---|---|
| DEF-01 | XSS armazenado: título da vaga com HTML roda como código | Muito sério | Revisão do código + teste E2E | CT22 | Corrigido e retestado |
| DEF-02 | Respostas sem cabeçalhos de segurança e anunciando o Express | Grande | Teste de integração de segurança | CT20 | Corrigido e retestado |
| DEF-03 | Login aceita tentativas de senha sem limite (força bruta) | Grande | Teste de integração de segurança | CT21 | Corrigido e retestado |
| DEF-04 | Busca do mural trata `%` e `_` como curinga | Pequeno | Teste de injeção | CT17 | Corrigido e retestado |
| DEF-05 | Id do endereço como `1 OR 1=1` é lido como `1` | Pequeno | Teste de injeção | CT17 | Corrigido e retestado |
| DEF-06 | `body-parser` e `fast-uri` com falhas conhecidas | Grande | `npm audit` | CT23 | Corrigido e retestado |
| DEF-07 | Prisma 7.10.0 puxando bibliotecas com falhas conhecidas | Grande | `npm audit` | CT23 | Corrigido e retestado |
| DEF-08 | CORS liberado para qualquer site | Grande | OWASP ZAP | CT20, CT24 | Corrigido e retestado |
| DEF-09 | Formulários com senha sem `method="post"` | Pequeno | OWASP ZAP | CT24 | Corrigido e retestado |
| DEF-10 | Mural pula para o lado quando as vagas chegam (CLS 0,766) | Grande | Lighthouse | CT27 | Corrigido e retestado |
| DEF-11 | Erro 404 do `favicon.ico` no console de todas as telas | Pequeno | Lighthouse | CT27 | Corrigido e retestado |

**Total:** 11 defeitos (1 muito sério, 6 grandes, 4 pequenos). Nenhum continua aberto.

## Detalhes

### DEF-01 · XSS armazenado no título da vaga

| Campo | Valor |
|---|---|
| Gravidade | Muito sério |
| Caso de teste | CT22 · OWASP A03 |
| Como reproduzir | 1. Entrar como empresa validada. 2. Publicar uma vaga com o título `<img src=x onerror="document.body.dataset.xss=localStorage.getItem('conecta-jovem-token')">`. 3. Clicar em Encerrar. |
| Esperado | O título aparece como texto. |
| Obtido | O navegador montou a tag `<img>`, o `onerror` rodou e leu o token da sessão do `localStorage` (print `SEC-XSS-antes.png`). Com esse token, um atacante entraria na conta. |
| Causa | A função `mostrarAviso` do `frontend/script.js` montava o aviso com `innerHTML`, juntando o título da vaga dentro do HTML. |
| Correção | `mostrarAviso` passou a criar os elementos e escrever o texto com `textContent`, que nunca vira HTML. |
| Commit | `3f8cd12`; regressão no E2E `5554ae4` |
| Reteste | Mesmo título: aparece como texto, nenhuma tag criada, nenhum alerta (vídeo `CT22-SEC07-xss-titulo-da-vaga.mp4` e print `SEC-XSS-depois-aviso.png`). Passou. |

### DEF-02 · Sem cabeçalhos de segurança e anunciando o Express

| Campo | Valor |
|---|---|
| Gravidade | Grande |
| Caso de teste | CT20 · OWASP A05 |
| Como reproduzir | `curl -I http://localhost:3000/vagas` |
| Esperado | Cabeçalhos de proteção (CSP, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`) e nenhum cabeçalho dizendo a tecnologia do servidor. |
| Obtido | Nenhum cabeçalho de proteção e `X-Powered-By: Express`. |
| Causa | O Express não manda esses cabeçalhos sozinho, e ninguém tinha configurado. |
| Correção | Novo `backend/src/seguranca/cabecalhos.js`, aplicado em todas as respostas, e `app.disable("x-powered-by")`. |
| Commit | `0049b1c` |
| Reteste | Teste "não anuncia o Express e manda os cabeçalhos de proteção" passou. |

### DEF-03 · Login sem limite de tentativas

| Campo | Valor |
|---|---|
| Gravidade | Grande |
| Caso de teste | CT21 · OWASP A07 |
| Como reproduzir | Mandar `POST /sessao` com senha errada várias vezes seguidas para a mesma conta. |
| Esperado | Depois de algumas tentativas, bloquear por um tempo. |
| Obtido | Todas as tentativas eram aceitas e respondidas com 401, sem limite. Dava para testar senhas sem parar. |
| Causa | A rota de login não contava os erros. |
| Correção | Contador de erros por e-mail + IP (`backend/src/seguranca/tentativas.js`): na 5ª senha errada em 15 minutos, o login fica bloqueado por 15 minutos e responde 429 com `Retry-After`. |
| Commit | `b4827be`, `c16e0c2`; testes `b71d85e` |
| Reteste | 5 erros → 6ª tentativa 429, mesmo com a senha certa; outro e-mail continua entrando; teste de unidade confirma a liberação depois de 15 min. Passou. |

### DEF-04 · Curingas `%` e `_` na busca do mural

| Campo | Valor |
|---|---|
| Gravidade | Pequeno |
| Caso de teste | CT17 · OWASP A03 |
| Como reproduzir | `GET /vagas?q=%` |
| Esperado | Nenhuma vaga (ninguém escreve `%` no título). |
| Obtido | Todas as vagas. |
| Causa | A busca usa `contains` do Prisma, que vira `LIKE '%texto%'`. O `%` digitado virava curinga. Não é injeção de SQL (o Prisma separa o valor do comando), mas a busca não fazia o que o usuario pediu. |
| Correção | `backend/src/vagas/mural.js` escapa `%`, `_` e `\\` antes de montar a busca. |
| Commit | `0e02f65`; testes `06634be` |
| Reteste | `q=%` e `q=_` devolvem 0 vagas. Passou. |

### DEF-05 · Id do endereço com texto depois do número

| Campo | Valor |
|---|---|
| Gravidade | Pequeno |
| Caso de teste | CT17 · OWASP A03 |
| Como reproduzir | `GET /vagas/1%20OR%201=1` |
| Esperado | 404 (não é um id). |
| Obtido | 200 com a vaga 1. |
| Causa | As rotas da Sprint 3 liam o id com `parseInt`, que para no primeiro caractere que não é número. As rotas da US07 e US08 já usavam `Number`. |
| Correção | Troca para `Number(valor)` nas rotas do mural, das candidaturas e das notificações. |
| Commit | `8fd8ec9` |
| Reteste | `/vagas/1%20OR%201=1` responde 404. Passou. |

### DEF-06 · `body-parser` e `fast-uri` com falhas conhecidas

| Campo | Valor |
|---|---|
| Gravidade | Grande |
| Caso de teste | CT23 · OWASP A06 |
| Como reproduzir | `npm audit` em `backend/` |
| Esperado | Nenhuma falha alta ou crítica. |
| Obtido | `body-parser` 2.3.0 com falha alta (é ele que lê o corpo de toda requisição) e `fast-uri` com falha moderada. |
| Causa | Versões antigas travadas no `package-lock.json`. |
| Correção | `npm audit fix`, que atualiza só dentro das versões permitidas. |
| Commit | `97063f6` |
| Reteste | Coberto pelo reteste do DEF-07. |

### DEF-07 · Prisma 7.10.0 com dependências vulneráveis

| Campo | Valor |
|---|---|
| Gravidade | Grande |
| Caso de teste | CT23 · OWASP A06 |
| Como reproduzir | `npm audit` em `backend/` |
| Esperado | Nenhuma falha alta ou crítica. |
| Obtido | Falhas altas em `deepmerge-ts`, `@prisma/config` e `mysql2`, que vêm junto com o Prisma 7.10.0. |
| Causa | Versão do Prisma. |
| Correção | Prisma 7.10.0 → 7.10.1 (versão de correção do mesmo Prisma 7, sem troca de ferramenta). |
| Commit | `7c7abee` |
| Reteste | `npm audit`: 0 críticas, 0 altas, 0 moderadas (`npm-audit-depois.json`). Os 112 testes de unidade e os 32 de integração continuaram passando. Passou. |

### DEF-08 · CORS liberado para qualquer site

| Campo | Valor |
|---|---|
| Gravidade | Grande |
| Caso de teste | CT20, CT24 · OWASP A05 |
| Como reproduzir | `curl -H "Origin: https://site-malicioso.com" -I http://localhost:3000/vagas` |
| Esperado | Sem `Access-Control-Allow-Origin` para um site de fora. |
| Obtido | `Access-Control-Allow-Origin: *`. Apontado pelo OWASP ZAP como Cross-Domain Misconfiguration (médio). |
| Causa | `app.use(cors())` sem lista de origens. |
| Correção | CORS só libera os endereços da variável `CORS_ORIGENS` do `.env`. Sem a variável, só o próprio site. |
| Commit | `7e38b6d`; teste `5e076d0` |
| Reteste | Teste "CORS: outro site não recebe permissão" passou; a 2ª varredura do ZAP não acusou mais. Passou. |

### DEF-09 · Formulários com senha sem `method="post"`

| Campo | Valor |
|---|---|
| Gravidade | Pequeno |
| Caso de teste | CT24 · OWASP A04 |
| Como reproduzir | Abrir `login.html` com o JavaScript desligado e enviar o formulário. |
| Esperado | A senha nunca vai para o endereço. |
| Obtido | Sem JavaScript, o formulário iria por GET e a senha apareceria no endereço e no histórico. Apontado pelo ZAP como Sensitive Information in URL (informativo). |
| Causa | Os `<form>` de login e de cadastro não diziam o método, e o padrão do HTML é GET. |
| Correção | `method="post"` nos três formulários. |
| Commit | `98cd45b` |
| Reteste | 2ª varredura do ZAP não acusou mais. Passou. |

### DEF-10 · Mural pula para o lado quando as vagas chegam

| Campo | Valor |
|---|---|
| Gravidade | Grande |
| Caso de teste | CT27 · RNF02 |
| Como reproduzir | Abrir `vagas.html` com 1.000 vagas no banco e rodar o Lighthouse (perfil desktop). |
| Esperado | CLS (quanto a tela se mexe sozinha) de até 0,1. |
| Obtido | CLS 0,766 e nota de desempenho 76. Quem começa a ler ou vai clicar num filtro vê a tela andar. |
| Causa | A página nasce curta, sem barra de rolagem. Quando as 20 vagas chegam da API, a barra aparece, a largura útil diminui e todo o conteúdo centralizado anda para o lado de uma vez. |
| Correção | `scrollbar-gutter: stable` no `html`, que reserva o espaço da barra desde o início. As telas de lista também passaram a ficar presas no topo em vez de centralizadas. |
| Commit | `00e646c` |
| Reteste | CLS 0,098 e desempenho 98. Os 112 testes de unidade e os 4 E2E continuaram passando. Passou. |

### DEF-11 · Erro 404 do ícone em todas as telas

| Campo | Valor |
|---|---|
| Gravidade | Pequeno |
| Caso de teste | CT27 |
| Como reproduzir | Abrir qualquer tela com o console do navegador aberto. |
| Esperado | Console sem erros. |
| Obtido | `Failed to load resource: 404 (Not Found)` para `/favicon.ico`. O Lighthouse tirou nota de boas práticas (96). |
| Causa | O navegador sempre pede o ícone do site, e o projeto não tinha um. |
| Correção | `frontend/favicon.ico` com o "CJ" da marca. |
| Commit | `d05564c` |
| Reteste | Boas práticas 100 nas 6 telas. Passou. |

## Limitações que ficaram (não são defeitos desta entrega)

- O token continua valendo até vencer (8 h), mesmo depois de "Sair", porque o servidor não guarda sessões.
- A trava de força bruta fica na memória: reiniciar o servidor zera a contagem.
- O alerta "Absence of Anti-CSRF Tokens" do ZAP é falso positivo aqui: a sessão vai no cabeçalho `Authorization`, não em cookie.
