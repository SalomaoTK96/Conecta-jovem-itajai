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
| CT26 | Regressão (bônus) | Regressão (CI) | Não executado |

**26 casos:** 24 passaram, 0 falharam, 2 ainda não executados (dependem da equipe).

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

