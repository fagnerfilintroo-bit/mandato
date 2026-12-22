# Mandato

Jogo de estratégia e simulador político brasileiro: governe o país ano a ano
lidando com Congresso, coalizão, orçamento, economia, federação, imprensa,
crises e eleições — em regimes que vão do presidencialismo e parlamentarismo
à monarquia, aristocracia e ditadura, cada um com suas próprias regras.

## O que tem no jogo

- **Modo História** em 3 atos e **Modo Livre** com perfil do líder, fundação
  do partido (nome, sigla, emblema, ideologia e bandeiras) e dificuldade.
- **Federação de verdade**: 27 estados com governadores, eleições por estado
  e distribuição de cadeiras.
- **Economia calibrada no Brasil**: orçamento em % do PIB, tributos,
  Banco Central, STF, arcabouço fiscal, comércio exterior e setores do PIB.
- **PEC em texto livre**: escreva a proposta e o jogo interpreta o tema e a
  direção, prevê os votos e vota nas duas casas.
- **Sociedade viva**: demografia, grupos sociais, imprensa com viés, redes
  sociais, personagens com ambição e memória — e o Seu Pombo comentando as
  consequências das suas decisões.
- **Modo Aprendiz**, com glossário e fatos do Brasil real, tutorial,
  metas, conquistas e epílogos.
- A partida é **salva no navegador** (inclusive autosave contínuo), então dá
  para fechar a aba e continuar depois.

## Como jogar

Abra o `index.html` no navegador — ou, com o GitHub Pages ativado neste
repositório, acesse a página publicada do jogo. Não precisa instalar nada:
é HTML, CSS e JavaScript puros.

Para rodar localmente com o service worker (modo offline/PWA), sirva a pasta
com qualquer servidor estático, por exemplo:

```bash
python3 -m http.server 8000
# depois abra http://localhost:8000
```

## Estrutura dos arquivos

| Arquivo | O que é |
| --- | --- |
| `index.html` | Página principal do jogo |
| `style.css` | Estilos da mesa de comando |
| `app.js` | Primeira parte da lógica do jogo |
| `app-2.js` | Segunda parte da lógica (carregada em seguida, na mesma ordem) |
| `manifest.webmanifest` | Manifesto PWA |
| `sw.js` | Service worker (cache para uso offline) |

## O que mudou nesta atualização

- Publicação da **versão completa** do jogo. A versão anterior neste
  repositório estava truncada (só cerca de 10% do arquivo) e abria em tela
  preta.
- O jogo, que era um único arquivo de ~1 MB, foi **dividido** em
  `index.html`, `style.css`, `app.js` e `app-2.js`, para não cortar de novo
  em uploads e funcionar bem no GitHub Pages.
- Correções rápidas: fim do vazamento horizontal no celular, autosave
  contínuo (a cada 15 segundos e ao fechar/esconder a aba) para não perder o
  ano em andamento, e ajuste da meta de educação, que já nascia cumprida.
