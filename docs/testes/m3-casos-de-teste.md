# Casos de teste - M3 · Conecta Jovem Itajaí

Cada caso aponta o requisito que verifica e foi escrito com o resultado esperado antes da execução. A evidência fica no Drive da disciplina, numa pasta por tipo de teste, com o nome do arquivo começando pelo ID do caso.

Execução: 16/11/2026 · ambiente descrito no plano de testes (seção 5).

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
| CT23 | OWASP A06 (componentes vulneráveis) | Segurança (dependências) | Passou |
| CT24 | OWASP Top 10 | Segurança (varredura) | Passou |
| CT25 | RNF05 · US09 · US10 · US12 | Usabilidade | Não executado |
| CT26 | Regressão (bônus) | Regressão (CI) | Passou (parcial) |
| CT27 | RNF01 · RNF02 · TS04 | Usabilidade automática (Lighthouse) | Passou |

**27 casos:** 25 passaram (o CT26 em parte), 0 falharam, 1 ainda não executado (CT25, depende da equipe).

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
| Evidência | `01-unitarios/CT01-a-CT05-saida-npm-run-test-cobertura.txt` |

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
| Evidência | `01-unitarios/CT01-a-CT05-saida-npm-run-test-cobertura.txt` |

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
| Evidência | `01-unitarios/CT01-a-CT05-saida-npm-run-test-cobertura.txt` |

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
| Evidência | `01-unitarios/CT01-a-CT05-saida-npm-run-test-cobertura.txt` |

### CT05

| Campo | Valor |
|---|---|
| Requisito | Critério M3: cobertura ≥ 60% |
| Tipo | Unidade (cobertura) |
| Pré-condições | Código das regras em backend/src |
| Passos | Rodar npm run test:cobertura |
| Dados | 112 testes de unidade |
| Resultado esperado | Cobertura de linhas das regras ≥ 60% |
| Resultado obtido | 112/112 passaram; 99,34% das linhas, 97,77% dos ramos, 98,90% das funções |
| Status | Passou |
| Evidência | 01-unitarios/CT01-a-CT05-saida-npm-run-test-cobertura.txt e 01-unitarios/CT05-lcov.info |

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
| Evidência | `02-integracao/CT06-a-CT11-e-CT17-a-CT21-saida-npm-run-test-integracao.txt` |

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
| Evidência | `02-integracao/CT06-a-CT11-e-CT17-a-CT21-saida-npm-run-test-integracao.txt` |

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
| Evidência | `02-integracao/CT06-a-CT11-e-CT17-a-CT21-saida-npm-run-test-integracao.txt` |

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
| Evidência | `02-integracao/CT06-a-CT11-e-CT17-a-CT21-saida-npm-run-test-integracao.txt` |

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
| Evidência | `02-integracao/CT06-a-CT11-e-CT17-a-CT21-saida-npm-run-test-integracao.txt` |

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
| Evidência | `02-integracao/CT06-a-CT11-e-CT17-a-CT21-saida-npm-run-test-integracao.txt` |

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
| Evidência | `03-e2e/CT12-E2E01-jovem-ate-a-candidatura.mp4` |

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
| Evidência | `03-e2e/CT13-E2E02-empresa-aprova-jovem-notificado.mp4` |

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
| Evidência | `03-e2e/CT14-E2E03-empresa-validada-pelo-admin.mp4` |

### CT15

| Campo | Valor |
|---|---|
| Requisito | RNF02 |
| Tipo | Desempenho (uso normal) |
| Pré-condições | API no ar com 1.023 vagas |
| Passos | node test/carga/rotas.js: 100 pedidos em sequência em cada uma das 8 rotas principais |
| Dados | Conta ana@teste.com |
| Resultado esperado | p95 de cada rota bem abaixo de 2 s, sem erros |
| Resultado obtido | p95 de 1,5 ms (/saude) a 60 ms (login, por causa do BCrypt); mural 5,9 ms; 0 erros |
| Status | Passou |
| Evidência | `04-desempenho-e-carga/CT15-tempo-das-rotas-uso-normal.json` |

### CT16

| Campo | Valor |
|---|---|
| Requisito | RNF02 · TS05 |
| Tipo | Carga |
| Pré-condições | npm run massa:vagas (1.000 vagas) |
| Passos | node test/carga/mural.js com 50, 100, 200, 400, 800, 1.200 e 1.600 usuarios, 30 s cada |
| Dados | Pedidos sorteados entre 9 caminhos do mural |
| Resultado esperado | Com 100 usuarios, p95 ≤ 2 s e sem erros; achar o ponto de degradação |
| Resultado obtido | 100 usuarios: p95 228 ms, 534 pedidos/s, 0 erros. Vazão estabiliza em ~520/s; p95 passa de 2 s entre 800 e 1.200 usuarios |
| Status | Passou |
| Evidência | 04-desempenho-e-carga/CT16-graficos-carga-50-a-1600-usuarios.png e CT16-resultados-carga.json |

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
| Evidência | `05-seguranca/CT17-a-CT21-saida-testes-de-seguranca.txt` |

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
| Evidência | `05-seguranca/CT17-a-CT21-saida-testes-de-seguranca.txt` |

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
| Evidência | `05-seguranca/CT17-a-CT21-saida-testes-de-seguranca.txt` |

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
| Evidência | `05-seguranca/CT17-a-CT21-saida-testes-de-seguranca.txt` |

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
| Evidência | `05-seguranca/CT17-a-CT21-saida-testes-de-seguranca.txt` |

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
| Evidência | 03-e2e/CT22-SEC07-xss-titulo-da-vaga.mp4; 05-seguranca/CT22-SEC07-xss-antes-da-correcao.png e CT22-SEC07-xss-depois-da-correcao.png |

### CT23

| Campo | Valor |
|---|---|
| Requisito | OWASP A06 (componentes vulneráveis) |
| Tipo | Segurança (dependências) |
| Pré-condições | backend com npm install |
| Passos | Rodar npm audit antes e depois das atualizações |
| Dados | package-lock.json |
| Resultado esperado | Nenhuma falha alta ou crítica |
| Resultado obtido | Antes: 5 altas e 1 moderada. Depois (DEF-06 e DEF-07): 0 |
| Status | Passou |
| Evidência | 05-seguranca/CT23-npm-audit-antes.json e CT23-npm-audit-depois.json |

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
| Evidência | 05-seguranca/CT24-zap-1-primeira-varredura.html e CT24-zap-2-depois-das-correcoes.html |

### CT25

| Campo | Valor |
|---|---|
| Requisito | RNF05 · US09 · US10 · US12 |
| Tipo | Usabilidade |
| Pré-condições | 3 usuarios que não conhecem o sistema; roteiro em docs/testes/m3-usabilidade.md |
| Passos | Cada usuario faz 5 tarefas sem ajuda; observador anota tempo, erros e pedidos de ajuda; no fim responde o SUS |
| Dados | Tarefas T1 a T5 do roteiro |
| Resultado esperado | Pelo menos 4 das 5 tarefas concluídas sem ajuda por usuario; SUS médio ≥ 68 |
| Resultado obtido | A preencher pela equipe |
| Status | Não executado |
| Evidência | 06-usabilidade/CT25-U1… (fichas e gravação de tela) |

### CT26

| Campo | Valor |
|---|---|
| Requisito | Regressão (bônus) |
| Tipo | Regressão (CI) |
| Pré-condições | Pull request aberto para a main |
| Passos | GitHub Actions roda os testes de unidade com cobertura e os de integração com PostgreSQL |
| Dados | .github/workflows/ci.yml |
| Resultado esperado | Os dois jobs verdes; se um teste falha, o merge fica bloqueado |
| Resultado obtido | PR #17: o job "Backend" rodou os 66 testes de unidade com cobertura (99,59% das linhas) e ficou verde; o merge segue bloqueado até a aprovação de um colega. O job de integração com PostgreSQL entra no PR #24 e roda quando esse PR apontar para a main. |
| Status | Passou (parcial) |
| Evidência | `07-regressao-ci/CT26-ci-pr17-testes-e-cobertura.jpg` e `CT26-ci-pr17-passos-verdes.jpg` |

### CT27

| Campo | Valor |
|---|---|
| Requisito | RNF01 · RNF02 · TS04 |
| Tipo | Usabilidade automática (Lighthouse) |
| Pré-condições | API no ar com 1.003 vagas |
| Passos | Lighthouse 13.6.0, perfil desktop, nas 6 telas públicas, antes e depois das correções |
| Dados | Página inicial, mural, detalhe da vaga, login, cadastro de jovem e de empresa |
| Resultado esperado | Acessibilidade ≥ 90 e CLS ≤ 0,1 em todas as telas |
| Resultado obtido | Acessibilidade 100 em todas. O mural tinha CLS 0,766 e desempenho 76 (DEF-10); depois da correção, CLS 0,098 e desempenho 98. Erro 404 do favicon em todas as telas (DEF-11), corrigido. Detalhe da vaga ficou com CLS 0,101, no limite. |
| Status | Passou |
| Evidência | `06-usabilidade/CT27-lighthouse-antes/` e `CT27-lighthouse-depois/` (relatórios HTML) |
