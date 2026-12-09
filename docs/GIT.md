# GIT.md — operar o Git neste repositório

Escopo: como commitar, enviar e desfazer. Dois caminhos — VS Code (padrão) e
PowerShell (quando o VS Code não explica). Não contém: estado do código
(→ ARQUITETURA.md), fila de trabalho (→ PENDENCIAS.md), comandos de console
(→ OPERACAO.md).

Versões em 08/12/2026: tokens.css v3 · base.css v6 · app.css v67 · fila.js v7.

## 1. As duas rotas

| Rota | Quando | Custo |
|---|---|---|
| VS Code | padrão, 99% dos casos | 4 cliques, nada para decorar |
| PowerShell | quando algo falha e a mensagem precisa ser lida inteira | comandos digitados |

Commit ≠ push. Commit grava no disco local; push copia para o GitHub. Sem push
não há backup. Sempre há os dois momentos.

## 2. Ritual no VS Code

1. Edite o arquivo. Ctrl+S.
2. Ctrl+Shift+G — abre Source Control.
3. Leia a lista em Changes. Letra ao lado de cada arquivo:
   - U = untracked (novo, o Git ainda não rastreia)
   - M = modified (rastreado, alterado)
   - D = deleted
   - A = added (no índice, vai entrar no commit)
4. Clique no arquivo para ler o diff. Linhas verdes com + entram no commit.
   Linhas vermelhas com − saem. Arquivo novo abre inteiro em verde: é normal,
   não existe versão anterior para comparar.
5. Digite a mensagem no campo Message (padrão na seção 4).
6. Ctrl+Enter, ou clique em Commit. Isso faz git add + git commit.
7. Clique em Sync Changes (o botão mostra "1↑" quando há algo a enviar).
   Isso faz git pull e depois git push.

Sync Changes = pull + push. O botão push sozinho existe em ... › Push, e é
recusado se o GitHub tiver commit que você não tem.

### Atalhos que valem decorar
- Ctrl+Shift+G — Source Control
- Ctrl+Enter — commitar (com o cursor no campo Message)
- Ctrl+Shift+P — paleta de comandos (digite "git" para ver tudo)

## 3. Ritual no PowerShell
cd C:\dev\guilhermebulla.github.io
git pull
git status
git add -A
git commit -m 'area: o que mudou'
git push


git add -A pega tudo. Para um arquivo só: `git add app.css`.
git status entre pull e add é a única conferência que sempre vale a pena.

## 4. Mensagem de commit

Formato: `area: o que mudou`

- area: app, mesa, pedidos, site, docs, hooks, fila, tokens, tools.
- Verbo no presente, como ordem: adiciona, corrige, remove. Não "adicionei".
- Sem ponto final. Até ~72 caracteres.
- Exemplos reais:
  - hooks: adiciona pre-commit que exige bump de versao
  - docs: alinha 5.1 do AGENTS com o bump de quatro arquivos
  - app: declara excecoes de hex no cabecalho e bump v67

### PowerShell: aspas simples, sempre

git commit -m 'app: corrige o cabecalho'


Em aspas duplas o PowerShell expande `$` como variável e apaga o que não
reconhece. `$5` vira nada. Aspas simples não expandem nada.

### O caractere §

Dentro de arquivos: livre, o editor não mexe.
Em mensagem de commit pelo PowerShell: evite — o console pode corromper.
Em mensagem pelo VS Code: livre, o campo Message não passa pelo console.

## 5. Corrigir a mensagem antes do push

Barra de status com 1↑ = commit local, ainda não enviado. Pode emendar:

- VS Code: Source Control › ... › Commit (Amend). Edite e confirme.
- PowerShell: `git commit --amend -m 'nova mensagem'`

Regra: só emende antes do push. Depois do push (0↑, sincronizado), emendar
gera SHA novo e o único jeito de sincronizar seria `git push --force`. Nesse
caso, crie um commit novo.

## 6. O hook pre-commit

Arquivo: `tools/hooks/pre-commit`. Ativado por `core.hooksPath=tools/hooks`
(config local — não viaja no clone; ver seção 10).

O que ele faz: antes de gravar qualquer commit, compara a versão declarada em
`tokens.css`, `base.css`, `app.css` e `fila.js` entre o HEAD e o que está no
índice. Se o arquivo mudou e a versão não subiu, recusa o commit.

Mensagem quando barra:

BLOQUEADO: app.css mudou e "--build-app-css" nao subiu.
antes: :root { --build-app-css: v67; }
agora: :root { --build-app-css: v67; }
Commit recusado: suba a versao do arquivo alterado e commite de novo.


antes e agora iguais = você mexeu no arquivo e não na versão. Suba a versão no
MESMO commit, inclusive quando a mudança for só um comentário. Depois commite
de novo — o commit recusado não existe, nada a desfazer.

Versão vive em: `--build-tokens-css` (tokens.css), `--build-base-css`
(base.css), `--build-app-css` (app.css), `BullaFila.versao` (fila.js).
Nunca `?v=N` em <link> ou <script>.

## 7. Quando o VS Code não basta

Volte ao PowerShell em três casos:

1. O commit falhou sem explicação visível. Quase sempre é o hook, e a
   notificação do VS Code some rápido.
2. Push recusado (`! [rejected] ... fetch first`). Precisa de
   `git pull --rebase` e `git push`.
3. Precisar desfazer algo. `git restore`, `git stash`, `git log`.

## 8. Problemas conhecidos

### O push parece travado

Sintoma: `info: please complete authentication in your browser...` e nada
acontece. Essa linha é impressa ANTES do push. Não é erro.

O navegador abre em `127.0.0.1:<porta>` — a sua máquina. Página em branco ali é
normal: o OAuth voltou, o Git Credential Manager capturou o código e o push
continua sozinho.

Antes de matar processo, confira:

git status

`up to date` = o push já foi. Esperar é a ação correta.

Se a autorização abriu no celular, o redirect vai para o celular, onde não há
listener. Cancele e autorize no PC.

### Push recusado

! [rejected] main -> main (fetch first)

Rode `git pull --rebase`, resolva se pedir, e `git push` de novo.
Nunca `--force`.

### VS Code sem Git, "Restricted Mode"

Ctrl+Shift+P › "Workspaces: Manage Workspace Trust" › Trust.
Não clique em "Initialize Repository": isso cria repo novo por cima.

### Arquivo inteiro marcado como alterado (1581 linhas num arquivo)

Fim de linha convertido para CRLF. Desfaça (`git restore arquivo`), confira o
salvamento do editor e refaça. `tools/hooks/*` deve ficar em LF.

## 9. As três linhas que nunca se digitam

Cada uma apaga algo sem desfazer.

| Comando | O que apaga |
|---|---|
| git push --force | commits do GitHub que você não tem |
| git reset --hard | todas as alterações não commitadas |
| git clean -fd | arquivos e pastas não rastreados (não vão para a lixeira) |

Pergunta antes de qualquer comando com --force, --hard ou -fd:
"Isto pode apagar algo que nunca foi enviado ao GitHub?"
Se sim ou "não sei": pare, rode `git status` e `git log --oneline -5`.

O que está no GitHub se recupera. O que só existe no disco, não.

## 10. Máquina nova

O que viaja no clone: histórico, arquivos, `tools/hooks/pre-commit`,
`.gitattributes`.
O que NÃO viaja: `.gitconfig` global, credencial do GitHub, `core.hooksPath`
(config local).

Depois do clone:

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

## 11. Antes de commit que toca o site publicado

Ver AGENTS.md seção 10. Resumo: data/versão replicada em todos os lugares,
og-image coerente, rodapé correto nas duas telas, bump no mesmo commit,
repertorio.json igual ao do repo karaoke.

Prova de deploy: o rodapé de pedidos.html e mesa.html mostra
`html DD/MM, HH:MM · base.css vN · tokens.css vN · app.css vN · fila.js vN`.
Print sem essa linha não prova versão.