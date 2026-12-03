# PENDENCIAS.md — fila de trabalho

Escopo: o que falta fazer, em que ordem e com que evidência de conclusão.
NÃO contém: o porquê das decisões (`ARQUITETURA.md` §8), o procedimento
operacional (`OPERACAO.md`), nem o que já foi concluído (`HISTORICO.md`).
Item concluído sai daqui — não ganha parágrafo comemorativo.

Última revisão: 03/12/2026 · código `6c9bbe8f` · base.css v3 · app.css v61 · fila.js v7

## Fila ativa

### 1. Pedido órfão na virada — confirmar em dois aparelhos
A contenção está no código desde `936b5002`: trava de show vazio, número do show
encerrado fixado antes do `await` e `arquivarSobras()` em duas passadas,
imediata e 8 s depois. A varredura devolve quantas sobras pegou e a mesa informa
o número em toast — sem isso o órfão some em silêncio. Falta provar em aparelho.

**Concluído quando:** com a rede em Slow 3G, o aparelho B pede durante o
encerramento e o pedido termina em um de dois estados visíveis — `show` N+1 na
fila nova, ou arquivado como `encerrada` pela varredura, com o toast dizendo
quantos. Nunca `status: 'fila'` com `show` N e `arquivado: false`. Repetir três
vezes: é bug de janela, e uma rodada limpa não prova nada.

### 2. Cabeçalho no iOS com o teclado aberto
O cabeçalho desaparece quando o teclado abre no iPhone. A hipótese do
`backdrop-filter` caiu em 30/11; a causa apontada é a viewport visual do WebKit.
O cabeçalho mudou muito desde então (altura fixada em `min-height: 28px`, classe
`.trocando`, `font-size` em token). Testar em Android antes de escrever CSS
novo, para saber se o problema é do iOS ou do layout.

**Concluído quando:** comportamento descrito nos dois sistemas, com print de
cada um, **com a linha do rodapé visível** — sem ela o print não prova versão.

### 3. Nome longo no botão de show aberto
O rótulo trunca recolhido e cresce quando o botão está aberto, desde v51. Falta
ver um nome de 30 a 40 caracteres em tela real.

**Concluído quando:** print da mesa com um show aberto, nome longo, mostrando o
nome inteiro e a fração "X de Y" alinhada no teto do botão.

### 4. Revisão do `base.css` — dívida estrutural, com teto de bytes
Três achados de 03/12/2026, anteriores à funcionalidade de pedidos ao vivo:
(a) `header { backdrop-filter: blur(14px) }` é global e pintava o `.app-header`
das duas telas — neutralizado no `app.css` v52, mas a origem continua lá para
qualquer página que use `<header>`; (b) `* { margin: 0; padding: 0;
box-sizing }` é reset global, que o guia do Chrome desaconselha porque não pode
ser sobrescrito por camada de menor prioridade; (c) `header { position: fixed }`
genérico, que o app precisa derrubar com `position: sticky` — só funciona por
ordem de carregamento.

RESTRIÇÃO: `base.css` tem 12.205 B desde 03/12/2026 e **já passou** do limiar de
truncamento da leitura por URL. A revisão tem de **reduzir** bytes, não apenas
não crescer. Enquanto isso não acontece, `base.css` só é legível em `.txt`.

**Concluído quando:** `@layer` declarado na primeira linha, reset restrito a
tipos de elemento em vez de `*`, arquivo abaixo de 12 KB, e `index.html` e
`repertorio.html` conferidas em tela. Não se faz junto de funcionalidade.

### 5. Transição do cabeçalho — validar em aparelho
A sobreposição da pílula sobre a marca foi resolvida em `45b8f0c6` com a classe
`.trocando`, que apaga a linha do nome durante a troca. O mecanismo depende de
um timer de 420ms e de `void offsetWidth` para reiniciar a animação quando o
sentido inverte. Funcionou em tela de teste; falta ver em aparelho real, com
rolagem rápida para cima e para baixo no meio da travessia.

**Concluído quando:** rolagem rápida alternando direção três vezes, no iPhone e
no Android, sem nenhum frame com a pílula sobre a marca e sem a linha do nome
sumida por mais de 0,5 s.

### 6. Documentação acima do limiar — três cortes, em ordem de risco
Três arquivos não se leem pinados: `ARQUITETURA.md` (31.563 B), `HISTORICO.md`
(14.782 B) e `base.css` (12.205 B). O `base.css` é o item 4 e não entra aqui.
Os outros dois são dívida de leitura, não de código: hoje só se consultam em
`.txt`, e documento que não se lê pinado não pode ser citado com verificação.

Cada subitem é um commit próprio. Não fazer os três na mesma sessão: o 6.3 mexe
em ponteiros de sete documentos e precisa de rollback por bloco.

#### 6.1 `OPERACAO.md` em redação ASD-STE100
Procedimento é o único texto deste repositório que o padrão serve: frase curta,
voz ativa, presente, uma instrução por frase, saída esperada explícita. O
arquivo já cabe (10.423 B) — o ganho é segurança de execução, não tamanho.
Nenhum comando muda.

**Concluído quando:** os dez comandos e o checklist seguem idênticos em
conteúdo, cada um com saída esperada em bloco próprio, e o arquivo continua
abaixo de 12 KB.

#### 6.2 `HISTORICO.md` dividido em dois
Duas operações, nenhuma de linguagem: extrair a Parte 2 para `CRONOLOGIA.md`
(~2 KB) e comprimir A18–A24, que são os incidentes desta fase e ocupam ~4,7 KB
(o A24 sozinho tem 1,4 KB). A1–A17 não se tocam: já têm ~400 B cada, sem
gordura. Estimativa: 10,9 KB no `HISTORICO` e 2,2 KB na `CRONOLOGIA`.

Aplicar STE100 aqui foi descartado em 03/12/2026: o arquivo é cadeia causal no
passado, e a subordinação que carrega o "porquê" é justamente o que o padrão
proíbe.

**Concluído quando:** os dois abaixo de 12 KB, nenhum incidente perdido e cada
um com escopo declarado no cabeçalho.

#### 6.3 `ARQUITETURA.md` dividido em quatro
31.563 B, e dieta de prosa não resolve: quase tudo é fato que a IA precisa. O
corte é por assunto, não por redação.

| Arquivo | Conteúdo |
|---|---|
| `ARQUITETURA.md` | §1 visão geral, §2 tokens/cascata/cache, §3 segurança, §9 ponteiros (~7 KB) |
| `ARQUITETURA-MESA.md` | §6 e §6.1–6.10 (~9 KB) |
| `ARQUITETURA-CONVIDADO.md` | §5 e §5.1–5.9 (~7 KB) |
| `ARQUITETURA-DECISOES.md` | D01–D55 com o registro de revisões (~8 KB) |

Decidido em 03/12/2026: prefixo `ARQUITETURA`, não `HISTORICO` — o agrupamento
é por assunto, e `ARQUITETURA-MESA` descreve arquitetura, não histórico. Hífen
sem espaço, porque `Rules do Firestore.md` já paga o atrito do `%20`.
`ARQUITETURA.md` **não é renomeado**: continua sendo a porta de entrada, e
assim nenhum dos ponteiros atuais quebra.

**Concluído quando:** os quatro abaixo de 12 KB, `ARQUITETURA.md` apontando para
os três, e todo "ver §N" conferido no destino — a varredura inclui `AGENTS.md`,
`DADOS.md`, `ESTILO.md`, `PENDENCIAS.md`, `HISTORICO.md`, `OPERACAO.md` e
`README.md`.

## Decisões pendentes do dono

- **Privacidade da base de dados.** Os `.txt` saíram da árvore em 01/12/2026
  (commit 1177536), mas o histórico do Git não foi reescrito: o conteúdo segue
  recuperável por SHA. Remover da árvore não é apagar do histórico. Decidir
  entre reescrever o histórico, recriar o repositório ou aceitar o risco
  residual.
- **Onde vive a base de dados profissional.** Enquanto estiver no repositório
  público, é dossiê pessoal indexável.
- **Lápis de renomear some no encolhido.** Herda a visibilidade da tagline.
  Aceitar (nomear é ação de abertura de show) ou mover para `.fila-topo`. Ver em
  show real antes de mexer.
- **Fase B de cor.** Neutralizar `.btn-sec`. Só depois de a Fase A ser vista em
  tela, com conversa e teste visual próprios.

## Aceito e não se reabre

- Migrar o apoio de nome para aparelho: **não fazer**. O delete do Firestore não
  carrega payload; com o ID sendo o aparelho, a Rule não prova o dono e o toggle
  morre.
- Swipe no card (padrão Mail): só depois da Fase 3, e revelando ação, nunca
  apagando direto.
- Tolerância a erro de digitação na busca: fora por enquanto.
- Arquivamento em show real: **deixou de ser risco de palco**. O dono encerra o
  show fora do palco, com a fila fria.
- Encerrar show vazio é recusado pela interface. A trava existe para impedir que
  um retry encerre o show seguinte, que já está vazio por definição. Consequência
  aceita: uma noite sem nenhum pedido não fecha pela tela. Saída de emergência:
  criar um pedido de teste e encerrar.
- A linha do nome fica invisível ~380ms a cada travessia do limiar do cabeçalho.
  É o preço de não reescrever o modelo do cabeçalho (A24). Só se reabre se
  alguém trocar `padding`/`font-size` por `transform`/`opacity` — o que reabre
  D34.

## Como manter este arquivo

- Uma pendência por item, com critério de conclusão observável. "Melhorar o
  cabeçalho" não é pendência; "print de Android e iOS com o teclado aberto" é.
- Concluiu → apaga o item. O registro do que foi feito vive em `HISTORICO.md`.
- Se um item virar decisão de produto, sai daqui e entra em `ARQUITETURA.md` §8.
- Este arquivo é fila, não ata.
