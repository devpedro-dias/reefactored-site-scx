# Guia do projeto — Saltmere

> ProfitizeBuild · guia da template Saltmere (salvar como `CLAUDE.md` ou `AGENTS.md` no projeto que usar a template; se já houver um, acrescentar como seção).
> Licença: usar nos projetos próprios e de clientes; não revender nem publicar.

Landing page da Saltmere, uma agência de cargas fictícia (frete marítimo, aéreo e rodoviário, desembaraço e armazenagem, para quem importa e exporta). Vite sem framework, GSAP, Lenis, WebGL2 escrito à mão e a Instrument Sans pelo Fontsource. **O site é a agência vista do alto: o mar vivo, com um navio atravessando, fica preso atrás da página; na abertura, um avião cargueiro passa rente à câmera e o nome gigante aparece por onde ele passou, e o cursor desfaz as letras como espuma. Depois, fotos de cinema de tela inteira: a ponte de comando com o filme na tela do tablet, as operações em capítulos que sobem uma por cima da outra, os serviços com o mesmo efeito do cursor, a equipe em preto e branco, e o rodapé com a palavra de novo num mar de noite.** O código já vem pronto em `arquivos/src/`, a página no `arquivos/index.html` e as imagens em `arquivos/public/`: o trabalho é montar, conferir e, depois, personalizar. A régua é site de premiação: se algo parece "ok", ainda não está pronto.

## Arquitetura
- **Os dados num arquivo só, as seções uma por arquivo.** Todos os textos e dados da marca estão em `src/config.js` (`MARCA`, `SOBRE`, `TELA`, `FOCO`, `CASES`, `SERVICOS`, `EQUIPE`, `CONTATO`, `RODAPE`). O `index.html` só tem o `<head>`, o mar (a foto e o canvas, presos atrás da página) e a ordem das seções; o plugin `secoes` do `vite.config.js`, no dev e no build:
  - troca cada `<!-- @secao nome -->` por `src/secoes/<nome>.html`;
  - troca cada `<!-- @lista nome -->` por uma lista montada do `config.js` (`destinos`, `foco-textos`, `foco-numeros`, `cases`, `servicos`, `pessoas`, `rodape-pagina`, `rodape-redes`); as operações saem do modelo `src/secoes/operacao.html`, repetido para cada item de `CASES`;
  - embute o símbolo em `<!-- @svg simbolo -->` (`src/marca/simbolo.svg`);
  - preenche os campos `%marca:campo%`, `%texto:GRUPO.campo%`, `%linhas:GRUPO.campo%` (uma lista de linhas, cada uma num corte), `%letras:GRUPO.campo%` (a palavra com uma letra por `span`, que o WebGL mede) e `%mailto:GRUPO.campo%`.

  Ordem: `filtros` (os filtros SVG do grão), o mar, `topo` (o botão de cotação) e, dentro do `<main>`, `hero`, `agencia`, `tela` (o cockpit), `foco` (o método, num capítulo), as operações (um `article.capitulo.case` cada), `servicos` e `equipe` (capítulos); fora do `<main>`, `rodape` e `filme` (o `<dialog>`), e o ladrilho do grão por cima de tudo.
- **O CSS é uma folha só**, `src/estilo/site.css` (por `@import`: `fontes.css` (a fonte), `base.css` (tokens, base e as peças comuns: rótulo, corte, capítulo, grão, botão de cotação), `hero.css`, `agencia.css` (a agência, o cockpit e o método), `cases.css`, `servicos.css`, `equipe.css`, `rodape.css` e `filme.css`), ligada por `<link>` no `<head>`. Antes dela, inline: o script que marca `js`, `abrindo`, `reduzido`, `toque` e o modo do grão (`filtros-on` ou `grao-mascara`), o fundo da primeira pintura e o preload da fonte e da foto do mar. Nunca importe CSS pelo JS: no dev do Vite ele chega depois dos módulos e a página pinta crua por um instante a cada recarregamento.
- **Módulos**:

  | arquivo | o que faz |
  |---|---|
  | `src/main.js` | liga tudo, na ordem: rolagem, hero, capítulos, entradas de texto, filme, cockpit, operações, serviços, equipe e rodapé |
  | `src/config.js` | os textos e os dados da marca, e as fotos do cockpit com as medidas do vidro |
  | `src/motion/rolagem.js` | Lenis na roda e no trackpad, ligado ao ScrollTrigger do GSAP; as âncoras |
  | `src/motion/hero.js` | a hero: cria o mar, faz a abertura pela passada do avião (cada peça sobe quando a cauda passa por ela, no relógio do avião), leva a palavra com a rolagem, escurece o mar até a agência e para o mar quando a primeira operação cobre a tela. Os números estão no cabeçalho |
  | `src/motion/capitulos.js` | os capítulos: mede a altura de cada seção (`--alto`, para o `sticky`) e faz a de baixo recuar e escurecer enquanto a seguinte sobe |
  | `src/motion/revela.js` | as entradas de texto: parágrafos grandes linha por linha, rótulos e listas de dentro do corte, uma vez, a ~84% da tela |
  | `src/motion/tela.js` | o cockpit: a cena presa, a câmera entrando, a tela ligando (`LIGA_EM`), o rótulo que segue o cursor, o clique e o teclado que abrem o filme, a versão sem WebGL e o `?cockpit=` |
  | `src/motion/filme.js` | o filme: as fotos em sequência com o nome e o zoom, a barra, pausar (e o espaço), tela cheia, Esc e o foco de volta |
  | `src/motion/cases.js` | as operações: a foto subindo por cima da anterior com paralaxe, o destino letra por letra, os dados do pé; no celular, o nome cabe na largura |
  | `src/motion/servicos.js` | os serviços: as letras entrando girando e, no computador, o motor do mar (com a foto da névoa) assumindo as palavras |
  | `src/motion/equipe.js` | a equipe: a foto respira com a rolagem (as fichas abrem no hover, pelo CSS) |
  | `src/motion/rodape.js` | o rodapé: a palavra no mar de noite com o efeito do cursor, o navio e o avião lá no alto, a palavra crescendo do meio na primeira vez, o botão de cotação sumindo |
  | `src/motion/util.js` | peças comuns: `escondeLinhas`/`sobeLinhas` (o corte), `reduzido()`, `toque()`, `cabe()` (o tamanho de letra que faz um texto caber numa largura), `aoMudarLargura` |
  | `src/gl/mar.js` | o motor do mar (WebGL2), usado pela hero, pelos serviços e pelo rodapé: a foto com swell, nuvens e câmera de cinema; o navio e a esteira; o avião (rente à câmera na abertura, `passaRevelando`, ou pequeno lá no alto); a palavra desenhada a partir das letras do HTML; o rastro do cursor, a névoa e os traços invisíveis. As opções estão no cabeçalho de `criaMar` |
  | `src/gl/tela.js` | o cockpit em WebGL2: a foto e a tela somadas em luz linear, a homografia, a tela ligando, o halo e o grão |
  | `src/gl/homografia.js` | a homografia dos quatro cantos, a inversa e o `matrix3d` do CSS |
  | `src/gl/pecas.js`, `src/gl/pecas-fotos.json` | os desenhos de reserva do navio e do avião; as medidas das fotos recortadas (popa, proa, meia-boca) |
  | `src/gl/gl.js` | o mínimo de WebGL2: contexto, programas, alvos de desenho e o triângulo que cobre a tela |
- **Parâmetro de URL**: `?cockpit=monitor` mostra a outra foto do cockpit guardada em `TELA.cockpits`.

## Design system
- **Cores** (`src/estilo/base.css`, `:root`): `--abismo` (fundo), `--mar`, `--espuma` (texto), `--espuma-2` e `--espuma-3` (texto secundário), `--linha` (fios) e `--sinal`. Os fundos das cenas são variações do abismo, quase pretas e esverdeadas; a cor da página vem das fotos.
- **Um destaque só, e pequeno.** O laranja `--sinal` (o da sinalização dos contêineres) aparece só no foco do teclado, na seleção e num ou outro detalhe. Nunca em bloco, nunca em degradê, nunca uma segunda cor de destaque.
- **Tipo**: Instrument Sans variável, uma família só: 700 na palavra gigante, nos destinos e nos serviços; 600 nos rótulos em caixa alta (`--rotulo`) e nos parágrafos grandes; 500 no texto. A palavra gigante tem o espaçamento fechado (`-.034em`).
- **Escala**: duas unidades. `--u` acompanha a tela (as cenas de tela inteira: hero, operações, serviços, equipe, rodapé); `--su` é a de site (1 px de design é 1 px de verdade a partir de 1280 de largura e encolhe abaixo). Grade de 12 colunas no computador e 4 no celular, com `--margem` e `--vao`. As palavras gigantes (hero, destinos, serviços, rodapé) são calculadas para caber na largura.
- **Peças da linguagem**: o corte (`.corte > span`: o texto sobe de dentro da própria linha); a linha de rótulos de cada seção (`.cabeca`: o número à esquerda, o nome no meio, o lema mais à direita); o grão (`grao-p`, `grao-m`, `grao-g` em todo texto); o capítulo (`.capitulo` com `[data-recua]`, `.sombra` e `[data-desbota]`); o botão de cotação fixo (`.cta-fixo`).
- **Fotos**: stills de cinema (Alexa 65, anamórfica, grão de 35 mm, halação, vinheta), escuras, sem texto e sem marca. A equipe em preto e branco. O estilo comum está em `arquivos/receitas/_estilo.txt`.

## Regras de movimento
- **A ordem da abertura**: nada da hero aparece antes do avião passar por cima; cada peça sobe no relógio do próprio avião (se a máquina engasgar, ela espera). Sem a foto do avião em 2,5 s, a palavra cresce do meio. Com movimento reduzido, tudo já vem pronto.
- **A palavra do WebGL sai do HTML**: o motor mede cada letra (`span.l`) e a linha de base (`i.base`) do texto invisível e desenha no mesmo lugar. Trocou o texto no `config.js`, a palavra se refaz sozinha; a fonte e o tamanho mandam no desenho.
- **Um WebGL por cena e só quando ela está na tela**: o mar da hero para quando a primeira operação cobre a tela; o do rodapé, o dos serviços e o do cockpit ligam e desligam com a visibilidade, e o cockpit desliga com o filme aberto. As fotos do cockpit só baixam depois da abertura, a 60% de tela de distância; o WebGL usa a própria `<img>` da página (uma descarga só).
- **Os capítulos são `sticky` do CSS**: cada seção fica presa, segura um pouco (`--segura`) e a seguinte sobe por cima. Nada de pin do ScrollTrigger (mudaria o comprimento da página) e nada de "parada" que engole o gesto.
- **Os textos entram uma vez**, de dentro do corte, e nunca andam arrastados pela rolagem; o que anda com a rolagem é a palavra da hero, o mar, a câmera do cockpit e o recuo dos capítulos.
- **O efeito do cursor é só com mouse**: no toque, o dedo rola a página. Hover novo vai dentro de `@media (hover: hover) and (pointer: fine)`.
- **Primeira pintura**: a classe `abrindo` segura a rolagem e esconde a palavra de texto enquanto o mar forma as letras; se o JS não subir em 6 s, ela cai sozinha e a página aparece com a palavra em texto.
- `prefers-reduced-motion`: sem a passada do avião, mar e navio parados, sem recuo dos capítulos, sem a respiração da equipe, a lista de destinos e o rótulo do cockpit parados. O grão das letras fica.

## Celular: regras que não se quebram
- **Nunca rolar para o lado.** Se algo vazar, conserte a origem (palavra grande demais, `100vw`, peça que entra pelo lado); `overflow-x: clip` (nunca `hidden`, que quebra o `sticky` dos capítulos) é só a rede de segurança.
- **Alturas em `svh`**, nunca `100vh` nem `dvh`: a barra do Safari some e volta e mudaria o tamanho das cenas no meio da rolagem. Conferir em 390 × 844, 393 × 659 e 375 × 553.
- **Composição própria**: o avião da abertura sobe de baixo para cima; na hero, o símbolo no alto e a chamada no pé, acima do botão de cotação (uma caixa clara fixa embaixo); o cockpit usa o `zoomCelular` da foto, para o tablet não encostar nas bordas; o destino das operações cabe na largura; os serviços ficam com as palavras de texto; a equipe põe o parágrafo em cima e as fichas embaixo da foto; o filme põe os três botões numa linha.
- O WebGL no toque desenha com no máximo 1,2 de densidade de pixel (1,5 no computador): mais que isso pesa e não se vê.
- Alvos de toque de 44 px; nada de hover que esconda informação no celular.

## Como checar
- `npm run build` sem aviso de arquivo faltando.
- `npm run preview` (`http://localhost:4173`): console limpo; o avião passa e a palavra aparece atrás dele; recarregar nunca mostra a página crua.
- Com o mouse: a palavra da hero se desfaz no cursor e se fecha; o navio atravessa com a esteira; o cockpit liga e o rótulo segue o cursor; o filme abre, pausa, fecha no Esc e devolve o foco; as operações sobem uma por cima da outra; o cursor corta as palavras dos serviços; as fichas da equipe abrem sobre cada sócio; o rodapé tem a palavra no mar de noite.
- Navegue por Tab do começo ao fim: tudo o que é clicável aparece com o foco no laranja, na ordem da leitura; o foco na tela do cockpit leva a cena até ela.
- Celular (390 × 844 e 375 × 553) e o `dist/` numa subpasta, com um servidor estático de verdade (o prompt diz como): sem 404 e sem rolagem para o lado.
- Sem GPU (Windows sem aceleração, Android simples, navegador sem janela), o WebGL roda em software: mais lento, mas a hero, o cockpit e os serviços têm de aparecer.
- Em conferência automática (navegador sem janela): espere a abertura acabar (`!window.__mar || (!window.__mar.revela && !window.__mar.estado.aviao)`: sem WebGL o `__mar` não existe; uns 5 s com GPU, até uns 20 s sem GPU) e leve a página com `window.__lenis.scrollTo(y, { immediate: true, force: true })` (com mouse) ou `window.scrollTo(0, y)` (toque), esperando ~1,5 s a cada parada. `window.__mar`, `__marServicos`, `__marRodape` e `__tela` mostram o estado de cada WebGL.

## Personalizar

Vale para qualquer mudança, agora ou depois.

### As três perguntas
1. É a demo, a empresa da pessoa (agente de cargas, despachante, transportadora, operador logístico, trading) ou peças soltas?
2. Que material ela já tem (logo, fotos das operações, foto da equipe, números, rotas, operações com dados, e-mail) e o que falta?
3. O que ela quer manter da demo (o mar com o navio e a palavra que vira espuma, o avião da abertura, o cockpit com o filme, as operações em capítulos, os serviços com o efeito do cursor, a equipe com as fichas)?

### O que muda e onde

Quase tudo é dado: troque no `src/config.js` e o site se refaz (o plugin monta o HTML; a palavra do WebGL se mede de novo).

| o quê | onde | precisa de material novo? |
|---|---|---|
| Nome e palavra gigante | `MARCA.nome` e `MARCA.palavra` (em caixa alta, como aparece; a da hero e a do rodapé), `titulo` e `descricao` (o `<title>` e a descrição do Google), `razao` e `ano` | não. Palavra curta: até ~10 letras a letra fica enorme; mais longa, ela encolhe para caber |
| Logo | `src/marca/simbolo.svg` (uma cor só, com `currentColor`, recortado justo no `viewBox`) e `public/favicon.svg` | o símbolo em SVG |
| Hero | `MARCA.descritor`, `chamada`, `promessa` (duas frases de duas linhas), `cidades`, `cta` | não |
| A agência | `SOBRE.rotulo`, `lema` (duas linhas) e `texto` (um parágrafo de 3 a 5 linhas) | não |
| Cockpit | `TELA.rotulo`, `TELA.botao` e `TELA.destinos` (de 12 a 30 nomes curtos; a lista corre em laço) | não |
| Método e números | `FOCO.textos` (dois parágrafos) e `FOCO.numeros` (de 3 a 5 linhas: rótulo e valor) | os números verdadeiros |
| Operações | `CASES`: cada uma com `id` (o nome da foto), `nome` (o destino gigante), `foco` (o ponto da foto que fica no meio no celular, `"58% 50%"`), `alt` e `dados` (Modal, Rota, Trânsito, Carga); a foto em `public/img/cases/<id>.webp`. `CASES_ROTULO` e `CASES_LINK` | uma foto 16:9 por operação |
| Serviços | `SERVICOS.itens` (de 3 a 6 palavras; a mais comprida decide o tamanho de todas, então palavras de tamanho parecido) | não |
| Equipe | `EQUIPE.texto` e `EQUIPE.pessoas` (nome, cargo, foco, e-mail e `x`: a faixa da largura da foto onde a pessoa está, de 0 a 1); a foto em `public/img/equipe.webp` | a foto da equipe |
| Contato e rodapé | `MARCA.email`, `CONTATO.pergunta`, `RODAPE.pagina` (os links), `MARCA.instagram`, `linkedin` e `whatsapp` (com `#`, aparece só o nome, sem link; apague a linha em `RODAPE.redes` para tirar) | o e-mail e as redes de verdade |
| Cores | `src/estilo/base.css` (`:root`); o fundo inline e o `theme-color` do `index.html`; o branco da palavra no WebGL (`branco` em `criaMar`) | não |
| Fotos | `public/img/` com o mesmo nome e a mesma proporção (ver abaixo) | ver "Material da pessoa" |
| Imagem de compartilhamento | `public/img/og.jpg` (1200 × 630): um print da hero do site novo. No site publicado, troque o `./img/og.jpg` do `og:image` no `index.html` pelo endereço completo da imagem no domínio do site, com o `https://` na frente: as redes só leem endereço completo | não |

### Material da pessoa

As fotos são imagens prontas: mostram uma operação fictícia e não se editam por prompt (não dá para "trocar o navio" de uma foto). Não há vídeo: o mar, o navio, o avião, a esteira e a tela ligada são feitos em código sobre fotos paradas. Para cada peça, do mais simples ao mais trabalhoso (o `arquivos/receitas/LEIA.md` tem os pedidos e os passos):

- **As operações** (`public/img/cases/`, 16:9, ~1672 px de largura, WebP de até ~250 KB):
  1. manter as da demo enquanto as dela não chegam (avise: são operações fictícias, com destinos que ela talvez não atenda);
  2. **com fotos reais** (o melhor caminho: mostra a operação de verdade, com autorização do cliente): largas, sem texto queimado, escuras ou ao entardecer (o destino entra em branco por cima, no alto), com o assunto onde o `foco` diz;
  3. gerar com as receitas de `arquivos/receitas/operacoes/`, trocando o assunto pelo da rota dela.
- **O mar** (`public/img/mar.webp`): a base da hero e do rodapé. Serve qualquer mar aberto visto de cima, escuro, sem barco, sem terra e sem espuma grossa (a espuma, a esteira e o navio vêm do código). A da demo é genérica: dá para manter.
- **O cockpit** (`public/img/cockpit/`): a ponte de comando com a tela **apagada**. A da demo é genérica (a ponte de um porta-contêineres) e pode ficar. Foto nova só com os cantos do vidro medidos (`arquivos/fonte/cockpit/cantos.mjs` e `prepara.mjs`, explicados no `LEIA.md`): sem isso, a imagem flutua fora do vidro.
- **A equipe** (`public/img/equipe.webp`, 16:9): uma foto real dos sócios ou do time, lado a lado, com espaço acima das cabeças (no computador, as fichas abrem ali), em preto e branco. Depois, acerte o `x` de cada pessoa.
- **O navio e o avião** (`public/img/navio.webp`, `aviao.webp`): genéricos, vistos de cima e recortados; mantenha. Para trocar: a receita num fundo magenta e `arquivos/fonte/pecas/prepara-pecas.mjs`, que recorta e mede o casco.
- **Os serviços** (`public/img/servicos.webp`) e **a proa** da tela (`public/img/tela/proa.webp`): genéricas; mantenha ou gere pela receita.

### Regras ao trocar
- Nada de dado inventado como se fosse da pessoa: os números (21.400 TEUs, 3.150 toneladas, 64 países, 99,6%, "22 destinos · 64 países"), "cotação em 24 horas", as operações e os dados delas, a equipe (nomes, história, e-mails, "2011"), as cidades, a razão social e o e-mail são da demo. O que ela não mandou fica `[preencher]` (nunca na palavra gigante, nos destinos gigantes nem no `h1`).
- Mantenha o que dá o efeito: a palavra gigante curta; os destinos das operações curtos (são gigantes: "Buenos Aires" encolhe a letra); as palavras dos serviços de tamanho parecido; as fotos escuras e de cinema (o texto branco fica por cima); a tela do cockpit apagada na foto.
- O `alt` de cada foto descreve a foto nova.
- O e-mail de exemplo (`.exemplo`) não recebe nada: troque antes de publicar e diga isso à pessoa.
- Termine com a lista do que ainda é da demo: fotos, números, rotas, operações, equipe, cidades, razão social e contatos.

## Checklist (para a pessoa)

- Crie uma pasta vazia e coloque nela a pasta arquivos/ e o guia, salvo como CLAUDE.md (Claude Code) ou AGENTS.md (Codex e outros).
- Abra a pasta no Claude Code ou no Codex, cole o prompt inteiro e responda às perguntas: montar a demo, fazer o site da sua empresa ou usar só algumas peças.
- Deixe a IA trabalhar até o fim: ela instala tudo sozinha e monta a demo primeiro. Se ela parar no meio, escreva "continue".
- Peça "abre o site para eu ver" e abra o link que ela mostrar (algo como localhost:5173).
- Veja o avião passar rente à câmera e o nome aparecer atrás dele; depois passe o mouse pela palavra gigante: ela se desfaz em espuma e se fecha de novo, enquanto o navio cruza o mar.
- Role devagar: o mar escurece, a câmera entra na ponte de comando e a tela do tablet liga com as rotas; clique nela para abrir o filme das operações.
- Continue rolando: cada operação sobe por cima da anterior com o destino em letras gigantes; nos serviços, o mouse corta as palavras, e na equipe a ficha de cada sócio abre sobre a cabeça dele.
- Abra o mesmo link no celular (ou peça à IA um print no tamanho de celular) e confira que nada fica cortado nem escorrega para o lado.
- Peça para trocar nome, textos, rotas, operações, números, equipe e contatos pelos seus; a IA segue a seção "Personalizar" do guia e diz o que ainda é da demo.
- As fotos (o mar, as operações, o cockpit, a equipe, o navio e o avião) são da demo: use fotos das suas operações ou gere novas com as receitas da pasta arquivos/receitas/, e a IA aplica no lugar certo.
- Para publicar, peça "gera a versão final" e suba a pasta dist/ na sua hospedagem (Vercel, Netlify, Hostinger ou outra). Antes, troque o e-mail de exemplo pelo seu.

## Arquivos

- `saltmere-arquivos.zip` (7,3 MB): pedir o link novo com `abrir_meu_item` (slug `saltmere`, parte 2) no MCP do ProfitizeBuild enquanto a assinatura estiver ativa (o link vale 10 minutos). Descompactar em `docs/profitize/templates/saltmere/arquivos/`.
