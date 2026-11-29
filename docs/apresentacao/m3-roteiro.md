# Roteiro da apresentação - M3 · Conecta Jovem Itajaí

Apresentação de **15 minutos** (o documento da M3 pede 15 minutos de apresentação do sistema, mais 5 de perguntas): 12 slides, a demonstração ao vivo, os testes rodando ao vivo e um defeito encontrado e corrigido. Os slides estão no Claude (Apresentação M3), com as falas nas notas de cada slide.

## Tempo por parte

| Slide | Parte | Tempo |
|---|---|---|
| Capa | Equipe e objetivo | 0:20 |
| 1 | Plano de testes (pirâmide e escopo) | 1:00 |
| 2 | Casos de teste (29 casos: 27 passaram, 1 falhou, 1 não executado) | 1:00 |
| 3 | **Demonstração ao vivo** | 3:00 |
| 4 | **Testes rodando ao vivo** | 2:00 |
| 5 | Integração e E2E | 0:45 |
| 6 | Desempenho e carga (gráficos) | 1:15 |
| 7 | Segurança | 1:00 |
| 8 | **Defeito encontrado e corrigido (XSS)** | 1:30 |
| 9 | Relatório de defeitos (17, com o DEF-12 barrado pelo CI) | 1:00 |
| 10 | Usabilidade (Lighthouse; teste com pessoas não executado) | 0:45 |
| 11 | Regressão no GitHub | 0:45 |
| 12 | Lições aprendidas | 0:40 |
| | **Total** | **15:00** |

Para caber nos 15 minutos: na demonstração, não explique enquanto digita, só diga o que está mostrando; nos slides 5, 10 e 11, uma frase por slide basta.

Quem fala cada parte: a equipe divide. Sugestão: cada integrante apresenta 4 slides e um deles conduz a demonstração.

## Antes da aula (no computador que vai apresentar)

No terminal do VS Code, dentro de `backend/`:

```
git checkout main
git pull
npm install
npx playwright install chromium
npx prisma migrate deploy
npm run massa:vagas
npm run vagas:exemplo
npm run contas:demo
npm start
```

O `contas:demo` precisa do `DEMO_SENHA` no `.env`. Ele cria `jovem-demo@teste.com`, `empresa-demo@teste.com` e `admin-demo@teste.com`, todos com essa senha.

Deixe abertos:

1. Aba 1: `http://localhost:3000/vagas.html` (mural, sem login).
2. Aba 2: o vídeo `M3-video-plano-B-demonstracao.mp4` (plano B), já pausado no começo.
3. Aba 3: o print `DEF-12-ci-pr30-falhou-antes-da-correcao.png`, para a pergunta sobre regressão.
4. Um segundo terminal em `backend/`, limpo, para rodar os testes.

## Demonstração ao vivo (slide 3)

| # | Fazer | Mostrar |
|---|---|---|
| 1 | Mural: área Tecnologia, cidade Itajaí, Buscar | Filtros combinados (US09); aparece "Estágio em marketing digital", da Loja Demonstração |
| 2 | Abrir "Estágio em marketing digital" → "Entrar para se candidatar" → criar uma conta nova de jovem (e-mail `@teste.com`) | O login volta para a mesma vaga (US10) |
| 3 | Clicar em Candidatar-se | Barrado: "Complete seu perfil" com o link (RN02) |
| 4 | Completar perfil e currículo, voltar e se candidatar | "Candidatura enviada! Status: Em análise." |
| 5 | Sair, entrar como `empresa-demo@teste.com` → Minhas vagas → Ver candidatos | O jovem novo aparece; a empresa só vê quem se candidatou à vaga dela (LGPD, TS07) |
| 6 | Mudar o status para Aprovada | "O jovem foi notificado." (RN08) |
| 7 | Sair, entrar como o jovem | Sino com contador → notificação → histórico (US12, US13) |

**Se algo falhar:** não tente consertar na frente da turma. Diga "vou mostrar pelo vídeo" e dê play no plano B. Ele mostra o mesmo fluxo com legendas, em 2 minutos.

## Testes rodando ao vivo (slide 4)

No segundo terminal, dentro de `backend/`:

```
npm run test:cobertura
```
Mostrar no fim: `pass 122`, `fail 0` e a tabela com `all files` acima de 99% das linhas.

```
npm run test:integracao
```
Mostrar `pass 44`. Precisa do `DATABASE_URL_TESTE` no `.env`, com um banco que termine em `_teste`.

```
npx playwright test fluxo1 --headed
```
O navegador abre sozinho e faz o fluxo do jovem. Leva uns 10 segundos.

**Se sobrar tempo, mostrar um teste pegando um erro:** em `src/jovens/regras.js`, mude a idade mínima de 14 para 15, rode `npm test` e mostre o teste de valor-limite falhando ("14 anos → aceita"). Depois desfaça com `git checkout src/jovens/regras.js`.

## Defeito encontrado e corrigido (slide 8)

1. Mostrar o print de antes: a faixa vermelha com o token lido pelo código.
2. Explicar a causa (`innerHTML`) e a correção (`textContent`).
3. Ao vivo, se der tempo: como empresa, publicar uma vaga com o título `<img src=x onerror=alert(1)>` e clicar em Encerrar. O título aparece como texto e nenhum alerta abre.
4. Dizer que o teste E2E SEC07 repete esse ataque em todo pull request.

## Perguntas que a professora pode fazer

| Pergunta | Resposta curta |
|---|---|
| Por que cobertura de 99% e não 100%? | Faltam 4 linhas de `curriculo.js`: as mensagens de experiência sem empresa ou sem cargo, que não ganharam teste próprio. A meta era 60%, e 100% de cobertura não quer dizer sistema sem defeito: não existe testar 100% de uma aplicação. |
| Caixa-preta ou caixa-branca? | As duas. Unidade usa caixa-branca (cobertura de ramos) e caixa-preta (valor-limite, partição, tabela de decisão). Integração e E2E são caixa-preta. |
| Erro, defeito ou falha? | O erro foi do desenvolvedor (usar `innerHTML` com texto do usuario), o defeito ficou no código e a falha foi o token aparecendo na tela. |
| Como sabem que o defeito não volta? | O teste automatizado de cada defeito roda no GitHub em todo pull request; se falhar, o merge é bloqueado. |
| E o teste de usabilidade com 3 usuarios? | Não foi executado: não conseguimos reunir 3 pessoas de fora do projeto no prazo, e preferimos registrar isso a inventar resultado. Fizemos a parte automática com o Lighthouse (acessibilidade 100 nas 6 telas) e corrigimos o que ele achou, mas sabemos que ela não substitui ver uma pessoa usando. O roteiro está pronto e vale também para o TS06. |
| Ficou defeito aberto? | Dois. O DEF-14: nas telas com login, a página desce quando o cabeçalho é montado; medimos a causa, mas a correção mexe nas 15 telas e ficou para depois da entrega. E o DEF-15: o `npm audit` de 29/11 achou uma falha nova numa biblioteca que só a linha de comando do Prisma usa, então o risco é baixo. A correção proposta está no relatório. |
| Algum defeito foi pego pela regressão? | O DEF-12. A TS08 quebrou um teste antigo do HTTPS, e o GitHub reprovou o PR #30 antes do merge (mostrar o print da aba 3). |
| O teste de carga é confiável? | Os números são um piso: a API, o banco e o gerador de carga rodaram na mesma máquina, com 2 vCPU. Mesmo assim a meta foi batida com folga (p95 de 281 ms com 100 usuarios), e as duas execuções, em 16/11 e em 29/11, deram o mesmo desenho. |
