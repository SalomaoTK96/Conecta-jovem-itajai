# Teste de usabilidade - M3 · Conecta Jovem Itajaí

Roteiro para a equipe aplicar com **3 usuarios reais** (1 por integrante). O caso de teste é o CT25, e o requisito é o RNF01 (usabilidade).

> **Situação em 29/11/2026: não executado.** A equipe não conseguiu reunir 3 usuarios de fora do projeto dentro do prazo da M3, e não registramos resultados que não aconteceram. A parte automática (Lighthouse, CT27) foi feita, mas não substitui a observação de pessoas. O roteiro abaixo continua valendo, inclusive para a TS06 (5 jovens).

## Quem participa

- Pessoas de 18 a 24 anos que nunca usaram o sistema, como amigos, colegas de outra turma ou parentes. Com 18 anos ou mais não é preciso termo assinado por responsável.
- Ninguém da equipe e ninguém que já tenha visto o sistema.
- Os participantes são anônimos no relatório: U1, U2 e U3, só com idade e se já usaram site de vagas.

## Preparação (antes de cada sessão)

1. Banco com vagas: `npm run massa:vagas` (1.000 vagas fictícias).
2. API no ar (`npm start`) e o navegador aberto em `http://localhost:3000`.
3. Gravador de tela ligado (Xbox Game Bar no Windows: **Win + Alt + R**). Avise o participante que só a tela é gravada.
4. Ficha de observação impressa ou aberta (abaixo) e cronômetro do celular.

## O que o observador fala (ler igual para os 3)

> "Estamos testando o site, não você. Não existe resposta errada. Vou te pedir algumas tarefas; tenta fazer sozinho e vai falando em voz alta o que está pensando. Eu não vou poder ajudar durante as tarefas. Se travar de verdade, pode desistir da tarefa."

## Tarefas

| ID | Tarefa (ler para o participante) | Concluída quando | Tempo máximo |
|---|---|---|---|
| T1 | "Crie uma conta de jovem para você. Use um e-mail inventado terminado em @teste.com." | Aparece "Conta criada." | 3 min |
| T2 | "Entre na sua conta e deixe seu perfil e seu currículo prontos para se candidatar." | Perfil salvo e currículo salvo com objetivo e 1 escolaridade | 4 min |
| T3 | "Encontre uma vaga de **Tecnologia** em **Itajaí**." | Abre o detalhe de uma vaga de Tecnologia em Itajaí | 2 min |
| T4 | "Candidate-se a essa vaga." | Aparece "Candidatura enviada!" | 1 min |
| T5 | "Descubra em que situação está a sua candidatura." | Abre Minhas candidaturas e fala o status ("Em análise") | 1 min |

Meta do RNF01: o fluxo T1 → T4 em até **10 minutos**, concluído sem ajuda por pelo menos 80% dos participantes. Para a M3, com 3 pessoas, a meta é **pelo menos 2 de 3** concluírem tudo.

## Ficha de observação (uma por participante)

| Campo | U_ |
|---|---|
| Data / observador | |
| Idade / já usou site de vagas? | |

| Tarefa | Tempo (mm:ss) | Concluiu sozinho? (sim / com ajuda / desistiu) | Erros e travadas (onde clicou errado, o que procurou e não achou) | Frase marcante que a pessoa falou |
|---|---|---|---|---|
| T1 | | | | |
| T2 | | | | |
| T3 | | | | |
| T4 | | | | |
| T5 | | | | |

## Questionário SUS (no fim, sem o observador olhando)

Marque de 1 (discordo totalmente) a 5 (concordo totalmente):

1. Eu usaria este sistema com frequência.
2. Achei o sistema mais complicado do que precisava.
3. Achei o sistema fácil de usar.
4. Eu precisaria de ajuda de alguém para conseguir usar o sistema.
5. As funções do sistema estão bem integradas.
6. Achei o sistema inconsistente demais.
7. Imagino que a maioria das pessoas aprenderia a usar o sistema rapidamente.
8. Achei o sistema confuso de usar.
9. Me senti confiante usando o sistema.
10. Precisei aprender muitas coisas antes de conseguir usar o sistema.

**Como calcular a nota (0 a 100):** nas perguntas ímpares, faça nota − 1. Nas pares, faça 5 − nota. Some os 10 resultados e multiplique por 2,5. Acima de 68 é considerado bom.

Perguntas abertas: "O que foi mais difícil?" e "O que você mudaria?"

## Resultado (preencher depois das 3 sessões)

| Participante | T1 | T2 | T3 | T4 | T5 | Tempo T1→T4 | SUS |
|---|---|---|---|---|---|---|---|
| U1 | | | | | | | |
| U2 | | | | | | | |
| U3 | | | | | | | |
| **Média / taxa** | | | | | | | |

### Problemas encontrados

| ID | Problema | Quantos participantes tiveram | Gravidade (pequeno, grande, muito sério) | Melhoria proposta |
|---|---|---|---|---|
| USA-01 | | | | |

## Evidências para o Drive (pasta `06-usabilidade-e-acessibilidade`)

- `CT25-U1-gravacao.mp4`, `CT25-U2-gravacao.mp4`, `CT25-U3-gravacao.mp4`
- `CT25-U1-ficha.pdf` (ou foto da ficha), um arquivo para cada participante
- `CT25-SUS-respostas.pdf` (ou print do formulário)
