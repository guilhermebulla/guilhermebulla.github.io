# CRONOLOGIA.md — marcos do projeto
Escopo: linha do tempo do que foi entregue, por data. Serve para situar um
incidente ou uma decisão no tempo.
NÃO contém: incidentes e as regras que eles geraram (`HISTORICO.md`), regras
vigentes (`ARQUITETURA.md`), fila de trabalho (`PENDENCIAS.md`) nem comandos
(`OPERACAO.md`).

## Marcos

| Data | Marco |
|---|---|
| 28/11/2026 | Devolver à fila com altura de 32px, aceito |
| 29/11/2026 | Índices compostos confirmados e exercitados |
| 30/11/2026 | Convidado validado de ponta a ponta (1.1 a 1.16); início da reescrita visual |
| 01/12/2026 | Fase 2 da mesa concluída (2.1 a 2.18); `.matches('[^<>]*')` publicado nas Rules |
| 01/12/2026 | `.txt` da base removidos da árvore (commit 1177536); histórico do Git não reescrito |
| 02/12/2026 | Dieta de comentários do `app.css` (50.984 → 43.230 B); versão vai a v50 |
| 02/12/2026 | Documentação reorganizada; `SITE.md` e `DEV.md` apagados, conteúdo migrado para `docs/` |
| 02/12/2026 | Fase 3 fechada: fita "VOCÊ" no pedido que virou apoio, validada em dois aparelhos reais |
| 02/12/2026 | Fase 4 fechada em laboratório: encerramento com fila mista, índice com data e "X de Y", filtro limpo |
| 02/12/2026 | `app.css` v51: nome do show no acordeão, botão cresce quando aberto, tagline da mesa fora do fluxo no encolhido |
| 02/12/2026 | `mesa.html`: trava de show vazio, `showEncerrado` antes do `await` e `arquivarSobras()` em duas passadas |
| 03/12/2026 | `base.css` ganha `--build-base-css` (v1); rodapé das duas telas passa a mostrar três versões |
| 03/12/2026 | Modernização: `color-scheme`, `overscroll-behavior`, `text-wrap`, `text-box`, `color-mix`, popover nativo na ajuda da fila (D24 revisada), `@starting-style` |
| 03/12/2026 | `base.css` v2: escala tipográfica em token (D54); `base.css` v3 remove `--fs-xs` sem leitor |
| 03/12/2026 | `app.css` v53 a v61: escala aplicada, fitas com geometria correta, rodapé sem duplicação, `.sub:empty`, `.trocando` |
| 03/12/2026 | `AGENTS.md` e `docs/ESTILO.md` sanitizados: prosa e histórico removidos, 12.130 → 8.676 B e 10.263 → 7.820 B |
| 04/12/2026 | `OPERACAO.md` vira documento do dono; a IA não o lê (`AGENTS.md` §8.10) |
| 04/12/2026 | `CRONOLOGIA.md` criado; `HISTORICO.md` só com incidentes |
| 04/12/2026 | `OPERACAO.md` vira documento do dono; a IA não o lê (`AGENTS.md` §8.10) |
| 04/12/2026 | `HISTORICO.md` reduzido a índice de uma linha por incidente: 11.297 → 4.466 B |
| 04/12/2026 | Dieta do `app.css` fechada: 56.753 → 46.050 B em dois commits (v63, v64) |
| 04/12/2026 | Itens 2 e 5 do `PENDENCIAS` encerrados; D60 e D61 registradas |
| 04/12/2026 | `ESTADO.md` criado como foto volátil; D62 registrada |

## Como manter
- Marco novo entra aqui com data. Item concluído não sai: o arquivo só cresce.
- Nunca copie uma regra vigente para cá. Aponte para `ARQUITETURA.md` ou
  `ESTILO.md`.
- Incidente com a regra que ele gerou não entra aqui. Vai para `HISTORICO.md`.