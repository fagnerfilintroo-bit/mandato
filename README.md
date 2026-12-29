# Mandato

Jogo de estratégia e simulador político brasileiro: governe o país ano a ano
lidando com Congresso, coalizão, orçamento, economia, federação, imprensa,
crises e eleições — em regimes que vão do presidencialismo e parlamentarismo
à monarquia, aristocracia e ditadura, cada um com suas próprias regras.

## O que tem no jogo

- **Modo História** lúdico e **Modo Livre** simulador total. Na História, o
  **Sr. Mister** (narrador, a razão) e um **vice histórico** — Imperador,
  Visionário ou Princesa (a emoção) — aconselham em falas curtas tipo
  quadrinho, chamando você pelo nome e título que escolheu, com seu boneco
  personalizável (cor, sexo e vestimenta) na tela. Cada decisão importante
  empurra um dos **4 meios** (Construtor, Negociador, Pulso Firme,
  Visionário); o clímax do 3º ano cobra do caminho e há **4 finais** sem
  final certo: Legado, Vitória amarga, Queda honrosa e Colapso.
- **Autonomia (v21)**: a primeira tela é o **globo**. Na posse você assina
  uma **agenda de 3 promessas** em frase do povo, cobradas pelo jornal, pela
  rede social, pelo clímax, pela eleição e pelo final — com selos visíveis
  na mesa. O botão **Tomar iniciativa** gasta **capital político** escasso
  (começa com 3, +1 por semestre, teto 4) em obra da agenda, governadores,
  coalizão, troca de ministro, pronunciamento, visita, acordo com país e
  PEC da agenda; preparar o terreno muda a decisão pesada futura, e toda
  iniciativa boa cria um problema novo. Os problemas **não vêm sempre na
  mesma ordem**: nascem das suas atitudes (promessa, descuido, preparo).
  O Sr. Mister faz um **tour por todos os sistemas** (pulável e revisível):
  ele fala do sistema, o botão certo **brilha na tela** e tocar no brilho
  **abre o sistema de verdade** numa sessão de imersão guiada (tempo parado,
  só olhar — gastar e decidir fica para o mandato),
  nenhum sistema fica travado esperando ano passar, e entre cenas de
  decisão há **respiro mínimo de 90 segundos reais**, em qualquer
  velocidade — o tempo do jogo continua correndo. A **Sala de Planejamento**
  (botão na mesa) pausa o tempo pelo tempo que o jogador quiser para
  arrumar a casa — agenda, iniciativa, orçamento, Congresso, gabinete,
  cidade e globo — sem custo e sem decisão saltando lá dentro; ao sair
  pelo botão, o jogo retoma e o respiro de 90s segue valendo.
- **Federação de verdade**: 27 estados com governadores, eleições por estado
  e distribuição de cadeiras.
- **Economia calibrada no Brasil**: orçamento em % do PIB, tributos,
  Banco Central, STF, arcabouço fiscal, comércio exterior e setores do PIB.
- **PEC em texto livre**: escreva a proposta e o jogo interpreta o tema e a
  direção, prevê os votos e vota nas duas casas.
- **Sociedade viva**: demografia, grupos sociais, imprensa com viés, redes
  sociais, personagens com ambição e memória — e o Sr. Mister mostrando o peso
  das suas decisões.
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
- **Ritmo**: controle de velocidade do tempo de volta à Mesa —
  pausar, 1x (1 dia por vez), 7x (1 semana por vez), 30x (1 mês por
  vez) e botão "⏭ Evento", que avança até o próximo evento ou o fim
  do ano. Eventos e decisões continuam pausando o avanço; no máximo
  4 eventos agendados por ano, além do espaçamento mínimo já existente.
- **Balanceamento fiscal**: as opções de eventos aleatórios (nacionais,
  estaduais, geopolíticos e problemas de fim de ano) passaram a custar
  **65% do valor original** em bilhões (ex.: 20 → 13 bi, 14 → 9,1 bi,
  10 → 6,5 bi), com o custo atualizado no rótulo de cada opção. A
  economia calibrada (orçamento em % do PIB, tributos e dívida) não
  foi alterada.
- **Polimento, onboarding e eventos**: sem dependência do Google Fonts
  (fontes do sistema, funciona offline), transições suaves, jornal de fim
  de ano com cara de jornal e números-chave animando ao mudar. Jogador
  novo começa com o Modo Aprendiz ligado e metas curtas do primeiro ano
  visíveis (aprovar uma lei, manter a popularidade, fechar o ano). A fila
  de fim de ano ficou organizada: decisões primeiro, balanço e jornal por
  último, com indicador do que vem depois e custo imediato visível em
  cada opção de evento. O botão "⏭ Evento" para só no que exige decisão,
  e o tempo retoma sozinho quando a fila esvazia.
- **Correção de rolagem na criação**: selecionar características do
  jogador (perfil, origem, vertente, bandeiras, partido e dificuldade)
  não joga mais a tela de volta ao topo a cada escolha; a posição de
  rolagem é preservada. Na Mesa de comando, a janela continua travada
  como antes.
- **Arte 3D**: pacote de imagens 3D no estilo verde/dourado — capa na
  tela inicial, plenário na aba Congresso, Seu Pombo 3D nos painéis do
  Pombo e urna nas telas de eleição/apuração. As imagens vão otimizadas
  e embutidas em `arte.js` (o envio pelo conector do GitHub não aceita
  arquivos binários), com carregamento preguiçoso e cache offline.
- **Mapa 3D elegante, cidade viva e animações**: zoom em três escalas
  (🌎 Brasil → 🗺️ Estado → 🏙️ Cidade) com câmera suave, luz dourada
  pulsando nas capitais, vinheta e bordas douradas no relevo 3D. Na
  capital de cada estado abre a **cidade viva** em maquete isométrica
  (prédios, ruas, praça, rio e ponte): a altura dos prédios e as
  janelas acesas refletem os indicadores e o humor do povo, e crise
  (humor < 35) enche a praça de protesto. O jogador constrói em lotes
  (5×4) **escola, hospital, moradia, mercado, parque e indústria**,
  pode **mover** (0,5 bi) e **demolir** (1 bi), sempre com **previsão
  do efeito antes de construir**. A posição importa:
  - Escola perto da moradia: até **+3,5 de educação** do estado (SP);
    longe, rende ~30–65% disso. Hospital idem em saúde, e perde
    metade do efeito colado numa indústria.
  - Indústria perto das casas: emprego e indústria sobem, mas
    **saúde −1,6, humor −1,6 e popularidade −0,5**; longe, o dano
    cai para o meio ambiente.
  - Mercado bem distribuído (longe de outro mercado e perto da
    moradia) sobe a assistência (**menos fome**); repetido no mesmo
    bairro rende metade.
  - Parque no centro: **popularidade +0,6** e humor +1, com
    manutenção maior. Moradia perto de parque/mercado rende mais
    humor e assistência; colada na indústria, derruba humor e saúde.
  - Custos escalam com a população do estado (escola de ~3,6 bi num
    estado pequeno a 10,8 bi em SP; indústria até 16,2 bi) e as obras
    do jogador cobram **manutenção anual** (0,10–0,35 bi por prédio)
    na virada do ano. Os efeitos alimentam os indicadores reais
    (educação/saúde do estado e nacionais, humor, popularidade,
    assistência, desemprego, indústria, meio ambiente) — e a
    popularidade volta na eleição. A cidade entra no save.
  - Animações: parallax leve na capa, Seu Pombo entrando com pulinho
    ao comentar (e flutuando de leve), transições de modal, jornal
    abrindo como papel e confete dourado ao vencer a apuração —
    tudo respeitando `prefers-reduced-motion`.
- **Reforma da tela principal (cidade viva em foco)**: mapa/cidade
  ocupando a tela, topo só com data, 3 indicadores (economia, caixa,
  popularidade) e velocidade; ferramentas na barra inferior
  (Política, Orçamento, Gabinete, Congresso, Mundo) e o resto no menu
  **Mais** (Notícias, Códice, Economia, Elenco e todas as abas) — nada
  foi removido, tudo a 1–2 toques. Camadas do mapa atrás do botão
  "Camadas". Avisos (efeito da decisão, redes sociais, "o que fazer
  agora") aparecem um de cada vez, podem ser tocados e somem, sem
  empilhar sobre o mapa. No zoom **Cidade**, a capital vira tela
  cheia tipo Sims: gente andando nas ruas, crianças de mochila indo
  para a escola, trabalhadores para a indústria, fila no hospital
  quando a saúde cai, praça cheia ou em protesto conforme o humor,
  mercado fechado e comida cara em crise, idosos na praça e faixa de
  demografia (fecundidade, 65+, idade mediana) — tudo ligado aos
  indicadores reais, leve no celular e respeitando
  `prefers-reduced-motion`. Construir/mover/demolir destaca o lote com
  anel animado e decidir faz o mapa pulsar: a consequência aparece no
  povo, não só no texto. O botão "Continuar jogo salvo" voltou à tela
  inicial.
- **Correção de enquadramento da cidade no celular**: a maquete
  agora cabe inteira na largura em retrato (sem corte lateral),
  título e botões de construção aparecem por inteiro (quebram de
  linha em vez de vazar) e o palco preenche a área entre o topo e
  a barra inferior, sem o vazio desproporcional embaixo.
- **Mapa novo em relevo 3D elegante**: o mapa plano pastel da Mesa
  foi substituído pelo relevo 3D em canvas como padrão — estados com
  altura e profundidade, sombra projetada, bordas douradas
  brilhantes, gradiente de luz de fim de tarde, textura sutil,
  oceano profundo sem grade, luzes nas capitais e medalhões com as
  siglas. Cores ricas por região (verde, dourado, laranja, marrom) e
  camadas aprofundadas/saturadas, sem tons pastel chapados. Estados
  continuam clicáveis (topo, laterais e proximidade do rótulo),
  camadas e zoom Brasil/Estado/Cidade preservados, mapa preenchendo
  a área útil no celular sem corte lateral e card de imprensa
  compacto, sem cobrir o mapa de forma permanente.
- **Mapa realista e cidade real em tela cheia**: o mapa ganhou os
  países vizinhos da América do Sul em silhuetas discretas (Venezuela,
  Colômbia, Peru, Bolívia, Paraguai, Argentina, Uruguai, Guianas,
  Equador e Chile) e mar com profundidade, plataforma costeira,
  espuma na costa e reflexo do sol no Atlântico — o Brasil segue
  protagonista em relevo dourado. A cidade virou uma cidade densa em
  retrato ocupando a tela toda do celular: muitos prédios variados,
  ruas com carros, avenida, rio e ponte, árvores, escola/hospital/
  mercado/indústria reconhecíveis e gente vivendo (crianças para a
  escola, fila no hospital, praça, protesto em crise). Os lotes de
  construção ficam integrados à cidade, a posição continua importando
  com os mesmos custos/efeitos/previsão, e título/botões não cortam
  nas laterais em nenhuma largura.
- **Pacote satélite (globo, mapa neon, jornal e cidade de cima)**:
  novo nível de zoom **Mundo** na tela principal — globo 3D girando
  (arraste para girar), Brasil em destaque, rotas comerciais em arco
  e países parceiros clicáveis: tocar num país abre as opções de
  negociação (livre comércio, parceria, investimento, tecnologia,
  missão comercial) com as mesmas ações e dados da aba Mundo, que
  continua existindo. O zoom Brasil virou mapa tipo satélite —
  terreno por bioma (Amazônia verde, cerrado dourado), rios, nuvens
  e vizinhos — com os estados em véu de cor neon translúcida e
  bordas luminosas: dá para ver o território e a divisão ao mesmo
  tempo; camadas, clique e siglas preservados. O **Jornal da
  República** ganhou cara de jornal impresso: foto de capa com
  legenda, manchete clássica, colunas e rodapé com código de barras.
  A cidade agora é vista de cima, tipo satélite: telhados,
  quarteirões, avenidas com carros, rio e ponte, escola com quadra,
  hospital com cruz, mercado, indústria e gente vivendo ligada aos
  indicadores, com os mesmos lotes, custos, efeitos e previsão.
  Saves antigos continuam valendo (Mundo é um zoom novo, sem mudar
  os valores existentes).
- **Correções de ritmo e painéis**: o tempo fica pausado enquanto você
  lê — tutorial e metas, escolha do vice, decisões, painel aberto e
  card de negociação do globo não consomem dias; ao fechar, o relógio
  volta a correr (a pausa manual continua mandando). Um painel por
  vez: abrir uma ferramenta ou trocar de zoom fecha o anterior, o
  fechar está sempre visível e continuar a partida abre limpo, sem
  painel cobrindo a tela. A fileira de zoom (Camadas, Mundo, Brasil,
  Estado, Cidade) cabe inteira na tela do celular, sem rolagem
  lateral. O card "Efeito da sua decisão" ficou discreto no canto,
  some rápido ou ao tocar. O menu Mais perdeu os duplicados e traz
  Notícias direto no topo. De quebra: véu neon mais translúcido (o
  terreno satélite aparece mais), cidade inicial mais densa e
  rótulos das Guianas sem sobreposição no celular.
- **Sr. Mister, vice histórico e enredo**: o narrador virou o Sr. Mister
  (rosto 3D, falas curtas tipo quadrinho, chama você pelo nome com o
  tratamento certo) e o vice do Modo História é um personagem
  histórico com personalidade e efeito próprio — D. Pedro II, JK,
  Princesa Isabel, Dandara, Zumbi, Sócrates, Hobbes ou Rousseau. O
  boneco do presidente é montado por você (sexo, cor da pele, cabelo,
  vestimenta e detalhe) e aparece na mesa, nas decisões e nos finais.
  A criação ficou curta (boneco, nome, vice) e o primeiro dilema cai
  na sua mão em segundos. Na História, cada decisão é uma cena
  narrada pelo Sr. Mister e pelo vice, com opções simples de tocar e
  os números escondidos em "Ver detalhes"; o Modo Livre continua
  simulador total, com tudo liberado e os números na tela. Cada
  decisão empurra um dos quatro meios (Construtor, Negociador, Pulso
  Firme, Visionário), o clímax do terceiro ano cobra do caminho
  escolhido e há quatro finais — Legado, Vitória amarga, Queda
  honrosa e Colapso — sem final certo, só consequência. No fim de
  cada mês o Sr. Mister deixa um gancho para o próximo. Saves antigos
  continuam valendo.

- **Correções do especialista (ciência política)**: a eleição agora
  converte governo em voto — aprovação, economia e escândalo pesam de
  verdade, com vantagem de incumbente; presidente bem avaliado de
  partido pequeno vai ao segundo turno, e governo mal avaliado perde.
  A coalizão vota junta: cada bancada entrega uma fração dos votos
  conforme pauta, relação e disciplina, e liberar emendas é o
  instrumento constitucional de governabilidade (sem escândalo
  automático; comprar voto rende menos que governar com a base).
  Caixa negativo cobra preço progressivo — ágio na dívida,
  credibilidade, elite, inflação e pressão no Copom — sem travar o
  jogo. A previsão até dezembro mostra a base certa (hoje → dezembro,
  sem e com a escolha) e os ministros têm o mesmo nome em todas as
  telas. Sr. Mister e vice leem o sentido real da decisão: abrir
  investigação contra o próprio padrinho não gera mais fala invertida.
  Nada disso adiciona botão nem leitura nova para o jogador.

- **Fluxo natural (2026-12-27)**: o tempo corre na velocidade
  escolhida e aviso nenhum trava o jogo. Reação, efeito, conquista,
  boletim e alerta aparecem um de cada vez, sem empilhar, e saem de
  cena sozinhos (toque dispensa); o resto fica em Notícias/feed, sob
  demanda. Painel aberto só desacelera o relógio. Quem pausa o país é
  só a **decisão importante** — e ela agora é rara e espaçada (na
  História, cerca de 4 por ano), porque decisão comum não pesa. Cada
  cena de escolha é um momento produzido: Sr. Mister, vice e você no
  palco, fundo pelo tema e a **balança do peso** antes de assinar —
  decisão leve, pesada ou histórica, quem sente primeiro, quanto dura
  e se tem volta, em linguagem simples (números em Ver detalhes). Ao
  escolher, a consequência aparece e o tempo retoma sozinho. A rede
  social segue como termômetro do povo, um post por vez, sem competir
  com a decisão. Vale para História e Livre.

- **Peso que ensina certo + virada sem pilha (2026-12-27)**: a
  classificação da balança foi auditada em todas as decisões e
  refeita na origem — apagão é energia (não saúde), facção e
  arcabouço estourado são decisões pesadas, pauta de costumes
  mostra o custo na base antes de assinar. Na virada de ano,
  balanço, jornal e avisos não empilham mais sobre a decisão:
  ficam sob demanda em Notícias e povo, e decisões extras da
  virada chegam espaçadas nos dias seguintes, para agir entre
  uma e outra.

## Correções "o que cansa o Zé" (2026-12-27)

Teste como leigo fechou 2026 com 33 apertos de "Próximo": o boletim
mensal/Copom saiu da fila na História (fica sob demanda em Notícias
e povo; no Livre segue na fila) e o gancho de mês só aparece quando
há contexto real. O Sr. Mister ensina a agir rumo ao objetivo curto,
apontando onde tocar, com o botão certo pulsando na barra. A decisão
cabe na tela do celular (palco + 3 opções sem rolagem), as falas do
Sr. Mister e do vice giram sem repetir na tela nem em decisões
seguidas, as frases literais de "peso × coração" saíram (fica
subentendido), criação e escolha de vice ficaram mais curtas e o
jornal de fim de ano na História abre lúdico: manchete, foto e fala
curta do Sr. Mister primeiro, colunas e números sob demanda.

## O ciclo fecha (2026-12-27, v20)

Teste jogando até o fim mostrou que nenhuma partida chegava a um dos
4 finais: perder a eleição de 2030 virava oposição infinita, a
História era quase impossível de vencer só decidindo e golpe
encerrava sem a cena de Colapso. Correções, só na História (Livre
intacto): derrota eleitoral fecha o enredo com final calculado pelo
caminho (Queda honrosa, Vitória amarga ou Colapso — os atos 2 e 3
são a recompensa de se reeleger); largada menos punida, plano do
Heitor com efeito real na primeira decisão e dividendo anual de
governar bem, para o leigo vencer decidindo bem sem dominar
ferramentas; golpe, revolta, calote e demais fins internos caem na
cena de Colapso com o legado registrado. Os beats roteirizados dos
atos (Cerco, Congresso, Grande Crise, Noite do Planalto) nunca mais
se perdem nas filas de ritmo/virada. Cache `mandato-v20`.

## Direitos autorais

© 2026 Fagner Filintro Marinho da Silva / C.B Book Studio. Todos os
direitos reservados. O Mandato é uma obra de Fagner Filintro, publicada
pelo C.B Book Studio. Jogar pelo link oficial e compartilhar esse link
é permitido; copiar, redistribuir, modificar ou usar comercialmente o
código, os textos, os personagens ou as artes exige autorização escrita
do autor. O código estar visível neste repositório não concede nenhuma
licença de uso. Veja o arquivo [LICENSE](LICENSE).
