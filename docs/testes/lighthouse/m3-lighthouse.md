# Lighthouse - M3 · Conecta Jovem Itajaí

Auditoria automática das telas públicas com o Lighthouse 13.6.0 (Chrome sem interface, perfil desktop 1350×940), em 21/11/2026, com 1.003 vagas no banco. Faz parte do caso de teste CT27 e completa o teste de usabilidade com 3 usuarios (CT25), que continua sendo feito pela equipe.

As telas que pedem login (perfil, currículo, candidaturas, notificações e telas da empresa e do admin) não entram aqui, porque o Lighthouse abre a página sem sessão. A acessibilidade delas foi conferida no TS04 e nos testes E2E, que acham os campos pelo rótulo, do jeito que um leitor de tela faz.

## Antes e depois das correções

| Tela | Desempenho | Acessibilidade | Boas práticas | SEO | CLS (antes → depois) |
|---|---|---|---|---|---|
| Página inicial | 100 | 100 | 96 → **100** | 100 | 0 → 0 |
| Mural de vagas | 76 → **98** | 100 | 96 → **100** | 90 | 0.766 → 0.098 |
| Detalhe da vaga | 97 | 100 | 96 → **100** | 90 | 0.101 → 0.101 |
| Login | 100 | 100 | 96 → **100** | 90 | 0 → 0 |
| Cadastro de jovem | 100 | 100 | 96 → **100** | 90 | 0 → 0 |
| Cadastro de empresa | 100 | 100 | 96 → **100** | 90 | 0 → 0 |

## O que o Lighthouse achou

| Achado | Onde | Gravidade | O que foi feito |
|---|---|---|---|
| **DEF-10:** a tela pula para o lado quando a lista de vagas chega (CLS 0,766; o bom é até 0,1) | Mural de vagas | Grande | A barra de rolagem aparecia depois que as vagas chegavam e empurrava todo o conteúdo centralizado. Agora o espaço da barra fica reservado desde o início (`scrollbar-gutter: stable`) e as telas de lista ficam presas no topo. O CLS caiu para 0,098 e o desempenho foi de 76 para 98. |
| **DEF-11:** erro 404 no console em todas as páginas | Todas | Pequeno | Faltava o `favicon.ico`. Boas práticas foi de 96 para 100 em todas as telas. |
| Falta a descrição da página (meta description) | Todas, menos a inicial | Pequeno (só SEO) | Não corrigido: o sistema ainda não está publicado (TS08), então não aparece em buscador. Fica para a publicação. |
| CLS de 0,101 no detalhe da vaga (em 16/11) | Detalhe da vaga | Pequeno | No limite do bom (0,1). Em 29/11, com as vagas de exemplo de descrição maior, subiu para 0,332: virou o DEF-13, corrigido (ver abaixo). |

**Acessibilidade: 100 em todas as telas, antes e depois.** O Lighthouse não achou contraste baixo, campo sem rótulo, imagem sem texto alternativo nem ordem de títulos errada.

## Reexecução em 29/11/2026

Lighthouse 13.6 nas mesmas 6 telas, na emulação de celular (o padrão da ferramenta), sobre a `main` final.

| Tela | Desempenho | Acessibilidade | Boas práticas | SEO | CLS |
|---|---|---|---|---|---|
| Página inicial | 99 | 100 | 100 | 100 | 0 |
| Mural de vagas | 99 | 100 | 100 | 90 | 0 |
| Detalhe da vaga | 83 → **98** | 100 | 100 | 90 | 0,332 → **0,053** |
| Login | 99 | 100 | 100 | 90 | 0 |
| Cadastro de jovem | 99 | 100 | 100 | 90 | 0 |
| Cadastro de empresa | 99 | 100 | 100 | 90 | 0 |

- **DEF-13:** o detalhe da vaga pulava quando a vaga chegava da API. A causa é a mesma do DEF-10: o quadro centralizado na vertical cresce e empurra a tela. Agora ele também fica preso no topo.
- **DEF-14 (aberto):** uma medição extra, fora do Lighthouse, mostrou que as telas com login também pulam, quando o cabeçalho troca os botões de visitante pelos do usuario. Causa e correção proposta no relatório de defeitos.

## Como repetir

```
npm install -g lighthouse
npm start   # em backend/
lighthouse http://localhost:3000/vagas.html --preset=desktop --view
```

Os relatórios completos (HTML), de antes e de depois, estão no Drive, na pasta `06-usabilidade-e-acessibilidade`, com os nomes começando por `CT27` (os de 16/11 terminam com `16-11`).
