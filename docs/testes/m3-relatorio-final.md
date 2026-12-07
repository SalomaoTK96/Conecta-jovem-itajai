# Relatório final de testes - M3 · Conecta Jovem Itajaí

Universidade do Vale do Itajaí (UNIVALI) · Engenharia de Software II · Profa. Cláudia Neli de Souza Zambon, Dra.
Equipe: Leandro Gabardo, Salomão Patrick França Alves Panas e Thiago Martins · Novembro de 2026

## 1. Resumo

O ciclo de testes da M3 seguiu o plano de testes (`m3-plano-de-testes.md`) e cobriu as treze histórias de usuario e as tarefas técnicas TS01 a TS05, TS07 (LGPD) e TS08 (publicação). A primeira execução foi em 16/11/2026. Em 29/11/2026 tudo foi executado de novo sobre a `main` final, e toda evidência dessa data traz a data e a hora da execução no próprio arquivo.

| Tipo | O que foi feito | Resultado (29/11) |
|---|---|---|
| Unidade | 122 testes das regras de negócio (`node:test`) | 122/122 passaram; cobertura de 99,36% das linhas, 97,84% dos ramos e 98,95% das funções (meta: 60%) |
| Integração | 44 testes API ↔ PostgreSQL com Supertest (funcionais, segurança, LGPD e saúde da API) | 44/44 passaram |
| E2E | 4 fluxos no Playwright, com vídeo | 4/4 passaram |
| Desempenho | 8 rotas principais, 100 pedidos cada | p95 entre 1,6 ms e 77 ms, sem erros |
| Carga | Mural com cerca de 1.050 vagas, de 50 a 1.600 usuarios | 100 usuarios: p95 de 281 ms (meta do RNF02: 2 s); 0 erros em todos os níveis |
| Segurança | OWASP Top 10: testes automatizados, `npm audit` e 2 varreduras do OWASP ZAP | 9 defeitos achados e corrigidos em 16/11; ZAP sem alerta alto; o `npm audit` de 29/11 achou 1 falha nova (DEF-15, aberto) |
| Usabilidade (automática) | Lighthouse nas 6 telas públicas, antes e depois das correções | Acessibilidade e boas práticas 100 em todas; desempenho de 98 a 99; 3 defeitos achados e corrigidos (DEF-10, DEF-11, DEF-13) |
| Usabilidade (com pessoas) | 3 usuarios, 5 tarefas e questionário SUS | Não executado (seção 4) |
| Regressão | GitHub Actions roda unidade e integração em todo pull request e em todo merge na `main` | Verde na `main` (merge do PR #33); pegou o DEF-12 no PR #30 antes do merge |

**Casos de teste:** 29 no total (`m3-casos-de-teste.md`). 27 passaram, 1 falhou (CT23, por causa do DEF-15) e 1 não foi executado (CT25, usabilidade com pessoas).

**Defeitos:** 18 no total (`m3-relatorio-de-defeitos.md`). 16 corrigidos e retestados, 2 abertos (DEF-14 e DEF-15).

## 2. Principais achados

### 2.1 Defeitos

| Gravidade | Quantidade | Defeitos |
|---|---|---|
| Muito sério | 1 | DEF-01: XSS armazenado no título da vaga, que permitia roubar o token da sessão |
| Grande | 10 | DEF-02 (cabeçalhos), DEF-03 (força bruta no login), DEF-06 e DEF-07 (bibliotecas vulneráveis), DEF-08 (CORS aberto), DEF-10 e DEF-13 (telas pulando quando os dados chegam), DEF-14 (telas com login pulando, **aberto**), DEF-17 (cabeçalho saindo da tela no tablet), DEF-18 (texto do botão de candidatura invisível) |
| Pequeno | 7 | DEF-04 (curingas na busca), DEF-05 (id com texto), DEF-09 (formulário sem POST), DEF-11 (ícone faltando), DEF-12 (rota de saúde quebrando um teste antigo), DEF-15 (biblioteca do Prisma com falha conhecida, **aberto**), DEF-16 (selo ilegível no tema escuro) |

DEF-01 a DEF-09 e DEF-12 têm teste automatizado de regressão. Os de layout são conferidos medindo de novo, com o Lighthouse ou com a medição de larguras e de CLS descrita em cada defeito.

**O defeito mais importante foi o DEF-01.** A tela montava os avisos com `innerHTML`. Uma empresa podia cadastrar uma vaga com código no título, e esse código rodava no navegador e lia o token de login. Ele foi achado lendo o código que monta os avisos e confirmado com o teste E2E, que mostrou o token sendo lido. Depois da correção, o mesmo teste mostra o título como texto.

**O exemplo mais claro de regressão foi o DEF-12.** A TS08 mudou a função que força HTTPS e quebrou um teste antigo da TS02. No sistema rodando nada aparecia, mas a verificação do GitHub reprovou o PR #30 antes do merge. A correção levou alguns minutos e o mesmo PR passou.

**Os dois defeitos abertos:**
- **DEF-14:** nas telas com login, a página desce de uma vez logo depois de aparecer (CLS de 0,13 a 0,95). A causa foi medida: o navegador desenha o cabeçalho de visitante antes de o script baixar, e depois ele cresce com os botões do usuario. A correção proposta mexe no carregamento das 15 telas, por isso ficou para depois da entrega.
- **DEF-15:** a biblioteca `effect`, usada só pela linha de comando do Prisma, ganhou um aviso de segurança depois de 16/11. O risco é baixo, porque ela não fica no caminho das requisições. A correção proposta é forçar a versão corrigida, sem voltar a versão do Prisma.

### 2.2 Desempenho e carga

- Com 100 usuarios simultâneos, o mural responde com p95 de 281 ms, 7 vezes abaixo da meta do RNF02. Com 50 usuarios, 192 ms; com 200, 529 ms.
- A vazão para de crescer em cerca de 450 a 470 pedidos por segundo a partir de 100 usuarios: esse é o ponto de degradação. Daí em diante o tempo de resposta cresce junto com a fila.
- O p95 chega a 1,98 s com 800 usuarios e a 4,0 s com 1.600. Mesmo assim, nenhum pedido deu erro em nenhum nível.
- O gargalo é a CPU da máquina de teste (2 vCPU, dividida entre API, banco e gerador de carga), não o banco: as consultas levam menos de 1 ms e usam o índice (área, cidade, status).
- As duas execuções (16/11 e 29/11) deram o mesmo desenho. Em 29/11 a vazão ficou cerca de 10% menor, com a base um pouco maior (vagas de exemplo) e níveis de 20 s em vez de 30 s.

### 2.3 O que estava bom antes dos testes

- Nenhuma injeção de SQL funcionou: o Prisma separa os valores do comando SQL.
- Token forjado, vencido ou assinado com outro segredo foi sempre recusado.
- As travas de perfil (RN10) e de dono do recurso (RN04, RN07) seguraram todos os acessos indevidos, e as tentativas ficaram registradas no log.
- Cinco candidaturas simultâneas para a mesma vaga gravaram só uma (RN05): a chave única do banco segura mesmo quando a API recebe os pedidos ao mesmo tempo.
- Na LGPD (CT28), a empresa sem candidatura do jovem nunca vê os dados dele, e as rotas públicas não devolvem telefone, endereço nem e-mail.

## 3. Lições aprendidas

1. **Teste automatizado acha o que o roteiro manual não pega.** Os roteiros das sprints passaram, mas o XSS, a força bruta e o CORS aberto só apareceram quando testamos como atacante.
2. **Ferramenta de varredura não substitui teste escrito, e o contrário também vale.** O ZAP apontou o CORS e o formulário sem POST, que os nossos testes não cobriam. Já o XSS armazenado o ZAP não achou: ele dependia de logar como empresa e encerrar uma vaga.
3. **Todo texto que vem do usuario precisa ser tratado como texto.** A correção do DEF-01 foi pequena (`textContent` em vez de `innerHTML`), mas o estrago possível era grande.
4. **Banco separado para teste é obrigatório.** Os testes apagam os dados a cada execução. A trava que exige o nome terminando em `_teste` evita apagar o banco de desenvolvimento por engano.
5. **Medir antes de otimizar.** O teste de carga mostrou que o banco não era o problema. Sem a medição, a tentação seria mexer nas consultas, que já levam menos de 1 ms.
6. **Teste de carga não mostra tudo sobre desempenho.** O mural respondia em milissegundos, mas o Lighthouse mostrou a tela pulando quando os dados chegavam (DEF-10, DEF-13). Tempo de resposta e experiência de quem usa são medidas diferentes.
7. **Rodar os testes no GitHub em todo pull request** transforma cada teste em teste de regressão de graça. O DEF-12 é a prova: foi barrado antes de chegar à `main`.
8. **Uma correção pela metade esconde o problema.** O DEF-10 prendeu no topo só as telas de lista; o detalhe da vaga tinha a mesma causa e só apareceu quando a vaga de exemplo, com texto maior, foi medida (DEF-13). Quando corrigir, procurar a mesma causa no resto do sistema.
9. **Dependência segura hoje pode não estar amanhã.** O `npm audit` zerado em 16/11 achou uma falha nova em 29/11 (DEF-15). Rodar o `npm audit` no CI pegaria isso sozinho.
10. **Teste de usabilidade com pessoas precisa entrar no cronograma desde o começo.** Deixado para o fim, ele não coube no prazo (seção 4).

## 4. Usabilidade com pessoas (CT25): não executada

O roteiro, a ficha de observação e o questionário SUS estão prontos em `m3-usabilidade.md`: 3 usuarios de fora do projeto, 5 tarefas sem ajuda e o SUS no final.

**O teste não foi executado.** A equipe não conseguiu reunir 3 usuarios de fora do projeto dentro do prazo da M3, e não registramos resultados que não aconteceram.

**O que foi feito no lugar, e o que isso cobre:** o Lighthouse (CT27) avaliou as 6 telas públicas. Acessibilidade e boas práticas ficaram em 100 em todas, e três problemas de experiência foram achados e corrigidos (DEF-10, DEF-11 e DEF-13). Também foram corrigidos o contraste do selo no tema escuro (DEF-16), o cabeçalho saindo da tela no tablet (DEF-17) e o texto invisível do botão "Entrar para se candidatar" (DEF-18). Isso cobre a parte técnica (contraste, rótulos, foco, layout), mas não responde o que só uma pessoa usando responde: se ela entende o fluxo e se consegue terminar as tarefas sozinha.

**Próximo passo:** aplicar o roteiro com 3 usuarios assim que possível. O mesmo roteiro serve para a TS06 (5 jovens), da Sprint 4.

## 5. Limitações e próximos passos

- DEF-14 e DEF-15 abertos, com a correção proposta no relatório de defeitos.
- O token vale até vencer (8 h) mesmo depois de "Sair". A exceção é a conta excluída (TS07), cujo token é recusado na hora. Próximo passo: lista de tokens revogados ou sessão no servidor.
- A trava de força bruta fica na memória: reiniciar a API zera a contagem.
- Os testes E2E rodam só no Chromium.
- A carga foi medida com a API, o banco e o gerador na mesma máquina, então os números são um piso.
- A publicação (TS08) está configurada (`render.yaml`, rota `/saude/banco`), mas depende da conta do grupo no Render e no UptimeRobot para ir ao ar.
- A TS06 (usabilidade com 5 jovens) depende de pessoas, como o CT25.

## 6. Onde estão as evidências

Drive da disciplina, pasta **Conecta Jovem Itajaí**, uma subpasta por tipo de teste. Cada arquivo começa pelo ID do caso de teste ou do defeito. Os prints e logs trazem a data e a hora visíveis; os relatórios do ZAP e do Lighthouse de 16/11 (com `16-11` no nome) trazem a data dentro do próprio relatório. Os dois JSON do `npm audit` de 16/11 não têm data dentro: a data deles é a do commit em que entraram no repositório (`docs/testes/seguranca/`), e o `npm audit` de 29/11 tem log com data e hora.

| Pasta | Conteúdo |
|---|---|
| `00-sistema-funcionando` | Vídeo do sistema funcionando (plano B da apresentação) e prints do mural em 29/11 |
| `01-unitarios` | Saída do `npm run test:cobertura` (texto e print) e relatório `lcov` (CT01 a CT05) |
| `02-integracao` | Saída do `npm run test:integracao` (CT06 a CT11, CT17 a CT21, CT28, CT29) |
| `03-e2e` | Vídeos dos 4 fluxos, tela final de cada um e saída do Playwright (CT12 a CT14, CT22) |
| `04-desempenho-e-carga` | Tempos das rotas, resultados e gráficos da carga de 50 a 1.600 usuarios (CT15, CT16) |
| `05-seguranca` | Testes de segurança e LGPD, `npm audit` (29/11 e 16/11), prints do XSS e relatórios do ZAP (CT17 a CT24, CT28) |
| `06-usabilidade-e-acessibilidade` | Lighthouse de 29/11 (com o resumo em print), de 16/11 (antes e depois) e o relatório do DEF-13 antes da correção (CT27) |
| `07-regressao` | GitHub Actions na `main`, no PR #30 (DEF-12) e no PR #17, e as suítes reexecutadas depois das correções (CT26) |

## 7. Uso de inteligência artificial

A equipe usou o **Claude** (assistente de IA da Anthropic) ao longo do projeto e da M3. Registramos isso aqui para deixar claro o que foi feito com ajuda da ferramenta e o que ficou com a equipe.

**Onde o Claude foi usado:**

- **Código:** escrever e ajustar o back-end (rotas, regras de negócio, migrações do banco), as telas e o CSS, sempre a partir dos cards do Trello e dos critérios de aceitação definidos pela equipe.
- **Revisão de código:** ler o código atrás de defeitos e de falhas de segurança. O DEF-01 (XSS no título da vaga), por exemplo, foi achado lendo o código que monta os avisos.
- **Testes:** escrever os testes de unidade, de integração, E2E e de carga; rodar as suítes; gerar os logs com data e hora, os gráficos e os vídeos das evidências.
- **Documentos:** redigir o plano de testes, os casos de teste, o relatório de defeitos, este relatório e o roteiro da apresentação, a partir dos resultados reais das ferramentas.
- **Organização:** abrir pull requests, atualizar o Trello e montar as pastas de evidências.

**O que ficou com a equipe:**

- Definir o escopo, as prioridades e o que entra em cada sprint.
- Revisar e decidir o merge de cada pull request.
- Olhar o sistema rodando. Problemas como o selo ilegível no tema escuro (DEF-16) e o botão sem texto (DEF-18) foram apontados pela equipe.
- Tirar os prints de tela inteira com o relógio do Windows, que estão nas evidências.
- Decidir não registrar resultados de usabilidade sem ter feito o teste com pessoas (seção 4).

**Como controlamos o que a IA produziu:**

- Todo código passou pelos mesmos testes automatizados e pela verificação do GitHub que o resto do projeto.
- Os números deste relatório vêm da saída das ferramentas (Node, Playwright, Lighthouse, OWASP ZAP, `npm audit`), não de estimativas. As evidências no Drive permitem conferir cada um.
- A IA também erra, e os testes pegaram isso. O DEF-12 foi introduzido por uma mudança feita com ajuda do Claude e barrado pela verificação do GitHub antes de chegar à `main`. Os números de requisito trocados no plano de testes (usabilidade marcada como RNF05) também foram achados e corrigidos na revisão.

Os commits estão no nome do integrante que pediu e revisou cada mudança.

