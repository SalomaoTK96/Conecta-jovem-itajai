# Plano de Testes - M3 · Conecta Jovem Itajaí

Universidade do Vale do Itajaí (UNIVALI) · Escola Politécnica · Ciência da Computação
Engenharia de Software II · Profa. Cláudia Neli de Souza Zambon, Dra.
Equipe: Leandro Gabardo, Salomão Patrick França Alves Panas e Thiago Martins
Novembro de 2026

Modelo seguido: IEEE 829, hoje substituída pela série ISO/IEC/IEEE 29119. O processo segue as quatro fases vistas em aula: planejar, projetar, executar e avaliar.

## 1. Objetivo

Encontrar defeitos no Conecta Jovem Itajaí antes da entrega, verificando se cada requisito funcional (RF), requisito não funcional (RNF) e regra de negócio (RN) do backlog está implementado como foi especificado. Todo caso de teste aponta para o requisito que verifica e traz o resultado esperado antes da execução.

## 2. Escopo

### 2.1 O que será testado

| Módulo | Itens do backlog | Requisitos e regras |
|---|---|---|
| Cadastro e acesso | US01, US02, US03, TS01 | RF01, RF02, RF03, RN03, RN09, RN11, RNF03 |
| Perfil e currículo do jovem | US04, US05 | RF04, RF05, RN02, RNF08 |
| Validação de empresas | US06, US07 | RF10, RF11, RN01, RN10 |
| Vagas da empresa | US08 | RF12, RN01, RN06 |
| Mural de vagas | US09, TS05 | RF06, RN01, RN06, RNF02 |
| Candidatura e acompanhamento | US10, US11, US12, US13 | RF07, RF08, RF09, RF13, RN02, RN04, RN05, RN07, RN08 |
| Segurança | TS01, TS02 e OWASP Top 10 | RNF03, RNF04, RNF08 |
| Acessibilidade e usabilidade | TS04 | RNF01, RNF06 |
| Privacidade (LGPD) | TS07 | RNF08 |
| Disponibilidade e publicação | TS08 (rota de saúde e HTTPS forçado) | RNF05, RNF04 |

### 2.2 O que não será testado, e por quê

| Fora do escopo | Motivo |
|---|---|
| Notificação por e-mail ou push | Fora do escopo do produto: as notificações são só dentro do sistema (US13) |
| Hospedagem em produção e certificado HTTPS real | O sistema ainda não foi publicado. O redirecionamento para HTTPS é testado por teste unitário (TS02) |
| Navegadores diferentes do Chromium | Os testes E2E rodam no Chromium do Playwright. Firefox e Safari ficam para depois da publicação |
| Recuperação de senha | Não faz parte do backlog atual |
| Carga acima de 1.600 usuarios simultâneos | O teste foi até o ponto de degradação, que aparece antes disso (seção 6) |
| Publicação real e monitoramento externo (TS08) e backup | A configuração está pronta, mas ir ao ar depende da conta do grupo no Render e no UptimeRobot. A rota de saúde e o HTTPS forçado são testados (CT29) |

## 3. Estratégia

A estratégia segue a **pirâmide de testes**: muitos testes de unidade, rápidos e baratos, na base; uma quantidade intermediária de testes de integração; poucos testes de ponta a ponta no topo. A cada mudança, a bateria automatizada roda de novo no GitHub (teste de regressão).

| Nível / tipo | Objetivo | Técnica | Quantidade |
|---|---|---|---|
| Unidade (componente) | Cada regra de negócio isolada, sem banco | Caixa-branca (decisões verdadeiro/falso, cobertura de linhas e ramos) e caixa-preta (partição de equivalência e valor-limite) | 122 testes, cobertura de 99,4% das linhas das regras |
| Integração | API ↔ banco de dados de verdade: o que a rota grava e devolve | Caixa-preta pela API, conferindo o banco depois | 44 testes (funcionais, segurança, LGPD e saúde da API) |
| Sistema / E2E | Fluxos completos no navegador, como o usuario faz | Caixa-preta, com vídeo de cada execução | 4 fluxos |
| Desempenho e carga | Tempo de resposta em uso normal e com 50 a 1.600 usuarios | Medição de média, p95, p99, vazão e taxa de erro | 8 rotas + 6 níveis de carga (50 a 1.600 usuarios) |
| Segurança | OWASP Top 10: injeção, XSS, autenticação, controle de acesso, configuração | Testes automatizados de ataque, `npm audit` e OWASP ZAP | 18 testes de segurança + 10 de LGPD + `npm audit` + 2 varreduras |
| Usabilidade | Se usuarios reais conseguem fazer as tarefas principais sozinhos | Teste com 3 usuarios, tarefas observadas e questionário SUS | 5 tarefas × 3 usuarios |
| Usabilidade automática | Acessibilidade, estabilidade da tela e boas práticas das telas públicas | Lighthouse, antes e depois das correções | 6 telas |
| Regressão | Nada que funcionava deixa de funcionar | GitHub Actions roda os testes de unidade e de integração em todo pull request e em todo merge na `main` | a cada PR e merge |

Técnicas de caixa-preta aplicadas, com exemplos:

- **Partição de equivalência:** idade do jovem em três classes (abaixo de 14, de 14 a 24, acima de 24) - RN09.
- **Valor-limite:** prazo da vaga hoje × ontem; arquivo de exatamente 5 MB × 5 MB + 1 byte; motivo de rejeição com 9 × 10 caracteres; 4 × 5 senhas erradas.
- **Tabela de decisão:** a candidatura (US10) combina "vaga existe", "vaga aberta", "já se candidatou" e "perfil completo" para decidir a resposta (404, 409, 422 ou 201).

## 4. Ferramentas

| Ferramenta | Uso |
|---|---|
| `node:test` + `node:assert` (nativos do Node) | Testes de unidade e de integração, e medição de cobertura |
| Supertest 7.3 | Chamar a API de verdade nos testes de integração |
| Playwright 1.63 (Chromium) | Testes E2E com vídeo, print e rastro de cada passo |
| Script próprio em Node (`test/carga/*.js`) | Desempenho e carga: média, p95, p99, vazão e erros |
| `npm audit` | Falhas conhecidas nas bibliotecas |
| OWASP ZAP 2.16.1 | Varredura de segurança (spider + ataque ativo) |
| Lighthouse 13.6 | Acessibilidade, desempenho da tela (CLS, LCP), boas práticas e SEO |
| GitHub Actions | Integração contínua e regressão a cada pull request |
| Trello | Acompanhamento das tarefas de teste |

## 5. Ambiente

| Item | Ambiente de testes automatizados | Ambiente de desenvolvimento da equipe |
|---|---|---|
| Sistema operacional | Linux Ubuntu 24.04.5 (2 vCPU, 7 GB de RAM) | Windows 11 |
| Node.js | 22.23 | 24 |
| Banco | PostgreSQL 16.15, banco separado `conecta_jovem_teste` | PostgreSQL local |
| Navegador | Chromium do Playwright 1.63 | Chrome |
| Integração contínua | GitHub Actions, `ubuntu-latest`, Node 24, PostgreSQL 16 em contêiner | - |

O banco de testes é separado do banco de desenvolvimento, e os testes só rodam se o nome dele terminar em `_teste`, porque cada execução apaga os dados antes de começar. Todo dado de teste é fictício, com e-mails `@teste.com`.

## 6. Critérios

**Entrada** (para começar a testar um item): item do backlog em "Desenvolvido" no Trello, com os critérios de aceitação escritos no card.

**Sucesso de cada caso de teste:** resultado obtido igual ao resultado esperado escrito antes da execução.

**Conclusão** (para considerar o ciclo de testes encerrado):

- 100% dos casos de teste executados, exceto os de usabilidade, que dependem da agenda dos usuarios;
- cobertura de linhas das regras de negócio de pelo menos 60%;
- nenhum defeito grande ou muito sério aberto (classificação da aula: pequeno, grande, muito sério);
- p95 do mural de até 2 s com 100 usuarios (RNF02);
- `npm audit` sem falha alta ou crítica.

**Situação em 29/11/2026:** cobertura e p95 atendidos. Três critérios não foram atendidos por completo, e isso está registrado em vez de escondido: o CT25 (usabilidade com pessoas) não foi executado; o DEF-14 (grande) ficou aberto; e o `npm audit` voltou a acusar uma falha alta nova (DEF-15). Os motivos e as correções propostas estão no relatório de defeitos e no relatório final.

## 7. Cronograma e responsabilidades

| Período | Atividade | Responsável |
|---|---|---|
| 16/11 | Plano, testes de unidade, integração, E2E, carga e segurança | Salomão |
| 17/11 a 26/11 | Revisão dos casos de teste e dos pull requests | Leandro e Thiago |
| 17/11 a 26/11 | Teste de usabilidade, 1 usuario por integrante (não executado) | Leandro, Salomão e Thiago |
| 27/11 a 28/11 | Reteste dos defeitos e relatório final | Equipe |
| 29/11 | Reexecução completa sobre a `main` final, com data e hora em todas as evidências; DEF-12 a DEF-17 | Salomão |
| 30/11 | Entrega no AVA e evidências no Drive | Equipe |
| 30/11 ou 07/12 | Apresentação | Equipe |

## 8. Procedimentos e relatórios

1. **Projetar:** cada caso de teste recebe um ID (CT01…), o requisito que verifica, os dados e o resultado esperado. Ficam em `docs/testes/m3-casos-de-teste.md`.
2. **Preparar os dados:** os scripts criam os dados sozinhos (`limparBanco`, `npm run massa:vagas`), sempre fictícios.
3. **Executar:**
   - `npm test` (unidade);
   - `npm run test:cobertura` (unidade com cobertura);
   - `npm run test:integracao`;
   - `npm run test:e2e`;
   - `node test/carga/mural.js` e `node test/carga/rotas.js`.
4. **Comparar e registrar:** o resultado obtido e a evidência (saída do terminal, vídeo, print ou relatório) vão para o caso de teste. As evidências ficam no Drive, numa pasta por tipo de teste, com o nome começando pelo ID do caso de teste.
5. **Defeitos:** cada defeito recebe um ID (DEF-01…), a gravidade, os passos para reproduzir, a causa, o commit da correção e o reteste. Ficam em `docs/testes/m3-relatorio-de-defeitos.md`.
