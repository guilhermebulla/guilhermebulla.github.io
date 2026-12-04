# PENDENCIAS.md — fila de trabalho

Escopo: o que falta fazer, em que ordem e com que evidência de conclusão.
NÃO contém: o porquê das decisões (`ARQUITETURA.md` §8), o procedimento
operacional (`OPERACAO.md`), nem o que já foi concluído (`HISTORICO.md`).
Item concluído sai daqui — não ganha parágrafo comemorativo.

Última revisão: 04/12/2026 · código `806e738` · base.css v6 · tokens.css v3 · app.css v62 · fila.js v7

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

### 2. Dieta do `app.css` — destravar a leitura pinada (PRIMORDIAL)
`app.css` tem 56.753 B: quatro vezes e meia o limiar de 12 KB. Não se lê
pinado, e é nele que vivem os itens 3 e 4 desta fila. Enquanto durar, todo
trabalho nas duas telas do app começa com o dono exportando `.txt` — o que
custa um turno por sessão e envelhece o contexto.

Duas operações, cada uma em commit próprio, comportamento idêntico após cada
passo. Nenhum seletor, declaração, valor ou geometria muda.

**2.1 Comentário em uma linha (D56).** O `app.css` carrega parágrafos que
explicam decisões já registradas em `ARQUITETURA.md` §8 e incidentes já
registrados em `HISTORICO.md`. Cortar é remover, não reescrever: uma linha por
bloco, incidente citado em sigla (`HISTORICO A20`), sem data, sem medição
justificada, sem alternativa descartada. Precedente: a mesma dieta levou o
`base.css` de 13.153 B a 11.198 B sem tocar em um pixel.

**2.2 Auditoria de seletor morto.** Levantar todos os seletores contra o DOM
real de `mesa.html` e `pedidos.html` **e** contra o que o JS escreve na tela
(`.travado`, `.ocupado`, `.destacado`, `.pronto`, `.cheio`, `.compacto`,
`.agora`, `.eu`, `.junta`). Grep só de HTML produz falso morto e já produziu
(`HISTORICO` A12). O que sobrar morto sai; o que for vivo fica.

**Estimativa, não medição:** a dieta de comentário deve devolver algo entre 20
e 25 KB, deixando o arquivo em torno de 32 KB — abaixo do que é hoje, ainda
acima do limiar. Chegar a 12 KB exige etapa 3.

**2.3 Se ainda truncar, dividir por tela.** `app.css` é exclusivo de
`pedidos.html` e `mesa.html`, e a maior parte das regras pertence a uma só
delas. A divisão seria `app.css` (comum: header, toast, cards, rodapé) +
`mesa.css` + `pedidos.css`, com `--build-app-css` mantido no comum e um token
novo por arquivo novo. **Não iniciar antes de 2.1 e 2.2 fechadas:** dividir um
arquivo que ninguém consegue ler é apostar em regra órfã.

**Concluído quando:** 2.1 e 2.2 entregues com `--build-app-css` bumpado em cada
commit e as duas telas conferidas em tela depois do último; e a decisão sobre
2.3 tomada com o número medido em mão.

### 3. Nome longo no botão de show aberto
O rótulo trunca recolhido e cresce quando o botão está aberto, desde v51. Falta
ver um nome de 30 a 40 caracteres em tela real.

**Concluído quando:** print da mesa com um show aberto, nome de 30 a 40
caracteres, mostrando o nome inteiro e a fração "X de Y" alinhada no teto do
botão. Caminho sem sujar fila real: criar um pedido de teste, nomear o show com
`Casamento Ana e Rafael - Espaço Villa` (38 caracteres), encerrar o show e
expandir o índice.

Se a fração descer junto com a segunda linha, `.show-btn[aria-expanded="true"]`
precisa de `align-items: flex-start` — mas só depois do print.

### 4. Transição do cabeçalho — validar em aparelho
A sobreposição da pílula sobre a marca foi resolvida em `45b8f0c6` com a classe
`.trocando`, que apaga a linha do nome durante a troca. O mecanismo depende de
um timer de 420ms e de `void offsetWidth` para reiniciar a animação quando o
sentido inverte. Funcionou em tela de teste; falta ver em aparelho real.

**Concluído quando:** três idas e voltas rápidas no limiar, no iPhone e no
Android, gravadas em vídeo — frame a frame, nenhuma pílula sobre a marca e a
linha do nome nunca ausente por mais de 0,5 s. Vídeo, não print: o defeito vive
entre frames.

Se falhar, o suspeito é o timer fixo não reagendado na inversão. Correção só
depois do vídeo.

### 5. Documentação acima do limiar — dois cortes, em ordem de risco
Dois arquivos não se leem pinados: `ARQUITETURA.md` (31.563 B) e
`HISTORICO.md` (14.782 B). O `base.css` saiu desta lista em 04/12/2026: está em
11.198 B e volta a ser legível pinado.
Os outros dois são dívida de leitura, não de código: hoje só se consultam em
`.txt`, e documento que não se lê pinado não pode ser citado com verificação.

Cada subitem é um commit próprio. Não fazer os três na mesma sessão: o 6.3 mexe
em ponteiros de sete documentos e precisa de rollback por bloco.

#### 5.1 `OPERACAO.md` em redação ASD-STE100
Procedimento é o único texto deste repositório que o padrão serve: frase curta,
voz ativa, presente, uma instrução por frase, saída esperada explícita. O
arquivo já cabe (10.423 B) — o ganho é segurança de execução, não tamanho.
Nenhum comando muda.

**Concluído quando:** os dez comandos e o checklist seguem idênticos em
conteúdo, cada um com saída esperada em bloco próprio, e o arquivo continua
abaixo de 12 KB.

#### 5.2 `HISTORICO.md` dividido em dois
Duas operações, nenhuma de linguagem: extrair a Parte 2 para `CRONOLOGIA.md`
(~2 KB) e comprimir A18–A24, que são os incidentes desta fase e ocupam ~4,7 KB
(o A24 sozinho tem 1,4 KB). A1–A17 não se tocam: já têm ~400 B cada, sem
gordura. Estimativa: 10,9 KB no `HISTORICO` e 2,2 KB na `CRONOLOGIA`.

Aplicar STE100 aqui foi descartado em 03/12/2026: o arquivo é cadeia causal no
passado, e a subordinação que carrega o "porquê" é justamente o que o padrão
proíbe.

**Concluído quando:** os dois abaixo de 12 KB, nenhum incidente perdido e cada
um com escopo declarado no cabeçalho.

#### 5.3 `ARQUITETURA.md` dividido em quatro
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
- **Cabeçalho sai da vista com o teclado virtual aberto.** Não é bug: `sticky`
  ancora no layout viewport, e o teclado encolhe só o visual. Vale nos dois
  sistemas desde o Chrome 108. `interactive-widget=resizes-content` conserta o
  Android e o Safari ignora — aplicá-lo criaria divergência entre plataformas.
  Compensar exigiria observar `visualViewport` a cada frame. Nenhuma das duas
  paga o custo. Durante a digitação o músico precisa do campo e do resultado, e
  o campo já é trazido por `scrollIntoView` + `focus({preventScroll})` em
  `abrirFiltro()`. O cabeçalho volta quando o teclado fecha.

## Como manter este arquivo

- Uma pendência por item, com critério de conclusão observável. "Melhorar o
  cabeçalho" não é pendência; "print de Android e iOS com o teclado aberto" é.
- Concluiu → apaga o item. O registro do que foi feito vive em `HISTORICO.md`.
- Se um item virar decisão de produto, sai daqui e entra em `ARQUITETURA.md` §8.
- Este arquivo é fila, não ata.