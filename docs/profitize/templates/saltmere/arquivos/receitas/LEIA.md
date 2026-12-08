# Receitas das imagens da Saltmere

Todas as fotos da demo saíram de um gerador de imagem, um pedido por foto. O resto é feito em código: o mar que
balança, a esteira do navio, a névoa do cursor, a passada do avião na abertura, a tela do cockpit ligada, o grão das
letras e o grão de filme. Cada pedido está nesta pasta, em inglês (é como os geradores respondem melhor), com o estilo
comum já na frente.

Para uma agência de verdade, o melhor são **fotos das operações dela** (com autorização dos clientes): gerar serve para
quem ainda não tem as fotos, ou para as peças que ninguém fotografa (o mar visto de cima, o navio e o avião recortados).

## Antes de tudo

- **O estilo comum** está em `_estilo.txt` (still de cinema, Alexa 65 com lente anamórfica, grão de 35 mm, halação,
  vinheta, sem texto e sem marca nenhuma). Ele já vem na frente de cada pedido: é o que deixa as fotos da mesma família.
  Pedido novo, cole o estilo e depois o assunto.
- **Qualquer gerador serve**: GPT Image, Nano Banana Pro, Seedream, Midjourney. Peça o maior tamanho 16:9 que ele der
  (de 1600 a 2800 px de largura). Custa de alguns centavos a uns poucos reais por foto, conforme a ferramenta.
- **Confira cada foto de perto**: o gerador às vezes escreve um nome no casco, num contêiner ou no avião. Peça uma
  edição da mesma foto ("remove the lettering on the hull, keep everything else exactly the same").
- **Para a página**, converta em WebP com a largura e o nome da demo (a IA faz com o sharp:
  `npm install -E -D sharp@0.35.5` e um `sharp(entrada).resize(1672).webp({ quality: 84 })`). Acima de ~250 KB por
  foto, a qualidade está alta demais.

## As fotos

| Arquivo da página | Receita | Onde aparece | O que não pode faltar |
|---|---|---|---|
| `public/img/mar.webp` | `mar.txt` | o mar da hero e do rodapé | visto de cima, escuro, sem barco, sem terra e sem espuma grossa no meio (a espuma e o navio vêm do código); uma faixa de reflexo do sol na diagonal |
| `public/img/tela/proa.webp` | `proa.txt` | o filme na tela do cockpit e a primeira cena do filme em tela cheia | a proa do navio levantando espuma, vista de um drone; a água perto da proa é a que o código faz correr |
| `public/img/cockpit/tablet.webp` | `cockpit-tablet.txt` | o cockpit das rotas (a ponte de comando com o tablet num braço) | a tela **apagada**, de frente, inteira e no meio da foto (abaixo, "O cockpit") |
| `public/img/cockpit/monitor.webp` | `cockpit-monitor.txt` | a outra versão do cockpit, guardada (`?cockpit=monitor`) | idem |
| `public/img/cases/<id>.webp` | `operacoes/<id>.txt` | uma por operação (roterda, miami, santiago, xangai, pecem) | o modal da operação na foto (navio, avião, caminhão, porto, carga de projeto); o assunto onde o `foco` do `CASES` do `src/config.js` diz |
| `public/img/servicos.webp` | `servicos.txt` | o fundo das palavras gigantes dos serviços | escuro, com névoa e pouca coisa no meio: as palavras brancas ficam por cima |
| `public/img/equipe.webp` | `equipe.txt` | os três sócios em preto e branco | três pessoas lado a lado, com espaço em cima (as fichas abrem ali no computador) |
| `public/img/navio.webp` | `navio.txt` | o navio que atravessa o mar | ver "O navio e o avião" |
| `public/img/aviao.webp` | `aviao.txt` | o avião da abertura e do rodapé | idem |

**A foto da equipe**: anote em que faixa da largura cada pessoa está e acerte o `x` de cada uma em `EQUIPE.pessoas` no
`src/config.js` (a ficha abre quando o cursor passa por aquela faixa).

**As operações**: troque o `id` e o `nome` em `CASES` do `src/config.js` e salve a foto como `public/img/cases/<id>.webp`.
O `foco` é o ponto da foto que fica no meio quando o celular corta a foto em pé ("58% 50%" = um pouco à direita).

## O navio e o avião

Vistos de cima, recortados, com o fundo transparente. O pedido pede a peça sozinha num **fundo magenta chapado**
(`#FF00FF`), proa ou nariz para a direita, reta, sem sombra no fundo. O script recorta o magenta, limpa a franja rosa
das bordas, endireita, mede o casco (onde a esteira começa) e grava as peças e as medidas:

1. Salve as fotos em `arquivos/fonte/pecas/` como `navio-a.png`, `aviao-a.png` (outras letras para outras tentativas).
2. Da raiz do projeto: `node arquivos/fonte/pecas/prepara-pecas.mjs navio-a aviao-a` (o primeiro nome é o navio, o
   segundo, o avião). O gerador às vezes devolve dois navios empilhados numa foto: aí `navio-a:baixo` ou `navio-a:cima`
   escolhe qual. Ele grava `public/img/navio.webp`, `public/img/aviao.webp`, `src/gl/pecas-fotos.json` e uma prancha com
   todas as peças recortadas, para conferir e escolher (`arquivos/fonte/pecas/pecas-prancha.jpg`).
3. Sem foto, o site usa os desenhos de `src/gl/pecas.js` (navio e avião desenhados em código).

## O cockpit

A seção das rotas é a foto da ponte de comando de um navio ao anoitecer, e o filme passa na tela de um tablet (ou de um
monitor) da própria foto. O pedido precisa da **tela apagada** (vidro preto brilhante, só com reflexos), de frente para
a câmera, inteira, sem nada na frente, perto do meio da foto: o código acende a tela, soma o reflexo do vidro da foto
por cima da imagem e joga a luz dela no painel.

Para trocar a foto (da raiz do projeto, com o sharp instalado):

1. Salve a foto em `arquivos/fonte/cockpit/<nome>.png`. Abra ampliada e anote os quatro cantos aproximados do vidro
   (superior esquerdo, superior direito, inferior direito, inferior esquerdo, em px da foto).
2. `node arquivos/fonte/cockpit/cantos.mjs arquivos/fonte/cockpit/<nome>.png x,y x,y x,y x,y`: ele acha a borda exata
   do vidro e grava `<nome>.cantos.json` e um print de conferência (`<nome>.cantos.jpg`). A linha vermelha tem de
   correr na borda do vidro, por dentro da moldura; se pegar a moldura, aproxime os cantos e rode de novo.
3. `node arquivos/fonte/cockpit/prepara.mjs arquivos/fonte/cockpit/<nome>.png --nome <nome> --ativa esq,cima,dir,baixo`
   grava os WebP em `public/img/cockpit/`, o print `<nome>.ativa.jpg` (a parte acesa em verde) e escreve o trecho
   pronto para o `TELA.cockpits` do `src/config.js`. A parte acesa é a fração do vidro que acende: num monitor, quase o
   vidro inteiro (`"0.012, 0.016, 0.988, 0.984"`); num tablet, com a borda preta do aparelho e o botão de fora
   (`"0.072, 0.033, 0.928, 0.967"`; `--marca x,y` diz onde cai o botão).
4. Cole o trecho em `TELA.cockpits`, aponte `TELA.cockpit` para ele e confira: a imagem tem de ficar dentro do vidro,
   com uma borda preta fina, e seguir a perspectiva da foto. `?cockpit=<nome>` no endereço mostra uma foto guardada.

## O logotipo

Na página só entra o **símbolo**, um SVG de uma cor (`src/marca/simbolo.svg`, que usa `currentColor`, e
`public/favicon.svg`). Troque pelos da marca, no mesmo formato. A palavra da marca nunca é desenhada: ela é composta na
fonte do site (Instrument Sans), na hero, nos rótulos das seções e no rodapé, e muda pelo `MARCA` do `src/config.js`.
