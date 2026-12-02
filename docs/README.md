# BullaAcoustic — site e app de pedidos ao vivo

Site institucional e aplicativo de fila de pedidos para shows de voz e violão.
Publicado em **https://guilhermebulla.github.io** — a branch `main` é o site no ar.

Não existe build, bundler ou `npm install`. O GitHub Pages serve os arquivos como
estão. Editar o arquivo e commitar é o deploy.

## Páginas

| Arquivo | Endereço | Função |
|---|---|---|
| `index.html` | `/` | Portfólio: apresentação, formação, diferenciais, contato |
| `repertorio.html` | `/repertorio.html` | Repertório navegável; consome `repertorio.json` |
| `conecte-se.html` | `/conecte-se.html` | Destino do QR impresso. O primeiro botão abre o app |
| `pedidos.html` | `/pedidos.html` | App do convidado. Sem login |
| `mesa.html` | `/mesa.html` | App do músico. Login por e-mail e senha |

## O app de pedidos

O convidado aponta a câmera para o QR, escolhe uma música e acompanha a posição
na fila. O músico opera a fila ao vivo pelo celular, no palco. Não é player: o
músico canta.

```
QR impresso → conecte-se.html → pedidos.html → Firestore → mesa.html
```

- Dados no Firestore, projeto `bulla-pedidos`, região `southamerica-east1`.
- `fila.js` é o módulo compartilhado pelas duas telas: ordenação da fila,
  normalização de texto, escape e a configuração do Firebase.
- `base.css` traz os tokens de cor e a estrutura. `app.css` é exclusivo das duas
  telas do app e consome só esses tokens.

## Documentação

Toda a documentação técnica vive em [`docs/`](docs/). Comece por
[`docs/ARQUITETURA.md`](docs/ARQUITETURA.md), que descreve o estado do código e
as decisões fechadas. A fila de trabalho está em
[`docs/PENDENCIAS.md`](docs/PENDENCIAS.md).

Instruções para agentes de IA estão em [`AGENTS.md`](AGENTS.md).

## Sobre a chave do Firebase

A `apiKey` em `fila.js` é pública por design. Todo site que usa Firebase expõe
essa chave no cliente. O que protege o projeto é a restrição de domínio nas
credenciais do Google Cloud e as Rules do Firestore — não o sigilo da chave.
Não trate a presença dela como vazamento, nem tente movê-la para variável de
ambiente: não existe servidor para guardá-la.

## Publicação

Commit na `main`. O Pages publica em segundos. Cada arquivo de estilo e de
script declara a própria versão, e o rodapé das duas telas do app exibe essas
versões — é assim que se verifica qual build chegou ao aparelho.

---

Guilherme Bulla · voz e violão · [youtube.com/MrGuilhermeBulla](https://youtube.com/MrGuilhermeBulla)