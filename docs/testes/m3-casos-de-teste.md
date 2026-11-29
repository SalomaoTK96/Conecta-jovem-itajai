# Casos de teste - M3 · Conecta Jovem Itajaí

Cada caso aponta o requisito que verifica e foi escrito com o resultado esperado antes da execução. A evidência fica no Drive da disciplina, numa pasta por tipo de teste, com o nome do arquivo começando pelo ID do caso.

Execuções: a primeira em 16/11/2026 e a reexecução completa em 29/11/2026, sobre a `main` com todas as entregas. Toda evidência de 29/11 traz a data e a hora da execução no próprio arquivo (cabeçalho dos logs, faixa nos prints e nos vídeos, campo `fetchTime` dos relatórios do Lighthouse). Ambiente: seção 5 do plano de testes.

## Resumo

| ID | Requisito | Tipo | Status |
|---|---|---|---|
| CT01 | RN09 · US01 | Unidade (caixa-preta: valor-limite) | Passou |
| CT02 | RN06 · US08 | Unidade (caixa-preta: valor-limite) | Passou |
| CT03 | RN02 · RN05 · RN06 · US10 | Unidade (caixa-preta: tabela de decisão) | Passou |
| CT04 | RNF03 · TS01 | Unidade (caixa-branca) | Passou |
| CT05 | Critério M3: cobertura ≥ 60% | Unidade (cobertura) | Passou |
| CT06 | RF01 · RN03 · RNF03 · US01 | Integração (API ↔ banco) | Passou |
| CT07 | RF03 · US03 | Integração (API ↔ banco) | Passou |
| CT08 | RF06 · RF12 · RN01 · RN06 · US08 · US09 | Integração (API ↔ banco) | Passou |
| CT09 | RF07 · RN08 · US10 | Integração (API ↔ banco) | Passou |
| CT10 | RN05 · RN02 · US10 | Integração (concorrência) | Passou |
| CT11 | RF13 · RF08 · RF09 · RN04 · RN07 · RN08 · US11 a US13 | Integração (API ↔ banco) | Passou |
| CT12 | US01 · US03 · US04 · US05 · US09 · US10 · US12 · RN02 | Sistema / E2E (Playwright) | Passou |
| CT13 | US11 · US12 · US13 · RN08 | Sistema / E2E (Playwright) | Passou |
| CT14 | US02 · US06 · US07 · US08 · US09 · RN01 | Sistema / E2E (Playwright) | Passou |
| CT15 | RNF02 | Desempenho (uso normal) | Passou |
| CT16 | RNF02 · TS05 | Carga | Passou |
| CT17 | OWASP A03 (injeção) | Segurança | Passou |
| CT18 | OWASP A07 · RF03 | Segurança | Passou |
| CT19 | OWASP A01 · RN10 | Segurança | Passou |
| CT20 | OWASP A05 | Segurança | Passou |
| CT21 | OWASP A07 (força bruta) | Segurança | Passou |
| CT22 | OWASP A03 (XSS) · DEF-01 | Segurança / E2E (regressão) | Passou |
| CT23 | OWASP A06 (componentes vulneráveis) | Segurança (dependências) | Falhou (DEF-15 aberto) |
| CT24 | OWASP Top 10 | Segurança (varredura) | Passou |
| CT25 | RNF01 · US09 · US10 · US12 | Usabilidade | Não executado |
| CT26 | Regressão (bônus) | Regressão (CI) | Passou |
| CT27 | RNF01 · RNF06 · RNF02 · TS04 | Usabilidade automática (Lighthouse) | Passou |
| CT28 | RNF08 · TS07 | Integração / Segurança (LGPD) | Passou |
| CT29 | RNF05 · RNF04 · TS08 | Integração (disponibilidade) | Passou |

**29 casos:** 27 passaram, 1 falhou (CT23: o `npm audit` de 29/11 achou uma falha nova numa biblioteca usada pelo Prisma, registrada como DEF-15) e 1 não foi executado (CT25, teste com usuarios; o motivo está no próprio caso).

## Casos

### CT01

| Campo | Valor |
|---|---|
| Requisito | RN09 · US01 |
| Tipo | Unidade (caixa-preta: valor-limite) |
| Pré-condições | Nenhuma (função pura) |
| Passos | Rodar npm test; teste "RN09: faixa de 14 a 24 anos" chama idadeDentroDaFaixa |
| Dados | Idades 13, 14, 24 e 25 |
| Resultado esperado | 13 e 25 recusadas; 14 e 24 aceitas |
| Resultado obtido | 13 e 25 recusadas; 14 e 24 aceitas |
| Status | Passou |
| Evidência | `01-unitarios/CT01-a-CT05-testes-unitarios-e-cobertura.txt` e `.png` |

### CT02

| Campo | Valor |
|---|---|
| Requisito | RN06 · US08 |
| Tipo | Unidade (caixa-preta: valor-limite) |
| Pré-condições | Data de referência fixa 16/11/2026 12h |
| Passos | Rodar npm test; conferirVaga com prazos diferentes |
| Dados | Prazo 16/11/2026 (hoje), 15/11/2026 (ontem), 31/12/2027 (>365 dias) |
| Resultado esperado | Hoje aceito; ontem recusado ("já passou"); >365 dias recusado |
| Resultado obtido | Hoje aceito; ontem e >365 dias recusados com a mensagem certa |
| Status | Passou |
| Evidência | `01-unitarios/CT01-a-CT05-testes-unitarios-e-cobertura.txt` e `.png` |

### CT03

| Campo | Valor |
|---|---|
| Requisito | RN02 · RN05 · RN06 · US10 |
| Tipo | Unidade (caixa-preta: tabela de decisão) |
| Pré-condições | Nenhuma (função pura) |
| Passos | Rodar npm test; conferirCandidatura com as combinações da tabela de decisão |
| Dados | Vaga nula; vaga encerrada; já candidatou; perfil incompleto; tudo certo |
| Resultado esperado | 404; 409; 409; 422 com irPara perfil.html; pode = true |
| Resultado obtido | 404; 409; 409; 422 com irPara perfil.html; pode = true |
| Status | Passou |
| Evidência | `01-unitarios/CT01-a-CT05-testes-unitarios-e-cobertura.txt` e `.png` |

### CT04

| Campo | Valor |
|---|---|
| Requisito | RNF03 · TS01 |
| Tipo | Unidade (caixa-branca) |
| Pré-condições | JWT_SECRET de teste |
| Passos | Rodar npm test; gerarHash e conferirSenha |
| Dados | Senha "senha1234" |
| Resultado esperado | Hash BCrypt custo 10, sem a senha dentro; senha certa confere, errada não; dois hashes da mesma senha diferentes |
| Resultado obtido | $2b$10$…, senha não aparece, comparação certa, hashes diferentes (sal) |
| Status | Passou |
| Evidência | `01-unitarios/CT01-a-CT05-testes-unitarios-e-cobertura.txt` e `.png` |

### CT05

| Campo | Valor |
|---|---|
| Requisito | Critério M3: cobertura ≥ 60% |
| Tipo | Unidade (cobertura) |
| Pré-condições | Código das regras em backend/src |
| Passos | Rodar npm run test:cobertura |
| Dados | 122 testes de unidade |
| Resultado esperado | Cobertura de linhas das regras ≥ 60% |
| Resultado obtido | 29/11: 122/122 passaram; 99,36% das linhas, 97,84% dos ramos, 98,95% das funções (16/11: 112/112, 99,34%) |
| Status | Passou |
| Evidência | `01-unitarios/CT01-a-CT05-testes-unitarios-e-cobertura.txt` e `.png`; `01-unitarios/CT05-lcov.info` |

### CT06

| Campo | Valor |
|---|---|
| Requisito | RF01 · RN03 · RNF03 · US01 |
| Tipo | Integração (API ↔ banco) |
| Pré-condições | Banco conecta_jovem_teste vazio |
| Passos | POST /jovens; ler o usuario no banco; repetir o cadastro com o mesmo e-mail |
| Dados | Ana Teste, Ana@Teste.com, senha1234, 10/05/2007 |
| Resultado esperado | 201; e-mail gravado em minúsculas; senhaHash em BCrypt; hash fora da resposta; 2º cadastro 409 e 1 conta só |
| Resultado obtido | 201; ana@teste.com; $2b$10$…; resposta sem senhaHash; 409 e count = 1 |
| Status | Passou |
| Evidência | `02-integracao/CT06-a-CT11-CT17-a-CT21-CT28-CT29-testes-de-integracao.txt` e `.png` |

### CT07

| Campo | Valor |
|---|---|
| Requisito | RF03 · US03 |
| Tipo | Integração (API ↔ banco) |
| Pré-condições | Conta da CT06 |
| Passos | POST /sessao com senha errada e com a certa; GET /sessao/eu com o token |
| Dados | ana@teste.com / errada123 e senha1234 |
| Resultado esperado | Senha errada 401; certa 200 com token; /sessao/eu devolve perfil JOVEM |
| Resultado obtido | 401; 200; perfil JOVEM e e-mail certo |
| Status | Passou |
| Evidência | `02-integracao/CT06-a-CT11-CT17-a-CT21-CT28-CT29-testes-de-integracao.txt` e `.png` |

### CT08

| Campo | Valor |
|---|---|
| Requisito | RF06 · RF12 · RN01 · RN06 · US08 · US09 |
| Tipo | Integração (API ↔ banco) |
| Pré-condições | Empresa validada e empresa pendente |
| Passos | Empresa pendente tenta publicar; validada publica; encerra; empresa perde a validação; 45 vagas na paginação |
| Dados | Vaga "Estágio em suporte de TI", área Tecnologia |
| Resultado esperado | Pendente 403 e 0 vagas no banco; vaga ABERTA aparece no mural; encerrada some e detalhe 404; empresa não validada some; página 3 com 5 vagas |
| Resultado obtido | Tudo conforme o esperado |
| Status | Passou |
| Evidência | `02-integracao/CT06-a-CT11-CT17-a-CT21-CT28-CT29-testes-de-integracao.txt` e `.png` |

### CT09

| Campo | Valor |
|---|---|
| Requisito | RF07 · RN08 · US10 |
| Tipo | Integração (API ↔ banco) |
| Pré-condições | Jovem com perfil completo, vaga aberta |
| Passos | POST /candidaturas; ler candidatura, histórico e notificação no banco |
| Dados | vagaId da vaga aberta |
| Resultado esperado | 201; status EM_ANALISE; 1 linha de histórico (de vazio para Em análise); 1 notificação "foi enviada" |
| Resultado obtido | 201; EM_ANALISE; histórico com statusAnterior nulo; 1 notificação |
| Status | Passou |
| Evidência | `02-integracao/CT06-a-CT11-CT17-a-CT21-CT28-CT29-testes-de-integracao.txt` e `.png` |

### CT10

| Campo | Valor |
|---|---|
| Requisito | RN05 · RN02 · US10 |
| Tipo | Integração (concorrência) |
| Pré-condições | Jovem completo, segunda vaga aberta; jovem Bruno sem perfil |
| Passos | Disparar 5 POST /candidaturas ao mesmo tempo; Bruno tenta se candidatar |
| Dados | Mesma vaga nos 5 pedidos |
| Resultado esperado | Um 201 e quatro 409; 1 candidatura no banco; Bruno 422 com irPara perfil.html e nada gravado |
| Resultado obtido | [201, 409, 409, 409, 409]; count = 1; Bruno 422 |
| Status | Passou |
| Evidência | `02-integracao/CT06-a-CT11-CT17-a-CT21-CT28-CT29-testes-de-integracao.txt` e `.png` |

### CT11

| Campo | Valor |
|---|---|
| Requisito | RF13 · RF08 · RF09 · RN04 · RN07 · RN08 · US11 a US13 |
| Tipo | Integração (API ↔ banco) |
| Pré-condições | Candidatura da CT09; outra empresa cadastrada |
| Passos | Empresa dona muda para APROVADA; tenta status inválido; outra empresa lista, abre e muda; jovem marca notificação como lida |
| Dados | status APROVADA e CONTRATADO |
| Resultado esperado | Histórico EM_ANALISE→APROVADA; jovem vê o status e 3 não lidas; inválido 400 sem mudar; outra empresa 404 nas 3 rotas e log; notificação lida só pelo dono |
| Resultado obtido | Tudo conforme o esperado; log "[acesso negado] usuario 2 (empresa)…" |
| Status | Passou |
| Evidência | `02-integracao/CT06-a-CT11-CT17-a-CT21-CT28-CT29-testes-de-integracao.txt` e `.png` |

### CT12

| Campo | Valor |
|---|---|
| Requisito | US01 · US03 · US04 · US05 · US09 · US10 · US12 · RN02 |
| Tipo | Sistema / E2E (Playwright) |
| Pré-condições | Banco de teste preparado; empresa validada |
| Passos | Empresa publica vaga; jovem se cadastra, busca no mural, tenta se candidatar (barrado), completa perfil e currículo, se candidata e abre Minhas candidaturas |
| Dados | Ana Teste, ana@teste.com; filtro Tecnologia + "computadores" |
| Resultado esperado | "1 vaga encontrada."; aviso de perfil incompleto; "Candidatura enviada! Status: Em análise."; card "Em análise" |
| Resultado obtido | Todas as telas como o esperado |
| Status | Passou |
| Evidência | `03-e2e/CT12-E2E01-jovem-ate-a-candidatura.mp4`, `CT12-E2E01-tela-final.png` e `CT12-a-CT14-e-CT22-testes-e2e.txt` |

### CT13

| Campo | Valor |
|---|---|
| Requisito | US11 · US12 · US13 · RN08 |
| Tipo | Sistema / E2E (Playwright) |
| Pré-condições | Candidatura da CT12 |
| Passos | Empresa abre candidatos, vê o currículo, aprova e filtra; jovem entra, vê o sino, abre a notificação |
| Dados | Status Aprovada |
| Resultado esperado | Aviso "O jovem foi notificado."; sino com 2; histórico "Em análise → Aprovada"; sino cai para 1 |
| Resultado obtido | Conforme o esperado |
| Status | Passou |
| Evidência | `03-e2e/CT13-E2E02-empresa-aprova-jovem-notificado.mp4`, `CT13-E2E02-tela-final.png` e `CT12-a-CT14-e-CT22-testes-e2e.txt` |

### CT14

| Campo | Valor |
|---|---|
| Requisito | US02 · US06 · US07 · US08 · US09 · RN01 |
| Tipo | Sistema / E2E (Playwright) |
| Pré-condições | Admin cadastrado |
| Passos | Empresa nova se cadastra, vê que não pode publicar, envia 2 PDFs; admin aprova; empresa publica; vaga aparece no mural |
| Dados | Padaria Nova Ltda, CNPJ 11.444.777/0001-61 |
| Resultado esperado | Aviso de empresa não validada; "Documentos enviados"; "Decisão registrada"; "Vaga publicada."; vaga no mural |
| Resultado obtido | Conforme o esperado |
| Status | Passou |
| Evidência | `03-e2e/CT14-E2E03-empresa-validada-pelo-admin.mp4`, `CT14-E2E03-tela-final.png` e `CT12-a-CT14-e-CT22-testes-e2e.txt` |

### CT15

| Campo | Valor |
|---|---|
| Requisito | RNF02 |
| Tipo | Desempenho (uso normal) |
| Pré-condições | API no ar com cerca de 1.050 vagas (massa do TS05 + vagas de exemplo) |
| Passos | node test/carga/rotas.js: 100 pedidos em sequência em cada uma das 8 rotas principais |
| Dados | Conta jovem-demo@teste.com (npm run contas:demo) |
| Resultado esperado | p95 de cada rota bem abaixo de 2 s, sem erros |
| Resultado obtido | 29/11: p95 de 1,6 ms (/saude) a 77 ms (login, por causa do bcrypt); mural 9,1 ms; busca 13,9 ms; 0 erros em 800 pedidos |
| Status | Passou |
| Evidência | `04-desempenho-e-carga/CT15-tempo-das-rotas-uso-normal.txt`, `.png` e `.json` |

### CT16

| Campo | Valor |
|---|---|
| Requisito | RNF02 · TS05 |
| Tipo | Carga |
| Pré-condições | npm run massa:vagas (1.000 vagas) |
| Passos | node test/carga/mural.js com 50, 100, 200, 400, 800 e 1.600 usuarios, 20 s cada (em 16/11: 30 s cada, incluindo 1.200) |
| Dados | Pedidos sorteados entre 9 caminhos do mural |
| Resultado esperado | Com 100 usuarios, p95 ≤ 2 s e sem erros; achar o ponto de degradação |
| Resultado obtido | 29/11: 50 usuarios p95 192 ms; 100 usuarios p95 281 ms e 471 pedidos/s; 200 usuarios p95 529 ms; 0 erros em todos os níveis. A vazão para de crescer em ~450 a 470 pedidos/s a partir de 100 usuarios (ponto de degradação): daí em diante o tempo cresce junto com a fila. p95 de 1,98 s com 800 usuarios e 4,0 s com 1.600. Resultado igual ao de 16/11 |
| Status | Passou |
| Evidência | `04-desempenho-e-carga/CT16-graficos-carga-50-a-1600-usuarios.png`, `CT16-carga-mural-50-a-1600-usuarios.txt`, `.png` e `.json` |

### CT17

| Campo | Valor |
|---|---|
| Requisito | OWASP A03 (injeção) |
| Tipo | Segurança |
| Pré-condições | Mural com vagas |
| Passos | Mandar SQL na busca, no login e no id do endereço |
| Dados | q=' OR '1'='1; q='; DROP TABLE "Vaga"; --; q=%; e-mail ' OR 1=1 --; /vagas/1%20OR%201=1 |
| Resultado esperado | Tratado como texto: 0 vagas, tabela intacta, login 401, id inválido 404 |
| Resultado obtido | Depois das correções DEF-04 e DEF-05, tudo conforme o esperado (antes: q=% trazia todas e o id "1 OR 1=1" abria a vaga 1) |
| Status | Passou |
| Evidência | `05-seguranca/CT17-a-CT21-CT28-testes-de-seguranca.txt` e `.png` |

### CT18

| Campo | Valor |
|---|---|
| Requisito | OWASP A07 · RF03 |
| Tipo | Segurança |
| Pré-condições | Conta de jovem |
| Passos | Usar token com outro segredo, token vencido, comparar resposta de e-mail inexistente × senha errada |
| Dados | Tokens forjados |
| Resultado esperado | 401 para os tokens; mesma resposta para e-mail inexistente e senha errada; hash nunca na resposta |
| Resultado obtido | Conforme o esperado |
| Status | Passou |
| Evidência | `05-seguranca/CT17-a-CT21-CT28-testes-de-seguranca.txt` e `.png` |

### CT19

| Campo | Valor |
|---|---|
| Requisito | OWASP A01 · RN10 |
| Tipo | Segurança |
| Pré-condições | Contas de jovem e empresa |
| Passos | Cadastro com "perfil": "ADMIN"; jovem nas rotas de admin/empresa; empresa nas de jovem; 6 rotas sem login |
| Dados | Corpo com perfil ADMIN |
| Resultado esperado | Conta nasce JOVEM; 403 nas rotas de outro perfil; 401 sem login |
| Resultado obtido | Conforme o esperado |
| Status | Passou |
| Evidência | `05-seguranca/CT17-a-CT21-CT28-testes-de-seguranca.txt` e `.png` |

### CT20

| Campo | Valor |
|---|---|
| Requisito | OWASP A05 |
| Tipo | Segurança |
| Pré-condições | API no ar |
| Passos | Ler os cabeçalhos da resposta; pedir com Origin de outro site |
| Dados | Origin: https://site-malicioso.com |
| Resultado esperado | CSP, nosniff, X-Frame-Options DENY, sem X-Powered-By; CORS sem liberar outro site |
| Resultado obtido | Depois das correções DEF-02 e DEF-08, conforme o esperado (antes: sem cabeçalhos, X-Powered-By: Express e CORS *) |
| Status | Passou |
| Evidência | `05-seguranca/CT17-a-CT21-CT28-testes-de-seguranca.txt` e `.png` |

### CT21

| Campo | Valor |
|---|---|
| Requisito | OWASP A07 (força bruta) |
| Tipo | Segurança |
| Pré-condições | Conta de jovem |
| Passos | Errar a senha 5 vezes seguidas e tentar de novo, inclusive com a senha certa |
| Dados | 5 × senha errada |
| Resultado esperado | Bloqueio temporário (429) e liberação depois de 15 minutos |
| Resultado obtido | Depois da correção DEF-03: 429 na 6ª tentativa; teste de unidade confirma a liberação em 15 min (antes: tentativas ilimitadas) |
| Status | Passou |
| Evidência | `05-seguranca/CT17-a-CT21-CT28-testes-de-seguranca.txt` e `.png` |

### CT22

| Campo | Valor |
|---|---|
| Requisito | OWASP A03 (XSS) · DEF-01 |
| Tipo | Segurança / E2E (regressão) |
| Pré-condições | Empresa validada |
| Passos | Publicar vaga com título <img src=x onerror=…> e encerrar a vaga |
| Dados | Título com HTML e JavaScript |
| Resultado esperado | O título aparece como texto e nenhum script roda |
| Resultado obtido | Antes: o script rodou e leu o token da sessão. Depois da correção DEF-01: aparece como texto, nenhuma tag <img> criada e nenhum alerta aberto |
| Status | Passou |
| Evidência | `03-e2e/CT22-SEC07-xss-titulo-da-vaga.mp4` e `CT22-SEC07-xss-tela-final.png` (29/11); `05-seguranca/CT22-SEC07-xss-antes-da-correcao-reproducao-29-11.png` e `.mp4` (o ataque repetido em 29/11 na versão de antes da correção) |

### CT23

| Campo | Valor |
|---|---|
| Requisito | OWASP A06 (componentes vulneráveis) |
| Tipo | Segurança (dependências) |
| Pré-condições | backend com npm install |
| Passos | Rodar npm audit antes e depois das atualizações |
| Dados | package-lock.json |
| Resultado esperado | Nenhuma falha alta ou crítica |
| Resultado obtido | 16/11: antes, 5 altas e 1 moderada; depois das correções DEF-06 e DEF-07, 0. 29/11: 3 altas novas, todas da mesma falha (ReDoS na biblioteca `effect`, publicada depois de 16/11), que chega pelo `prisma` (linha de comando). Registrada como DEF-15 |
| Status | Falhou (DEF-15 aberto) |
| Evidência | `05-seguranca/CT23-npm-audit.txt` e `.png` (29/11); `CT23-npm-audit-antes-da-correcao-16-11-2026.json` e `CT23-npm-audit-depois-da-correcao-16-11-2026.json` |

### CT24

| Campo | Valor |
|---|---|
| Requisito | OWASP Top 10 |
| Tipo | Segurança (varredura) |
| Pré-condições | API no ar |
| Passos | OWASP ZAP 2.16.1: spider + ataque ativo, antes e depois das correções |
| Dados | http://localhost:3000 |
| Resultado esperado | Nenhum alerta alto; médios corrigidos ou justificados |
| Resultado obtido | 1ª: 0 alto, 1 médio (CORS). 2ª: 0 alto, 1 médio (anti-CSRF, falso positivo: a sessão não usa cookie) |
| Status | Passou |
| Evidência | `05-seguranca/CT24-zap-1-primeira-varredura-16-11-2026.html` e `CT24-zap-2-depois-das-correcoes-16-11-2026.html` (a data e a hora estão no próprio relatório do ZAP) |

### CT25

| Campo | Valor |
|---|---|
| Requisito | RNF01 · US09 · US10 · US12 |
| Tipo | Usabilidade |
| Pré-condições | 3 usuarios que não conhecem o sistema; roteiro em docs/testes/m3-usabilidade.md |
| Passos | Cada usuario faz 5 tarefas sem ajuda; observador anota tempo, erros e pedidos de ajuda; no fim responde o SUS |
| Dados | Tarefas T1 a T5 do roteiro |
| Resultado esperado | Pelo menos 4 das 5 tarefas concluídas sem ajuda por usuario; SUS médio ≥ 68 |
| Resultado obtido | Não executado. A equipe não conseguiu reunir 3 usuarios de fora do projeto dentro do prazo da M3. A parte automática da usabilidade e da acessibilidade foi feita no CT27 (Lighthouse), mas ela não substitui a observação de pessoas: fica como pendência declarada |
| Status | Não executado |
| Evidência | Roteiro pronto em `docs/testes/m3-usabilidade.md` |

### CT26

| Campo | Valor |
|---|---|
| Requisito | Regressão (bônus) |
| Tipo | Regressão (CI) |
| Pré-condições | Pull request aberto para a main, ou merge na main |
| Passos | GitHub Actions roda os testes de unidade com cobertura e os de integração com PostgreSQL |
| Dados | .github/workflows/ci.yml |
| Resultado esperado | Os dois jobs verdes; se um teste falha, o merge fica bloqueado |
| Resultado obtido | Os dois jobs rodam em todo PR e em todo merge na main; no merge do PR #33 (29/11, 17:04) ficaram verdes. A regressão pegou um defeito de verdade: no PR #30 (TS08), o job "Backend" falhou porque a mudança na rota de saúde quebrou um teste antigo do HTTPS (DEF-12); depois da correção, o mesmo PR passou. Depois da correção do DEF-13, a suíte foi reexecutada (122/122 de unidade e 4/4 E2E), e o E2E de novo depois do DEF-18 (4/4) |
| Status | Passou |
| Evidência | `07-regressao/CT26-ci-main-pr33-jobs-verdes.png`, `DEF-12-ci-pr30-falhou-antes-da-correcao.png` (com `-detalhe-do-erro.png` e `-log-dos-testes-1.png` e `-2.png`), `DEF-12-ci-pr30-passou-depois-da-correcao.png`, `CT26-regressao-depois-do-DEF-13-unitarios.txt`, `-DEF-13-e2e.txt` e `-DEF-18-e2e.txt` (com `.png`); da 1ª execução (PR #17, de 16/11), `CT26-ci-pr17-passos-verdes.png` e `CT26-ci-pr17-passos-do-job.png`, fotografados em 29/11 |

### CT27

| Campo | Valor |
|---|---|
| Requisito | RNF01 · RNF06 · RNF02 · TS04 |
| Tipo | Usabilidade automática (Lighthouse) |
| Pré-condições | API no ar com as vagas da massa e as de exemplo |
| Passos | Lighthouse 13.6.0 nas 6 telas públicas, antes e depois das correções (16/11 no perfil desktop; 29/11 na emulação de celular, que é o padrão da ferramenta) |
| Dados | Página inicial, mural, detalhe da vaga, login, cadastro de jovem e de empresa |
| Resultado esperado | Acessibilidade ≥ 90 e CLS ≤ 0,1 em todas as telas |
| Resultado obtido | 16/11: acessibilidade 100 em todas; o mural tinha CLS 0,766 e desempenho 76 (DEF-10), corrigido para 0,098 e 98; erro 404 do favicon (DEF-11), corrigido. 29/11: o detalhe da vaga mediu CLS 0,332 e desempenho 83 (DEF-13); depois da correção, CLS 0,053 e desempenho 98. Resultado final: acessibilidade 100, boas práticas 100 e desempenho de 98 a 99 nas 6 telas. A medição extra nas telas com login achou o DEF-14 (aberto) |
| Status | Passou |
| Evidência | `06-usabilidade-e-acessibilidade/CT27-resumo-lighthouse-29-11.png`, `CT27-lighthouse-29-11/` e `DEF-13-antes-da-correcao/` (29/11); `CT27-lighthouse-16-11-antes/` e `CT27-lighthouse-16-11-depois/` (relatórios HTML) |

### CT28

| Campo | Valor |
|---|---|
| Requisito | RNF08 · TS07 |
| Tipo | Integração / Segurança (LGPD) |
| Pré-condições | Empresa A com vaga e candidatura de um jovem; empresa B sem candidatura dele |
| Passos | Empresa B tenta abrir a candidatura; empresa A abre; varrer o mural e o detalhe da vaga atrás de dados pessoais; jovem pede a exclusão (sem senha, senha errada, senha certa); tentar entrar de novo |
| Dados | Telefone (47) 99999-1111, endereço "Rua A, 10", e-mail carla@teste.com |
| Resultado esperado | B recebe 404 sem dado pessoal; A vê o currículo; rotas públicas sem telefone, endereço ou e-mail; pedido registrado com prazo de 15 dias e concluído; login e token antigo recusados; perfil, currículo e notificações apagados; candidatura mantida como "Conta excluída" |
| Resultado obtido | Conforme o esperado (10 testes de integração e 9 de unidade) |
| Status | Passou |
| Evidência | `02-integracao/CT06-a-CT11-CT17-a-CT21-CT28-CT29-testes-de-integracao.txt` e `05-seguranca/CT17-a-CT21-CT28-testes-de-seguranca.txt` (testes "TS07") |

### CT29

| Campo | Valor |
|---|---|
| Requisito | RNF05 · RNF04 · TS08 |
| Tipo | Integração (disponibilidade) |
| Pré-condições | API no ar com o banco |
| Passos | Chamar `GET /saude/banco`; ligar `FORCAR_HTTPS` e chamar `/saude`, `/saude/banco` e `/vagas` em HTTP |
| Dados | FORCAR_HTTPS=true |
| Resultado esperado | `/saude/banco` responde 200 com `"banco":"ok"`; com HTTPS forçado, as rotas de saúde respondem em HTTP (para o verificador da hospedagem) e `/vagas` redireciona com 301 |
| Resultado obtido | Conforme o esperado |
| Status | Passou |
| Evidência | `02-integracao/CT06-a-CT11-CT17-a-CT21-CT28-CT29-testes-de-integracao.txt` (testes "TS08") |
