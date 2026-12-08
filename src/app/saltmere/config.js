// Tudo o que é da marca fica aqui: textos, rotas, operações, serviços, equipe e contatos. O vite.config.js monta o
// HTML das seções a partir destes dados (<!-- @lista nome --> e %marca:campo%), e os módulos de motion leem o resto.
// Para outra agência de cargas, trocar estes textos e as fotos de public/img/ (o guia do projeto, "Personalizar"; as
// receitas das fotos e os scripts que as preparam vêm no pacote, em arquivos/receitas/ e arquivos/fonte/).

export const MARCA = {
  nome: 'SCX',
  palavra: 'SCX',                      // a palavra gigante da hero e do rodapé (caixa alta, como aparece)
  descritor: 'Agenciamentos marítimos',
  titulo: 'SCX Agenciamentos Marítimos · Frete marítimo, aéreo e rodoviário',
  descricao: 'SCX Agenciamentos Marítimos: frete marítimo, aéreo e rodoviário, desembaraço aduaneiro e seguro de carga para quem importa e exporta, desde 2013.',
  chamada: ['Frete marítimo, aéreo e rodoviário', 'para quem importa e exporta.'],
  promessa: ['Do porto de origem à porta do cliente,', 'com desembaraço e seguro no mesmo lugar.'],
  cta: 'Cotar um frete',
  email: 'scx@scxagenciamentos.com.br',
  telefone: '+55 13 3321-5574',
  cidades: 'Santos · [preencher]',
  instagram: '#',
  linkedin: 'https://www.linkedin.com/in/scxagenciamentos-5a060b109',
  whatsapp: '#',
  razao: 'SCX Agenciamentos Marítimos',
  ano: String(new Date().getFullYear()),
};

// /02 a agência: o rótulo do lado e o parágrafo grande
export const SOBRE = {
  rotulo: 'A agência',
  lema: ['Cotação em 24 horas,', 'do embarque à entrega.'],
  texto: 'A SCX Agenciamentos Marítimos leva importações e exportações por mar, ar e estrada desde 2013. Reservamos o espaço no navio, no avião ou na carreta, cuidamos do desembaraço aduaneiro e do seguro e acompanhamos a carga até o destino, com prazo, custo e papelada sob controle.',
};

// a tela das rotas: a ponte de comando de um navio ao anoitecer (a foto do cockpit) e, na tela do tablet da foto, o
// filme da operação (a foto da proa) com a lista de destinos correndo por cima. Por foto do cockpit:
//   cantos  os quatro cantos do vidro da tela na foto, em px (sup. esq., sup. dir., inf. dir., inf. esq.), medidos por
//           arquivos/fonte/cockpit/cantos.mjs; tamanho = largura e altura da foto em px
//   ativa   a parte acesa do vidro [esq, cima, dir, baixo], em fração do vidro (o resto é a borda preta da tela)
//   aspecto largura / altura da parte acesa (4:3 no monitor e no tablet)
//   foco    o ponto da foto (fração) que fica no meio no celular e para onde a câmera entra
//   led     onde fica a luzinha do monitor na foto, em px (âmbar apagado, azul-claro ligado); opcional
//   luzMesa o quanto a luz da tela acende a mesa embaixo dela (0 se nada da foto está na frente da tela)
//   vidro   o reflexo do vidro da foto, igual ligada e apagada (abaixo de 1 tira um pouco de um reflexo forte)
//   zoomCelular a câmera no celular, do começo ao fim da cena presa (abaixo de 1 a moldura não encosta nas bordas)
// Para trocar a foto: o guia do projeto ("O cockpit") e arquivos/receitas/LEIA.md.
const COCKPITS = {
  monitor: {
    foto: 'assets/saltmere/img/cockpit/monitor.webp', fotoPequena: 'assets/saltmere/img/cockpit/monitor-1600.webp', tamanho: [2752, 1536],
    cantos: [[1123.2, 634.4], [1649.4, 634.8], [1651.2, 1019.7], [1112.3, 1019.5]],
    ativa: [0.012, 0.016, 0.988, 0.984], aspecto: 4 / 3, foco: [0.504, 0.54], led: [1639, 1055.5],
    luzMesa: 0.15, vidro: 0.85, zoomCelular: [0.92, 0.96],
    alt: 'A ponte de comando de um navio de contêineres ao anoitecer, com a proa carregada e o mar pela janela e, no painel, o monitor mostrando o navio no mar',
  },
  tablet: {
    foto: 'assets/saltmere/img/cockpit/tablet.webp', fotoPequena: 'assets/saltmere/img/cockpit/tablet-1600.webp', tamanho: [2752, 1536],
    cantos: [[1156.1, 477.9], [1710.4, 484.6], [1758.1, 905.1], [1210.9, 979.5]],
    ativa: [0.072, 0.033, 0.928, 0.967], aspecto: 4 / 3, foco: [0.53, 0.475],
    luzMesa: 0, vidro: 1, zoomCelular: [0.86, 0.9],
    alt: 'A ponte de comando de um navio de contêineres ao anoitecer, com um tablet preso num braço no painel mostrando o navio no mar',
  },
};

export const TELA = {
  rotulo: ['Principais portos', 'do comércio global'],
  botao: 'Ver a operação',
  cockpit: COCKPITS.tablet,      // a foto da página (o monitor fica guardado: ?cockpit=monitor no endereço)
  cockpits: COCKPITS,
  // os mesmos portos do globo do site antigo (src/app/data/ports.ts); trocar pelos destinos que a SCX atende
  destinos: [
    'Xangai', 'Singapura', 'Roterdã', 'Hamburgo', 'Antuérpia', 'Houston', 'Los Angeles', 'Nova York',
    'Busan', 'Ningbo', 'Jebel Ali', 'Valência', 'Buenos Aires', 'Montevidéu', 'Callao', 'Cartagena',
    'Miami', 'Yokohama', 'Durban', 'Lagos',
  ],
};

// /03 o foco: dois parágrafos e a tabela de números
export const FOCO = {
  rotulo: 'O método',
  textos: [
    'O frete da SCX é dividido por modal. O marítimo cuida de FCL, LCL, break bulk e carga de projeto; o aéreo, de consolidação, porta a porta e fretamento; o rodoviário, da coleta e da distribuição em todo o país.',
    'No desembaraço, a equipe faz a classificação NCM, os regimes especiais, o LPCO e o registro da DUIMP e da DU-E. A carga sai com o seguro averbado e chega no prazo combinado.',
  ],
  numerosRotulo: 'Em números',
  numeros: [
    ['No comércio exterior desde', '2013'],
    ['TEUs movimentados por ano', '[preencher]'],
    ['Países com agente parceiro', '[preencher]'],
    ['Embarques sem avaria', '[preencher]'],
  ],
};

// /04 operações: um case por tela, a foto de fundo inteira e o destino em letras gigantes. foto = public/img/cases/<id>.webp;
// foco = onde fica o assunto da foto (object-position), usado no celular, que corta a foto em pé.
export const CASES = [
  {
    id: 'roterda', nome: 'Roterdã', foco: '58% 50%',
    alt: 'Navio porta-contêineres visto de cima cruzando o Atlântico, com a esteira branca atrás',
    dados: [['Modal', 'Marítimo · FCL'], ['Rota', '[preencher]'], ['Trânsito', '[preencher]'], ['Carga', '[preencher]']],
  },
  {
    id: 'miami', nome: 'Miami', foco: '55% 50%',
    alt: 'Avião cargueiro no pátio à noite, com a porta do nariz aberta e paletes subindo',
    dados: [['Modal', 'Aéreo'], ['Rota', '[preencher]'], ['Trânsito', '[preencher]'], ['Carga', '[preencher]']],
  },
  {
    id: 'santiago', nome: 'Santiago', foco: '50% 50%',
    alt: 'Caminhões subindo as curvas de uma estrada nos Andes ao amanhecer',
    dados: [['Modal', 'Rodoviário'], ['Rota', '[preencher]'], ['Trânsito', '[preencher]'], ['Carga', '[preencher]']],
  },
  {
    id: 'xangai', nome: 'Xangai', foco: '60% 50%',
    alt: 'Porto de contêineres à noite, com os guindastes acesos sobre um navio na chuva',
    dados: [['Modal', 'Marítimo · reefer'], ['Rota', '[preencher]'], ['Trânsito', '[preencher]'], ['Carga', '[preencher]']],
  },
  {
    id: 'pecem', nome: 'Pecém', foco: '50% 50%',
    alt: 'Pá de turbina eólica gigante sendo içada do convés de um navio no cais ao pôr do sol',
    dados: [['Modal', 'Marítimo · carga de projeto'], ['Rota', '[preencher]'], ['Trânsito', '[preencher]'], ['Carga', '[preencher]']],
  },
];
export const CASES_ROTULO = 'Operações';
export const CASES_LINK = 'Cotar esta rota';

// /05 serviços: as palavras gigantes que giram como num tambor
export const SERVICOS = {
  rotulo: 'Serviços',
  itens: ['Marítimo', 'Aéreo', 'Rodoviário', 'Desembaraço', 'Seguro'],
};

// /06 equipe: o parágrafo por cima da foto e cada sócio, com a faixa da foto onde ele está (x de 0 a 1)
// a seção da equipe está fora da página até chegarem os nomes e a foto dos sócios (ver src/app/saltmere/pagina.js)
export const EQUIPE = {
  rotulo: 'A equipe',
  texto: '[preencher]',
  pessoas: [],
};

// /07 contato
export const CONTATO = {
  rotulo: 'Contato',
  pergunta: ['Mande origem, destino e o que vai na carga.', 'A cotação volta em até 24 horas.'],
};

// o rodapé: links da página e redes
export const RODAPE = {
  pagina: [
    ['Início', '#inicio'], ['Frete marítimo', '/frete-maritimo'], ['Frete aéreo', '/frete-aereo'],
    ['Rodoviário', '/transporte-rodoviario'], ['Desembaraço', '/desembaraco-aduaneiro'], ['Seguro de carga', '/seguro-carga'],
    ['Contato', '/contato'],
  ],
  redes: [['LinkedIn', MARCA.linkedin], ['Telefone', 'tel:+551333215574']],
  voltar: 'Voltar ao topo',
};
