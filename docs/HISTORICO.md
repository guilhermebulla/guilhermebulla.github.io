# HISTORICO.md — índice de incidentes
Uma linha por incidente: ID · data · sintoma → a regra que ele gerou. A regra
vigente vive em `ARQUITETURA.md` ou `ESTILO.md`, nunca aqui.
NÃO contém narrativa. O relato completo vive no histórico do Git deste arquivo
(`git log -p docs/HISTORICO.md`) e serve ao dono, não à IA.
Não se lê de rotina (`AGENTS.md` §8.11). Diante de um sintoma, leia a linha e
pare.

## Índice

- **A1** 30/11 · variável com nome errado (`!editing` por `!editando`) → confira a variável no escopo real; aba anônima não percorre o caminho
- **A2** 01/12 · id inexistente no DOM → id nulo derruba o script dali em diante; ao mover markup, confira cada id no script de destino
- **A3** 01/12 · documento com versão defasada → versão se declara em UM lugar por arquivo; documento copia, nunca inventa; documento vivo não registra o próprio SHA
- **A4** · `#fila-show` documentado em três seções → um fato, um lugar; a segunda menção é ponteiro
- **A5** v36 · `{ once: true }` no painel de apoiadores → listener de "toque fora" com guarda de alvo e remoção explícita
- **A6** v40 · listener no container errado → controle e caixa são nós distintos
- **A7** 30/11 · `backdrop-filter` no cabeçalho → não reintroduza; a causa do sumiço com o teclado é a viewport visual do WebKit
- **A8** v37 · `.busca-limpar` com fundo de card → círculo só com borda, sem preenchimento
- **A9** 02/12 · ponteiros para seções inexistentes → todo "ver §N" se confere no destino antes de ser escrito
- **A10** 30/11 a 01/12 · reescrita visual em nove versões do `app.css` → card compacto, fita, acordeão, bordô, dois estados de cabeçalho; mecânica intacta
- **A11** 02/12 · dieta de comentários manteve a versão → arquivo mudou, versão muda
- **A12** 02/12 · auditoria de seletores mortos (~1%) → seletor se confirma contra o HTML **e** contra o que o JS escreve; grep sozinho produz falso morto
- **A13** 02/12 · leitor de URL decodificando entidades → leitura distorcida não serve de base para ANTES
- **A14** 02/12 · fita "VOCÊ" dependia da ordem de dois snapshots → renderize no ponto da escrita; toda escrita em `bullaJuntas` tem par
- **A15** 02/12 · linha a mais no cabeçalho encolhido da mesa → estado que muda o `display` do pai declara o `display` do filho; zerar altura não é sair do fluxo
- **A16** 02/12 · toast e índice falavam do show errado → fixe o número numa const antes do primeiro `await`
- **A17** 02/12 · pedido órfão na virada do show → contador que avança não se confere só no cliente que o avança; avanço precisa de trava para o caso vazio. Limite aceito: quem pedir depois da segunda varredura continua órfão
- **A18** 03/12 · quinze tamanhos de `font-size` → valor novo usa token; `rem` solto reabre a lista
- **A19** 03/12 · `text-box` encurtou a caixa da marca e a pílula vazou → altura documentada se declara em `min-height`, nunca derivada de métrica de fonte
- **A20** 03/12 · fita tratada como um eixo só → comprimento de fita de canto é geométrico; espessura é tipográfica
- **A21** 03/12 · rodapé dizia `base.css base.css sem versão` → fallback devolve `?`, nunca o rótulo; o `· cache?` entra uma vez, no fim
- **A22** 03/12 · commit de CSS sem bump, de novo → todo conjunto que toca `app.css` ou `fila.js` termina com o bloco de bump, numerado
- **A23** 03/12 · `justify-self` no grupo errado → o × encosta na pílula; o contador centraliza no que sobra
- **A24** 03/12 · layout não interpola e levou três rodadas → animação presa a um dos estados cobre metade do movimento; saber que a troca começou é do JS; o elemento precisa sumir antes e voltar depois
- **A25** 04/12 · tabela "quebrada" que não estava → não afirme defeito em documento sem ter visto o fonte real
- **A26** 04/12 · dieta prometida era quatro vezes maior → tamanho se mede pelo campo `size` da árvore, antes e depois, nunca por leitura visual
- **A27** 04/12 · hover do app sumido no Edge → media feature é do ambiente, não do CSS: meça `matchMedia` numa janela que reporte `true` antes de acusar regressão
- **A28** 05/12 · fila com item já concluído e cabeçalho defasado → concluir item, apagar da fila e atualizar o cabeçalho no MESMO commit

## Como manter
- Incidente novo entra com ID, data, sintoma em uma linha e a regra. Sem regra,
  não entra.
- **Nunca escreva narrativa aqui.** O passo a passo, a tentativa descartada e o
  raciocínio vão no corpo do commit — o Git guarda, este arquivo não.
- Item resolvido não sai: o índice só cresce, ~100 B por linha.
- Nunca copie regra vigente para cá; aponte para `ARQUITETURA.md` ou `ESTILO.md`.
- Marco por data vai para `CRONOLOGIA.md`.