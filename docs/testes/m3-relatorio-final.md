# Relatório final de testes - M3 · Conecta Jovem Itajaí

Universidade do Vale do Itajaí (UNIVALI) · Engenharia de Software II · Profa. Cláudia Neli de Souza Zambon, Dra.
Equipe: Leandro Gabardo, Salomão Patrick França Alves Panas e Thiago Martins · Novembro de 2026

## 1. Resumo

O ciclo de testes da M3 seguiu o plano de testes (`m3-plano-de-testes.md`) e cobriu as treze histórias de usuario e as tarefas técnicas entregues até a Sprint 3.

| Tipo | O que foi feito | Resultado |
|---|---|---|
| Unidade | 112 testes das regras de negócio (`node:test`) | 112/112 passaram; cobertura de 99,34% das linhas, 97,77% dos ramos e 98,90% das funções (meta: 60%) |
| Integração | 32 testes API ↔ PostgreSQL com Supertest (16 funcionais e 16 de segurança) | 32/32 passaram |
| E2E | 4 fluxos no Playwright, com vídeo | 4/4 passaram |
| Desempenho | 8 rotas principais, 100 pedidos cada | p95 entre 1,5 ms e 60 ms, sem erros |
| Carga | Mural com 1.023 vagas, de 50 a 1.600 usuarios | 100 usuarios: p95 de 228 ms (meta do RNF02: 2 s); 0 erros em todos os cenários |
| Segurança | OWASP Top 10: testes automatizados, `npm audit` e 2 varreduras do OWASP ZAP | 9 defeitos encontrados e corrigidos; `npm audit` zerado; ZAP sem alerta alto |
| Usabilidade (automática) | Lighthouse nas 6 telas públicas, antes e depois | Acessibilidade 100 em todas; 2 defeitos achados e corrigidos (DEF-10, DEF-11) |
| Usabilidade (com pessoas) | 3 usuarios, 5 tarefas e questionário SUS | *a preencher pela equipe (seção 4)* |
| Regressão | GitHub Actions roda unidade + integração em todo pull request | PR #17 verde com os testes de unidade e a cobertura; o job de integração roda quando o PR #24 apontar para a main |

**Casos de teste:** 27 no total (`m3-casos-de-teste.md`). 25 passaram (o CT26 em parte) e 1 depende da equipe (CT25, usabilidade com pessoas).

## 2. Principais achados

### 2.1 Defeitos

| Gravidade | Quantidade | Defeitos |
|---|---|---|
| Muito sério | 1 | DEF-01: XSS armazenado no título da vaga, que permitia roubar o token da sessão |
| Grande | 6 | DEF-02 (cabeçalhos), DEF-03 (força bruta no login), DEF-06 e DEF-07 (bibliotecas vulneráveis), DEF-08 (CORS aberto), DEF-10 (mural pulando na tela) |
| Pequeno | 4 | DEF-04 (curingas na busca), DEF-05 (id com texto), DEF-09 (formulário sem POST), DEF-11 (ícone faltando) |

Todos foram corrigidos e retestados (`m3-relatorio-de-defeitos.md`). DEF-01 a DEF-09 ganharam um teste automatizado de regressão; DEF-10 e DEF-11 são conferidos rodando o Lighthouse de novo.

**O defeito mais importante foi o DEF-01.** A tela montava os avisos com `innerHTML`. Uma empresa podia cadastrar uma vaga com código no título, e esse código rodava no navegador e lia o token de login. Ele foi achado lendo o código que monta os avisos e confirmado com o teste E2E, que mostrou o token sendo lido (print `SEC-XSS-antes.png`). Depois da correção, o mesmo teste mostra o título como texto.

### 2.2 Desempenho e carga

- Com 100 usuarios simultâneos, o mural responde com p95 de 228 ms, quase 9 vezes abaixo da meta do RNF02.
- A vazão para de crescer em cerca de 520 pedidos por segundo, já a partir de 50 usuarios. Daí em diante, o tempo de resposta cresce junto com a fila.
- O p95 passa de 2 s entre 800 e 1.200 usuarios: esse é o ponto de degradação. Mesmo com 1.600 usuarios, nenhum pedido deu erro.
- O gargalo foi a CPU da máquina de teste (2 vCPU, dividida entre API, banco e gerador de carga), não o banco: as consultas levam menos de 1 ms e usam o índice (área, cidade, status).

### 2.3 O que estava bom antes dos testes

- Nenhuma injeção de SQL funcionou: o Prisma separa os valores do comando SQL.
- Token forjado, vencido ou assinado com outro segredo foi sempre recusado.
- As travas de perfil (RN10) e de dono do recurso (RN04, RN07) seguraram todos os acessos indevidos, e as tentativas ficaram registradas no log.
- Cinco candidaturas simultâneas para a mesma vaga gravaram só uma (RN05): a chave única do banco segura mesmo quando a API recebe os pedidos ao mesmo tempo.

## 3. Lições aprendidas

1. **Teste automatizado acha o que o roteiro manual não pega.** Os roteiros das sprints passaram, mas o XSS, a força bruta e o CORS aberto só apareceram quando testamos como atacante.
2. **Ferramenta de varredura não substitui teste escrito, e o contrário também vale.** O ZAP apontou o CORS e o formulário sem POST, que os nossos testes não cobriam. Já o XSS armazenado o ZAP não achou: ele dependia de logar como empresa e encerrar uma vaga.
3. **Todo texto que vem do usuario precisa ser tratado como texto.** A correção do DEF-01 foi pequena (`textContent` em vez de `innerHTML`), mas o estrago possível era grande.
4. **Banco separado para teste é obrigatório.** Os testes apagam os dados a cada execução. A trava que exige o nome terminando em `_teste` evita apagar o banco de desenvolvimento por engano.
5. **Medir antes de otimizar.** O teste de carga mostrou que o banco não era o problema. Sem a medição, a tentação seria mexer nas consultas, que já levam menos de 1 ms.
6. **Teste de carga não mostra tudo sobre desempenho.** O mural respondia em 6 ms, mas o Lighthouse mostrou a tela pulando quando as vagas chegavam (DEF-10). Tempo de resposta e experiência de quem usa são medidas diferentes.
7. **Rodar os testes no GitHub em todo pull request** transforma cada teste em teste de regressão de graça: um defeito corrigido não volta sem alguém perceber.

## 4. Usabilidade (a preencher pela equipe)

Roteiro, ficha e questionário em `m3-usabilidade.md`.

| Participante | Concluiu T1→T4 sozinho? | Tempo T1→T4 | SUS |
|---|---|---|---|
| U1 | | | |
| U2 | | | |
| U3 | | | |

Principais problemas e melhorias propostas: *preencher*.

## 5. Limitações e próximos passos

- O token vale até vencer (8 h) mesmo depois de "Sair". Próximo passo: lista de tokens revogados ou sessão no servidor.
- A trava de força bruta fica na memória: reiniciar a API zera a contagem.
- Os testes E2E rodam só no Chromium. Firefox e Safari ficam para depois da publicação (TS08).
- A carga foi medida com a API e o gerador na mesma máquina, então os números são um piso.
- Itens que ficaram para a Sprint 4: TS06 (usabilidade com 5 jovens), TS07 (LGPD) e TS08 (publicação e monitoramento).

## 6. Onde estão as evidências

Drive da disciplina, uma pasta por tipo de teste, com cada arquivo começando pelo ID do caso de teste:

| Pasta | Conteúdo |
|---|---|
| `01-unitarios` | Saída do `npm run test:cobertura` e relatório `lcov` (CT01 a CT05) |
| `02-integracao` | Saída do `npm run test:integracao` (CT06 a CT11) |
| `03-e2e` | Vídeos dos fluxos e saída do `npm run test:e2e` (CT12 a CT14, CT22) |
| `04-desempenho-e-carga` | Tempos das rotas, resultados e gráficos da carga (CT15, CT16) |
| `05-seguranca` | Saída dos testes de segurança, prints do XSS, `npm audit` e relatórios do ZAP (CT17 a CT24) |
| `06-usabilidade` | Relatórios do Lighthouse antes e depois (CT27); gravações, fichas e SUS (CT25) |
| `07-regressao-ci` | Prints do GitHub Actions no PR #17 (CT26) |
