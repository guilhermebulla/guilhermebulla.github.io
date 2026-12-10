# GIT.md — operar o Git neste repositório

Escopo: commitar, enviar, sincronizar e desfazer. Duas rotas — VS Code (padrão)
e PowerShell (quando o VS Code não explica). Não contém: estado do código
(→ ARQUITETURA.md), fila de trabalho (→ PENDENCIAS.md), comandos de console
(→ OPERACAO.md).

Versões em 10/12/2026: tokens.css v3 · base.css v6 · app.css v68 · fila.js v7.

## 1. As duas rotas

| Rota | Quando | Custo |
|---|---|---|
| VS Code | padrão, quase sempre | 4 cliques, nada para decorar |
| PowerShell | quando algo falha e a mensagem precisa ser lida inteira | comandos digitados |

Commit ≠ push. Commit grava no disco local; push copia para o GitHub. Sem push
não há backup. Sempre há os dois momentos.

### 1.1 Regra de ouro: pull antes de editar

Ao abrir o repositório em qualquer máquina, antes de tocar em arquivo: `git pull`.

Dois clones ativos (PC e laptop) produzem o mesmo erro: você edita e commita no
clone velho enquanto o outro já publicou. O Git então recusa o envio e a
reconciliação custa mais tempo que o pull.

Ordem que não se inverte: pull → editar → status → add → commit → push.


## 2. Regra de ouro: pull antes de editar

Ao abrir o repositório em QUALQUER máquina, antes de tocar em arquivo:
git pull


Duas máquinas (PC, laptop) e um SSD produzem o mesmo erro: você edita e commita
no clone velho enquanto o outro clone já publicou. O Git então recusa o envio e
você precisa reconciliar. Pull no início custa 2 segundos; descobrir a
divergência depois custa um rebase.

'Ordem que não se inverte: pull → editar → status → add → commit → push.'

## 3. Ritual no VS Code

1. `git pull` (terminal) ou o botão Sync Changes ao abrir.
2. Edite o arquivo. Ctrl+S.
3. Ctrl+Shift+G — abre Source Control.
4. Leia a lista em Changes. A letra ao lado de cada arquivo:
   - U = untracked (novo, o Git ainda não rastreia)
   - M = modified (rastreado, alterado)
   - D = deleted
   - A = added (no índice, vai entrar no commit)
5. Clique no arquivo para ler o diff. Linhas verdes com + entram no commit;
   vermelhas com − saem. Arquivo novo abre inteiro em verde: é normal, não
   existe versão anterior para comparar (e abre como texto, não como diff).
6. Digite a mensagem no campo Message (padrão na seção 5).
7. Ctrl+Enter, ou clique em Commit. Isso faz add + commit.
8. Clique em Sync Changes (o botão mostra "1↑" quando há algo a enviar).

O botão Sync Changes faz **pull e depois push**. O push sozinho existe em
... › Push.

Atalhos que valem decorar:
- Ctrl+Shift+G — Source Control
- Ctrl+Enter — commitar (cursor no campo Message)
- Ctrl+Shift+P — paleta de comandos (digite "git")

## 4. Ritual no PowerShell

cd C:\dev\guilhermebulla.github.io
git pull
git status
git add -A
git commit -m 'area: o que mudou'
git push


git add -A pega tudo. Para um arquivo só: `git add app.css`.
git status entre pull e add é a conferência que sempre vale a pena.

## 5. Mensagem de commit

Formato: `area: o que mudou`

- area: app, mesa, pedidos, site, docs, hooks, fila, tokens, tools.
- Verbo no presente, como ordem: adiciona, corrige, remove. Não "adicionei".
- Sem ponto final. Até ~72 caracteres.
- Exemplos reais deste repo:
  - hooks: adiciona pre-commit que exige bump de versao
  - docs: alinha 5.1 do AGENTS com o bump de quatro arquivos
  - app: declara excecoes de hex no cabecalho e bump v67
  - docs: adiciona guia de git e vs code

### PowerShell: aspas simples, sempre

git commit -m 'app: corrige o cabecalho'


Em aspas duplas o PowerShell expande `$` como variável e apaga o que não
reconhece. `$5` vira nada e a mensagem sai mutilada. Aspas simples não expandem.

### O caractere §

- Dentro de arquivos: livre. O editor não mexe.
- Em mensagem pelo PowerShell: evite. O console pode corromper.
- Em mensagem pelo VS Code: livre. O campo Message não passa pelo console.

## 6. Corrigir a mensagem antes do push

Barra de status com 1↑ = commit local ainda não enviado. Pode emendar:

- VS Code: Source Control › ... › Commit (Amend). Edite e confirme.
- PowerShell: `git commit --amend -m 'nova mensagem'`

Regra: só emenda antes do push. Depois do push (0↑, sincronizado), emendar gera
SHA novo e o único jeito de sincronizar seria `git push --force`. Nesse caso,
crie um commit novo.

## 7. O hook pre-commit

Arquivo: `tools/hooks/pre-commit`. Ativado por `core.hooksPath=tools/hooks`
(config local — não viaja no clone; ver seção 11).

Antes de gravar qualquer commit, compara a versão declarada em `tokens.css`,
`base.css`, `app.css` e `fila.js` entre o HEAD e o índice. Se o arquivo mudou e
a versão não subiu, recusa o commit.

Mensagem quando barra:

BLOQUEADO: app.css mudou e "--build-app-css" nao subiu.
antes: :root { --build-app-css: v67; }
agora: :root { --build-app-css: v67; }
Commit recusado: suba a versao do arquivo alterado e commite de novo.


antes e agora iguais = você mexeu no arquivo e não na versão. Suba a versão no
MESMO commit, inclusive quando a mudança for só um comentário. O commit recusado
não existe: nada a desfazer, é só commitar de novo.

Versão vive em: `--build-tokens-css` (tokens.css), `--build-base-css`
(base.css), `--build-app-css` (app.css), `BullaFila.versao` (fila.js).
Nunca `?v=N` em <link> ou <script>.

O hook roda igual pelo VS Code e pelo PowerShell: quem chama é o Git, não o
terminal. Commit pelo VS Code não perde a proteção.

## 8. Divergência: o erro do 2↓ 1↑

Sintoma no VS Code, ao clicar Sync Changes:

git pull --tags origin main
hint: Diverging branches can't be fast-forwarded, you need to either:
hint:   git merge --no-ff
hint: or:
hint:   git rebase
fatal: Not possible to fast-forward, aborting.


Significado: esta máquina tem commits que o GitHub não tem (1↑) e o GitHub tem
commits que esta máquina não tem (2↓). As histórias se separaram e o Git recusa
resolver sozinho.

O VS Code não oferece rebase no botão. Vá ao PowerShell:

git log --oneline origin/main -3
git log --oneline HEAD -3
git pull --rebase
git push


`git pull --rebase` guarda o commit local, aplica os commits do GitHub na base e
reordena o seu por cima. Histórico linear, sem commit de merge, nada perdido.

Se aparecer CONFLICT:
- `git status` lista os arquivos em conflito.
- `git rebase --abort` volta tudo ao estado anterior. Comando seguro.
- Não resolva adivinhando.

Nunca responda a este erro com `git push --force`.

Config que causa o erro acima: `git config --get pull.ff` devolvendo `only`.
Correção: `git config --global --unset pull.ff` e manter `pull.rebase=true`.

## 9. Quando o VS Code não basta

Volte ao PowerShell em três casos:

1. O commit falhou sem explicação visível. Quase sempre é o hook, e a notificação
   do VS Code some rápido.
2. Push recusado (`! [rejected] ... fetch first`, ou divergência da seção 8).
3. Precisar desfazer algo: `git restore`, `git stash`, `git log`.

## 10. Problemas conhecidos

### O push parece travado

Sintoma: `info: please complete authentication in your browser...` e nada
acontece. Essa linha é impressa ANTES do push. Não é erro.

O navegador abre em `127.0.0.1:<porta>` — a sua máquina. Página em branco ali é
normal: o OAuth voltou, o Git Credential Manager capturou o código e o push
continua sozinho.

Antes de matar processo, rode `git status`. `up to date` = o push já foi. Esperar
é a ação correta.

Se a autorização abriu no celular, o redirect vai para o celular, onde não há
listener. Cancele e autorize no PC.

### Divergência: o erro do 2↓ 1↑

O VS Code mostra, ao clicar em Sync Changes:

    > git pull --tags origin main
    hint: Diverging branches can't be fast-forwarded, you need to either:
    hint:   git merge --no-ff
    hint: or:
    hint:   git rebase
    fatal: Not possible to fast-forward, aborting.

Significa: esta máquina tem commit que o GitHub não tem (1↑) e o GitHub tem
commit que esta máquina não tem (2↓). O Git recusa resolver sozinho, e com
razão.

O VS Code não oferece rebase no botão. Vá ao PowerShell:

    git log --oneline origin/main -3
    git log --oneline HEAD -3
    git pull --rebase
    git push

`git pull --rebase` guarda o commit local, aplica os do GitHub na base e
reordena o seu por cima: histórico linear, sem commit de merge, nada perdido.

Se aparecer CONFLICT: `git status` lista os arquivos; `git rebase --abort` volta
ao estado anterior e é seguro; não resolva adivinhando.

Nunca responda a este erro com `git push --force`.

### Push recusado

! [rejected] main -> main (fetch first)

`git pull --rebase`, resolva se pedir, e `git push` de novo. Nunca `--force`.

### VS Code sem Git, "Restricted Mode"

Ctrl+Shift+P › "Workspaces: Manage Workspace Trust" › Trust.
Não clique em "Initialize Repository": cria repo novo por cima.

### Arquivo inteiro marcado como alterado (ex.: 1581 linhas)

Fim de linha convertido para CRLF. Desfaça (`git restore arquivo`), confira o
salvamento do editor e refaça. `tools/hooks/*` deve ficar em LF.

## 11. As três linhas que nunca se digitam

Cada uma apaga algo sem desfazer.

| Comando | O que apaga |
|---|---|
| git push --force | commits do GitHub que você não tem |
| git reset --hard | todas as alterações não commitadas |
| git clean -fd | arquivos e pastas não rastreados (não vão para a lixeira) |

Pergunta antes de qualquer comando com --force, --hard ou -fd:
"Isto pode apagar algo que nunca foi enviado ao GitHub?"
Se sim ou "não sei": pare. Rode `git status` e `git log --oneline -5`.

O que está no GitHub se recupera. O que só existe no disco, não.

## 12. Máquina nova

Viaja no clone: histórico, arquivos, `tools/hooks/pre-commit`, `.gitattributes`.
NÃO viaja: `.gitconfig` global, credencial do GitHub, `core.hooksPath`
(config local).

cd C:\dev
git clone https://github.com/guilhermebulla/guilhermebulla.github.io.git
cd guilhermebulla.github.io
powershell -ExecutionPolicy Bypass -File tools\setup.ps1


O script reativa `core.hooksPath` e normaliza o hook para LF. Sem ele o hook
existe como arquivo e não roda — você acha que está protegido e não está.

Conferir:

git lg -5
git config --get core.hooksPath


Prova final: edite `app.css`, `git add`, `git commit`. Deve barrar.

### SSD externo (exFAT)

Clonar do GitHub no SSD. Nunca copiar a pasta: exFAT não tem journaling e a
cópia pode gravar arquivo truncado sem avisar.
Ejetar antes de desconectar. O backup é o GitHub, não o SSD.

## 13. Antes de commit que toca o site publicado

Rode esta lista sempre que o commit tocar conteúdo publicado, não só código.

1. **[IA]** Data, número ou versão mudou e está replicada em todos os lugares?
   Procure em `index.html`, `repertorio.html`, meta `og:description`, JSON-LD,
   `docs/` e no README do perfil.
2. **[DONO]** A `og-image.jpg` está coerente com o texto atual? É a primeira
   coisa que um contratante vê. Nenhuma ferramenta lê a arte.
3. **[IA]** O rodapé das duas telas mostra a versão certa? Bump feito no mesmo
   commit?
4. **[DONO]** Os links do README do perfil respondem?
5. **[IA]** `repertorio.json` do site e do repo `karaoke` continuam o mesmo blob?

Prova de deploy: o rodapé de pedidos.html e mesa.html mostra
`html DD/MM, HH:MM · base.css vN · tokens.css vN · app.css vN · fila.js vN`.
Print sem essa linha não prova versão.