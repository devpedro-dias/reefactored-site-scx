# Saltmere: agência de cargas com o nome gigante sobre um mar vivo, revelado por um avião que passa rente à câmera e desfeito em espuma pelo cursor

> ProfitizeBuild · template Saltmere · item da conta do Dias (copiado em 2026-12-08).
> Licença: usar nos projetos próprios e de clientes; não revender nem publicar este prompt.
> Página: https://profitize.com.br/build/landing-pages/saltmere
> Os arquivos (saltmere-arquivos.zip, 7,3 MB) ficam em `arquivos/` ao lado deste arquivo, quando baixados.

## Antes de começar: pergunte

Antes de escrever qualquer código, faça estas perguntas, uma por vez e em linguagem simples (a pessoa pode não ser programadora):

1. **O que você quer fazer com este site?**
   - **Montar a demo como ela é**, para ver funcionando e trocar depois.
   - **Fazer o site da minha empresa** (agente de cargas, despachante aduaneiro, transportadora, operador logístico, trading, armador, empresa de comércio exterior) ou de outro negócio que vive de rota e operação, com esta estrutura e este movimento.
   - **Usar só algumas peças** (o mar vivo com o navio e a palavra que o cursor desfaz em espuma, a passada do avião na abertura, o cockpit com o filme na tela do tablet, as operações em capítulos que sobem uma por cima da outra, as palavras dos serviços com o mesmo efeito do cursor, a equipe com as fichas no hover, o grão nas letras) num site que já tenho.
2. Se for a empresa dela: o nome e a palavra gigante da abertura (o nome em caixa alta; até umas 10 letras fica melhor), o que ela faz (os serviços em poucas palavras), as cidades ou bases, os números que pode afirmar (contêineres, toneladas, países atendidos, embarques sem avaria), os destinos que atende, de 3 a 6 operações de verdade (destino, modal, rota, tempo de trânsito, carga), os sócios ou o time (nomes, funções, e-mails), o e-mail de cotação e as redes, e **que material já tem** (logo, fotos das operações, foto da equipe). Avise desde já:
   - todas as fotos da demo (o mar visto de cima, as operações, a ponte de comando com o tablet, a névoa dos serviços, a equipe, o navio e o avião recortados) foram geradas e mostram uma operação fictícia. Com fotos dela ficam melhores; sem elas, as receitas de `arquivos/receitas/` geram fotos novas na mesma família, em qualquer gerador de imagem;
   - os números, as rotas, as operações e a equipe da demo são inventados: no site dela, só entra o que ela confirmar;
   - o contato da demo é um e-mail de exemplo (`cotacao@saltmere.exemplo`), que precisa virar o dela antes de publicar.
3. Se forem peças: quais, e onde está o site que vai recebê-las.

Depois, em qualquer caminho, **monte primeiro a demo completa como descrita abaixo** e confira que ela roda: é o caminho testado e fica de referência. Só então aplique a marca ou extraia as peças, seguindo a seção "Personalizar" do guia. Termine com uma lista curta do que ainda é da demo (e, no caminho da marca, do que falta a pessoa mandar).

## A demo

Construa a landing page de uma **agência de cargas chamada Saltmere** (marca fictícia): frete marítimo, aéreo e rodoviário, desembaraço aduaneiro e armazenagem, para quem importa e exporta, com bases em Santos, Guarulhos e Uruguaiana. Leia antes o guia do projeto desta pasta (`CLAUDE.md`, ou `AGENTS.md` no Codex e outros agentes: arquitetura, design system, regras de movimento e do celular, como conferir e como personalizar). As imagens em `arquivos/conceito/` são prints do site pronto, o alvo de cada momento, em `-desktop` e `-mobile` (`01-abertura`, `02-hero`, `03-cursor` (só no computador), `04-agencia`, `05-cockpit`, `06-filme`, `07-metodo`, `08-operacao`, `09-operacoes`, `10-servicos`, `11-equipe`, `12-contato`, `13-rodape`): olhe o `02-hero-desktop` antes de começar e as outras na hora de conferir cada parte.

**Tudo o que o site usa já vem pronto em `arquivos/`:** o `index.html`, o `vite.config.js` (com o plugin que monta as seções a partir dos dados), o código inteiro em `arquivos/src/` (os dados da marca em `config.js`, as seções em HTML, os estilos, os módulos de movimento e os de WebGL) e as imagens em `arquivos/public/`. Use tudo isso como está: não gere imagem nova, não reescreva os módulos e não troque nada por uma versão "mais simples" (o mar, o avião, o cockpit e o efeito do cursor são shaders feitos à mão; refazer perde o efeito). O trabalho é montar o projeto, instalar as dependências com as versões certas, copiar os arquivos para o lugar e conferir.

A ideia da página: **a agência vista do alto, sobre o mar**. Uma foto de cinema do mar visto de cima, viva (balança, anda, um navio de contêineres atravessa), fica presa atrás da página; por cima dela, o nome em letras brancas enormes, que um avião cargueiro revela ao passar rente à câmera na abertura e que o cursor desfaz como espuma. Depois, fotos de cinema de tela inteira (a ponte de comando ao anoitecer, as operações, a névoa, a equipe em preto e branco), uma grotesca só, rótulos pequenos em caixa alta e um grão de película em todo texto. Nada de cards arredondados, ícones de enfeite, degradês coloridos ou sombras; a única cor viva é um laranja de sinalização de contêiner, só no foco e na seleção.

Nível de acabamento: site de premiação. Tom direto e seguro, de quem faz operação: frases curtas, o vocabulário do comércio exterior (booking, DU-E, DI, free time, FCL, reefer) e nada de "soluções logísticas" ou "excelência".

---

## Parte 1 — O site

### Marca e tom
- Marca **Saltmere** (fictícia; "salt" + "mere", o mar salgado do inglês antigo). O símbolo são **dois contêineres de cantos redondos, um pousando inclinado sobre o outro**, com recortes: um SVG de uma cor (`src/marca/simbolo.svg`, em `currentColor`), embutido no HTML pelo plugin; o favicon é o mesmo desenho (`public/favicon.svg`). A palavra da marca nunca é desenhada: é composta na fonte do site.
- Os sócios (fictícios): **Marina Azevedo** (marítimo), **Tomás Reis** (aéreo) e **Dirce Nogueira** (rodoviário).
- **Todos os textos e dados ficam em `src/config.js`** (`MARCA`, `SOBRE`, `TELA`, `FOCO`, `CASES`, `SERVICOS`, `EQUIPE`, `CONTATO`, `RODAPE`): o plugin do `vite.config.js` monta o HTML das seções com eles, e os módulos leem o resto.
- Cores (`src/estilo/base.css`, no `:root`): `--abismo` `#040c0d` (o fundo), `--mar` `#0a2a2c`, `--espuma` `#eef1ec` (o texto), `--espuma-2`, `--espuma-3` e `--linha` (texto secundário e fios, a espuma com transparência) e `--sinal` `#ff5a26` (o laranja de sinalização dos contêineres: só no foco do teclado, na seleção e num ou outro detalhe).
- Tipo: **Instrument Sans** variável (livre para uso comercial, pelo Fontsource), uma família só: 700 na palavra gigante, nos destinos e nos serviços; 600 nos rótulos em caixa alta e nos parágrafos grandes; 500 no texto.
- **O grão**: todo texto do HTML tem grão de película, por três filtros SVG próprios (`src/secoes/filtros.html`: a borda arranhada e furos finos na tinta; classes `grao-p`, `grao-m` e `grao-g`, pequeno, médio e grande). No WebKit (Safari e todo navegador do iPhone e do iPad), onde o filtro pesa e borra, entra uma máscara de ruído (`public/img/grao-mascara.png`); o script do `<head>` escolhe o modo. Por cima de tudo, o ladrilho do grão de filme (`public/img/grao.png`, em soft-light) anda ~11 quadros por segundo. No WebGL, a borda das letras ferve e o grão vai junto.

### 00 — A abertura
- A página carrega **só com o mar**: a foto do mar e a cor de fundo já estão no HTML, então a primeira pintura nunca é a página crua. A rolagem solta meio segundo depois de o mar ficar pronto (se o script não subir, a página solta sozinha em 6 s, com a palavra em texto).
- Logo em seguida, **um avião cargueiro passa uma vez, rente à câmera**: grande o bastante para as asas cobrirem a tela de ponta a ponta (1,45 vez a altura), com o corpo no meio da palavra, em 2,9 s, desfocado (a câmera está focada no mar) e com borrão de movimento. No celular, ele sobe de baixo para cima e as asas cobrem a largura.
- **A palavra aparece por onde ele passou**: o shader sabe, linha a linha do recorte do avião, onde fica a frente dele (o nariz e a borda das asas) e só mostra a palavra atrás dessa frente, embaixo do avião, então ela nunca aparece "nascendo". O resto da hero (o símbolo, os rótulos, a chamada, o botão de cotação, as cidades e o /01) sobe de dentro das linhas quando a cauda passa por cada peça, no relógio do próprio avião.
- Depois dele, só o navio. Se a foto do avião não chegar em 2,5 s, a palavra cresce do meio para as pontas com a frente pontilhada; com movimento reduzido, tudo já vem pronto.

### 01 — A hero
- **O mar vivo**, preso atrás da página inteira (`src/gl/mar.js`, WebGL2): a foto do mar visto de cima balança com o swell e anda devagar, sombras de nuvem passam e **um navio de contêineres atravessa a parte de baixo em ~100 s**, deixando uma esteira sutil, na escala da câmera alta: um fervido curto atrás da popa, espuma miúda que vira estrias finas e some, a água com ar um pouco mais clara. Câmera de cinema: dolly lento na entrada, respiração, aberração nas bordas, halo e grão. O navio e o avião são fotos recortadas (`public/img/navio.webp`, `aviao.webp`) com as medidas do casco em `src/gl/pecas-fotos.json`; se uma não carregar, entra o desenho em código de `src/gl/pecas.js`.
- **SALTMERE** gigante, branca, na largura inteira (98,5% da largura útil, a conta é feita na hora): o WebGL desenha a palavra no lugar do `h1`, que fica invisível por cima (leitor de tela e medida de cada letra).
- **O cursor quebra a palavra como espuma**: um rastro fino (2% da altura) come o branco e se fecha em ~1 s; a borda vira um pontilhado que ferve; as letras perto do cursor afinam antes do toque, e as de longe ficam cheias com a borda fina. Na água fica uma névoa clara que deriva e se desfaz (por cima da esteira e por baixo do navio). De vez em quando, um traço invisível corta a palavra sozinho. No toque, o dedo rola a página e o efeito não segue o dedo.
- Em volta: **o símbolo no alto, no meio**; "Santos · Guarulhos · Uruguaiana" no alto à esquerda (uma maré passa pelas letras de tempos em tempos) e "/01" no alto à direita; **embaixo**, "Saltmere / Agenciamento de cargas" e a chamada em duas frases ("Frete marítimo, aéreo e rodoviário / para quem importa e exporta." e "Do porto de origem à porta do cliente, / com rota, prazo e papelada em dia."). No celular, o símbolo no alto e só a chamada no pé.
- O botão **"Cotar um frete"** fica preso no canto de cima, à direita, por cima de tudo (leva ao contato); no celular, é uma caixa clara no pé. Ele some quando o rodapé chega.
- Ao rolar, a palavra sobe com a página, o mar anda menos e **escurece** até ficar quase preto embaixo da agência; quando a primeira operação cobre a tela, o WebGL do mar para de desenhar.

### 02 — A agência
- Por cima do mar escurecido: "/02 · A agência" e o lema "Cotação em 24 horas, / rastreio até a porta." na linha de rótulos, e o **parágrafo grande** subindo linha por linha.

### O cockpit (as rotas)
- Uma cena presa (190svh; 160svh no celular): **a ponte de comando de um navio de contêineres ao anoitecer**, uma foto com **um tablet preso num braço do painel, de tela apagada**. Na entrada, a foto anda mais devagar que a página; presa, a câmera entra devagar em direção ao tablet (de 1 a 1,38 de zoom no computador) e **a tela liga como uma tela de verdade** quando o vidro inteiro já está na vista: um clarão cinza da luz de fundo, duas piscadas, a imagem vem.
- Na tela, o filme da operação: **a proa de um navio levantando espuma, vista de um drone**, com a água correndo, e **a lista dos 22 destinos** (Roterdã, Hamburgo, Antuérpia, Xangai, Miami, Santiago, Lagos...) subindo em laço por cima. No canto, "Rotas ativas / 22 destinos · 64 países".
- O WebGL (`src/gl/tela.js`) põe a imagem no vidro da foto pela **homografia dos quatro cantos medidos** (segue a perspectiva da foto) e soma tudo em luz linear, como uma câmera de exposição fixa: a luz da tela por cima do vidro apagado (o reflexo da foto continua por cima da imagem), um pouco de luz vazando no painel, um halo fino da lente só do lado de fora e o grão por cima de tudo junto. A imagem tem o mesmo macio da foto àquela distância.
- O rótulo **"Ver a operação"** (uma fita de texto correndo) segue o cursor por cima da tela; clicar na tela, ou Enter no botão, abre o filme. Um elemento HTML posto em cima do vidro por `matrix3d` é a área de clique e, sem WebGL, mostra a proa e a lista ali dentro. `?cockpit=monitor` no endereço mostra a outra foto guardada (um monitor no painel), para comparar.

### O filme
- Um `<dialog>` em tela cheia: a proa e depois **as fotos das cinco operações em sequência** (3,4 s cada, com fusão), cada uma com o nome do destino gigante subindo e um zoom lento. A barra do pé: "Rotas ativas", "Voltar ao site", "Pausar" (vira "Continuar"; o espaço também pausa), "Tela cheia" (só onde o navegador deixa) e o tempo com a trilha. Esc, "Voltar ao site" ou o fim fecham e devolvem o foco; com o filme aberto, a tela do cockpit para.

### 03 — O método
- "/03 · O método": dois parágrafos (um analista do começo ao fim de cada embarque; no destino, o free time, a retirada e o seguro) e a tabela **"Em números"**: TEUs movimentados em 2025 (21.400), toneladas no aéreo em 2025 (3.150), países com agente parceiro (64), embarques sem avaria (99,6%).
- É um capítulo: a primeira operação sobe por cima dele, e ele desbota.

### As operações (capítulos)
- Cinco operações, **uma por tela**, com a foto de fundo inteira: Roterdã (um porta-contêineres visto de cima no Atlântico), Miami (um cargueiro no pátio à noite, com o nariz aberto), Santiago (caminhões subindo os Andes ao amanhecer), Xangai (o porto à noite, na chuva) e Pecém (uma pá eólica sendo içada no cais). **O destino em letras gigantes** sobe letra por letra de dentro da linha; os dados no pé (Modal, Rota, Trânsito, Carga), "Cotar esta rota →" (leva ao contato) e o contador "01 / 05".
- **Capítulos**: cada operação fica presa, segura um pouco (24svh; 14svh no celular) e a seguinte **sobe por cima** enquanto ela recua (até 0,935 de escala) e escurece. São `position: sticky` do CSS: nada trava a rolagem e nenhuma seção fica cortada.

### 04 — Serviços
- "/04 · Serviços": **cinco palavras gigantes** do mesmo tamanho, empilhadas e centradas (Marítimo, Aéreo, Rodoviário, Desembaraço, Armazenagem; a mais comprida ocupa ~88% da largura), sobre uma foto escura de contêineres na névoa. Cada linha entra com as letras subindo de baixo e girando para trás, em ordem embaralhada.
- **No computador, quando a entrada acaba, o motor do mar da hero assume as palavras**: o mesmo `criaMar`, com a foto da névoa no lugar do mar e sem navio nem avião, desenha as cinco linhas, e o cursor corta as letras como na hero, deixando a névoa clara na foto; de vez em quando um traço invisível corta as palavras sozinho. As palavras de texto ficam por baixo, no mesmo lugar (leitor de tela, celular e sem WebGL).

### 05 — A equipe
- "/05 · A equipe": a foto em preto e branco dos três sócios num cais à noite, com borrão de movimento, que respira um pouco com a rolagem. **No computador**, o parágrafo da história fica embaixo, à esquerda ("Marina passou doze anos no cais de Santos..."), e passar o mouse sobre cada sócio abre **a ficha dele em cima, sobre a cabeça** (nome, sociedade, foco e e-mail). No celular: o parágrafo em cima, a foto numa faixa larga e as três fichas embaixo.

### 06 — Contato e rodapé
- "/06 · Contato": a pergunta "Mande origem, destino e o que vai na carga. / A cotação volta em até 24 horas." e o **e-mail grande** (`mailto:`).
- O mapa da página (o símbolo, os links da página e as redes) e **a palavra gigante de novo, num mar de noite**, com o mesmo efeito do cursor da hero: o mar sobe por trás do mapa, o navio passa entre os links e a palavra, e o avião passa lá no alto de tempos em tempos, pequeno, com a sombra no mar. Na primeira vez que aparece, a palavra cresce do meio para as pontas. No pé: a razão social, as cidades, o © e "Voltar ao topo".

### Movimento e acessibilidade
- Rolagem suave (Lenis) na roda e no trackpad, ligada ao ScrollTrigger do GSAP. Os capítulos e as cenas presas são `sticky` do CSS: nenhum pin muda o comprimento da página.
- Os textos entram uma vez, subindo de dentro de um corte (linha por linha nos parágrafos grandes), quando chegam a ~84% da tela.
- Hover só com mouse (`@media (hover: hover) and (pointer: fine)`); foco por teclado visível no laranja; "Pular para as operações" no começo da página; o foco por Tab na tela do cockpit leva a cena até ela.
- `prefers-reduced-motion`: sem a passada do avião (a palavra já vem pronta), o mar e o navio parados, sem recuo dos capítulos, sem a respiração da equipe, a lista de destinos e a fita do rótulo paradas; o grão das letras fica (é parado).
- Sem WebGL: a foto do mar parada com a palavra em texto e o grão; o cockpit em HTML, com a proa e a lista na tela por `matrix3d`; os serviços com as palavras de texto.

---

## Parte 2 — Como construir (stack)

- **Node 20.19 ou mais novo** (o Vite 8 exige `^20.19.0 || >=22.12.0`): confira com `node --version` antes de instalar e, se for mais velho, peça à pessoa para instalar o Node LTS de nodejs.org.
- **Vite sem framework**: HTML, CSS e JS puros, WebGL2 escrito à mão (sem Three.js). Crie o arquivo `package.json` escrevendo-o direto (não use `npm init` nem um template do `npm create`, que trazem campos e arquivos a mais), com `"type": "module"`, `"private": true` e os scripts `"dev": "vite"`, `"build": "vite build"` e `"preview": "vite preview"` (nome e versão à sua escolha), e instale com versão travada, escrito por extenso (`npm install`, não `npm i`), um comando por linha:
  - `npm install -E gsap@3.15.1 lenis@1.3.28 @fontsource-variable/instrument-sans@5.3.0`;
  - `npm install -E -D vite@8.3.8` (dependência de desenvolvimento).
- **Copie os arquivos** com `cp` (as pastas inteiras de uma vez; rode cada comando sozinho, sem juntar dois com `&&`: em sessões com permissões restritas, comando composto pede aprovação):

  | de | para |
  |---|---|
  | `arquivos/index.html` | a raiz |
  | `arquivos/vite.config.js` | a raiz (o plugin `secoes` troca cada `<!-- @secao nome -->` do `index.html` por `src/secoes/nome.html` e preenche os campos com os dados do `src/config.js`; `base: './'`: o `dist/` abre em qualquer pasta da hospedagem) |
  | `arquivos/src/` (a pasta inteira) | `src/` |
  | `arquivos/public/` (a pasta inteira) | `public/` |

  Os comandos, da raiz do projeto: `cp arquivos/index.html .`, `cp arquivos/vite.config.js .`, `cp -R arquivos/src src` e `cp -R arquivos/public public` (sem barra no fim do nome da pasta). Copie antes de existir uma pasta `src/` ou `public/` na raiz (senão o `cp -R` cria `src/src/`). A pasta `arquivos/` continua onde está: não entra no site nem no `dist/`.

  Confira depois da cópia: `src/main.js` e `src/config.js`; `src/motion/` com 11 módulos (`capitulos.js`, `cases.js`, `equipe.js`, `filme.js`, `hero.js`, `revela.js`, `rodape.js`, `rolagem.js`, `servicos.js`, `tela.js`, `util.js`); `src/gl/` com 6 arquivos (`gl.js`, `homografia.js`, `mar.js`, `pecas.js`, `pecas-fotos.json`, `tela.js`); `src/secoes/` com 11 HTML (`filtros`, `topo`, `hero`, `agencia`, `tela`, `foco`, `operacao`, `servicos`, `equipe`, `rodape`, `filme`); `src/estilo/` com 10 folhas (`site.css`, `fontes.css`, `base.css`, `hero.css`, `agencia.css`, `cases.css`, `servicos.css`, `equipe.css`, `rodape.css`, `filme.css`); `src/marca/simbolo.svg`; `public/favicon.svg`; e `public/img/` com 18 arquivos (o mar, a proa em `tela/`, as duas fotos do cockpit em duas larguras em `cockpit/`, as cinco operações em `cases/`, os serviços, a equipe, o navio, o avião, os dois ladrilhos de grão e a imagem de compartilhamento `og.jpg`).
- **CSS numa folha só, por `<link>`**: o `arquivos/index.html` já traz, no `<head>`, o script que marca `js`, `abrindo`, `reduzido`, `toque` e o modo do grão antes de qualquer arquivo, a cor de fundo da primeira tela inline, o preload da fonte e da foto do mar e depois `<link rel="stylesheet" href="/src/estilo/site.css">` (as fontes e as seções por `@import`). Mantenha assim e nunca importe CSS pelo JS: no dev do Vite ele chega depois dos módulos e a página aparece crua por um instante a cada recarregamento.
- Leia o cabeçalho dos módulos antes de mexer em qualquer coisa: `src/main.js` liga a rolagem, a hero (o mar e a abertura), os capítulos, as entradas de texto, o filme, o cockpit, as operações, os serviços, a equipe e o rodapé. O mapa de cada arquivo está no guia.
- `arquivos/conceito/` e `arquivos/receitas/` não entram no site; `arquivos/fonte/` só serve para preparar fotos novas (ver o guia).
- Crie também um `.gitignore` com `node_modules/` e `dist/`.
- No fim (e desligue cada servidor que subir quando terminar de conferir):
  - `npm run build` passa sem aviso de arquivo faltando;
  - `npm run preview` serve o site em `http://localhost:4173` (o endereço aparece no terminal). Num navegador: a página nasce só com o mar, o avião passa rente à câmera e a palavra aparece atrás dele, os textos sobem quando a cauda passa, o console fica limpo e recarregar nunca mostra a página sem estilo;
  - com o mouse, a palavra se desfaz em espuma por onde o cursor passa e se fecha em ~1 s, com a névoa clara na água; o navio atravessa devagar com a esteira;
  - rolando: o mar escurece sob a agência; o cockpit fica preso, a câmera entra e a tela do tablet liga com a proa e os destinos; o rótulo segue o cursor e o clique abre o filme (o espaço pausa, Esc fecha); o método desbota quando a primeira operação sobe; cada operação sobe por cima da anterior com o destino letra por letra; nos serviços, o cursor corta as palavras; na equipe, a ficha abre sobre a cabeça de cada sócio; no rodapé, a palavra cresce do meio no mar de noite e o botão de cotação some;
  - no celular (390 × 844 e também 375 × 553), nada rola para o lado: o avião sobe de baixo para cima, o tablet cabe com folga, o filme tem os três botões numa linha e a equipe mostra as fichas embaixo da foto;
  - o `dist/` sobe em qualquer hospedagem estática, inclusive numa subpasta. Confira com um servidor estático de verdade, não com o preview (ele devolve o `index.html` para qualquer caminho e esconde arquivo faltando), um comando de cada vez:
    - `mkdir -p /tmp/teste-saltmere` (no Windows, qualquer pasta fora do projeto);
    - `cp -R dist /tmp/teste-saltmere/saltmere`;
    - `python3 -m http.server 8080 --bind 127.0.0.1 --directory /tmp/teste-saltmere`, em segundo plano (no Windows, `py` no lugar de `python3`; outra porta, se a 8080 estiver ocupada);
    - abra `http://localhost:8080/saltmere/` e confira o console sem nenhum 404, o mar com o navio, o cockpit, as fotos das operações e a fonte. Sem um navegador à mão, peça cada arquivo que o `index.html`, o CSS e o JS citam (`curl -I`) e confira que todos respondem 200;
    - desligue o servidor.
  - O que só se vê num navegador com mouse (o efeito do cursor, os hovers, a rolagem suave) ou num aparelho de verdade (o Safari do iPhone, o grão das letras por máscara): diga à pessoa o que olhar.
