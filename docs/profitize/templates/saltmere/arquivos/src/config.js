// Tudo o que é da marca fica aqui: textos, rotas, operações, serviços, equipe e contatos. O vite.config.js monta o
// HTML das seções a partir destes dados (<!-- @lista nome --> e %marca:campo%), e os módulos de motion leem o resto.
// Para outra agência de cargas, trocar estes textos e as fotos de public/img/ (o guia do projeto, "Personalizar"; as
// receitas das fotos e os scripts que as preparam vêm no pacote, em arquivos/receitas/ e arquivos/fonte/).

export const MARCA = {
  nome: 'Saltmere',
  palavra: 'SALTMERE',                 // a palavra gigante da hero e do rodapé (caixa alta, como aparece)
  descritor: 'Agenciamento de cargas',
  titulo: 'Saltmere · Agenciamento de cargas marítimas, aéreas e rodoviárias',
  descricao: 'Agente de cargas para importação e exportação: frete marítimo, aéreo e rodoviário, desembaraço e armazenagem, de Santos para o mundo.',
  chamada: ['Frete marítimo, aéreo e rodoviário', 'para quem importa e exporta.'],
  promessa: ['Do porto de origem à porta do cliente,', 'com rota, prazo e papelada em dia.'],
  cta: 'Cotar um frete',
  email: 'cotacao@saltmere.exemplo',
  cidades: 'Santos · Guarulhos · Uruguaiana',
  instagram: '#',
  linkedin: '#',
  whatsapp: '#',
  razao: 'Saltmere Agenciamento de Cargas Ltda.',
  ano: '2026',
};

// /02 a agência: o rótulo do lado e o parágrafo grande
export const SOBRE = {
  rotulo: 'A agência',
  lema: ['Cotação em 24 horas,', 'rastreio até a porta.'],
  texto: 'A Saltmere é uma agência de cargas que leva importações e exportações por mar, ar e estrada. Reservamos o espaço no navio, no avião ou na carreta, cuidamos da papelada e da alfândega e acompanhamos cada contêiner até o destino, para que a sua carga chegue no prazo, inteira e sem surpresa.',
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
    foto: './img/cockpit/monitor.webp', fotoPequena: './img/cockpit/monitor-1600.webp', tamanho: [2752, 1536],
    cantos: [[1123.2, 634.4], [1649.4, 634.8], [1651.2, 1019.7], [1112.3, 1019.5]],
    ativa: [0.012, 0.016, 0.988, 0.984], aspecto: 4 / 3, foco: [0.504, 0.54], led: [1639, 1055.5],
    luzMesa: 0.15, vidro: 0.85, zoomCelular: [0.92, 0.96],
    alt: 'A ponte de comando de um navio de contêineres ao anoitecer, com a proa carregada e o mar pela janela e, no painel, o monitor mostrando o navio no mar',
  },
  tablet: {
    foto: './img/cockpit/tablet.webp', fotoPequena: './img/cockpit/tablet-1600.webp', tamanho: [2752, 1536],
    cantos: [[1156.1, 477.9], [1710.4, 484.6], [1758.1, 905.1], [1210.9, 979.5]],
    ativa: [0.072, 0.033, 0.928, 0.967], aspecto: 4 / 3, foco: [0.53, 0.475],
    luzMesa: 0, vidro: 1, zoomCelular: [0.86, 0.9],
    alt: 'A ponte de comando de um navio de contêineres ao anoitecer, com um tablet preso num braço no painel mostrando o navio no mar',
  },
};

export const TELA = {
  rotulo: ['Rotas ativas', '22 destinos · 64 países'],
  botao: 'Ver a operação',
  cockpit: COCKPITS.tablet,      // a foto da página (o monitor fica guardado: ?cockpit=monitor no endereço)
  cockpits: COCKPITS,
  destinos: [
    'Roterdã', 'Hamburgo', 'Antuérpia', 'Valência', 'Xangai', 'Ningbo', 'Busan', 'Singapura', 'Jebel Ali',
    'Miami', 'Houston', 'Nova York', 'Cartagena', 'Callao', 'Buenos Aires', 'Montevidéu', 'Assunção',
    'Santiago', 'Lagos', 'Durban', 'Yokohama', 'Tânger',
  ],
};

// /03 o foco: dois parágrafos e a tabela de números
export const FOCO = {
  rotulo: 'O método',
  textos: [
    'Cada embarque tem um analista do começo ao fim. Ele fecha o booking, confere a fatura e o packing list antes de a carga sair, registra a DU-E ou a DI e avisa na hora quando o navio muda de janela.',
    'No destino, a gente negocia o free time do contêiner, agenda a retirada no terminal e entrega com o seguro já averbado. O cliente acompanha tudo pelo rastreio, sem precisar ligar para ninguém.',
  ],
  numerosRotulo: 'Em números',
  numeros: [
    ['TEUs movimentados em 2025', '21.400'],
    ['Toneladas no aéreo em 2025', '3.150'],
    ['Países com agente parceiro', '64'],
    ['Embarques sem avaria', '99,6%'],
  ],
};

// /04 operações: um case por tela, a foto de fundo inteira e o destino em letras gigantes. foto = public/img/cases/<id>.webp;
// foco = onde fica o assunto da foto (object-position), usado no celular, que corta a foto em pé.
export const CASES = [
  {
    id: 'roterda', nome: 'Roterdã', foco: '58% 50%',
    alt: 'Navio porta-contêineres visto de cima cruzando o Atlântico, com a esteira branca atrás',
    dados: [['Modal', 'Marítimo · FCL 40’'], ['Rota', 'Santos → Roterdã'], ['Trânsito', '24 dias'], ['Carga', 'Café verde em sacas']],
  },
  {
    id: 'miami', nome: 'Miami', foco: '55% 50%',
    alt: 'Avião cargueiro no pátio à noite, com a porta do nariz aberta e paletes subindo',
    dados: [['Modal', 'Aéreo · perecíveis'], ['Rota', 'Guarulhos → Miami'], ['Trânsito', '30 horas'], ['Carga', 'Flores de corte e frutas']],
  },
  {
    id: 'santiago', nome: 'Santiago', foco: '50% 50%',
    alt: 'Caminhões subindo as curvas de uma estrada nos Andes ao amanhecer',
    dados: [['Modal', 'Rodoviário · Mercosul'], ['Rota', 'Uruguaiana → Santiago'], ['Trânsito', '6 dias'], ['Carga', 'Caminhões para mineração']],
  },
  {
    id: 'xangai', nome: 'Xangai', foco: '60% 50%',
    alt: 'Porto de contêineres à noite, com os guindastes acesos sobre um navio na chuva',
    dados: [['Modal', 'Marítimo · reefer'], ['Rota', 'Paranaguá → Xangai'], ['Trânsito', '41 dias'], ['Carga', 'Carne bovina congelada']],
  },
  {
    id: 'pecem', nome: 'Pecém', foco: '50% 50%',
    alt: 'Pá de turbina eólica gigante sendo içada do convés de um navio no cais ao pôr do sol',
    dados: [['Modal', 'Marítimo · carga de projeto'], ['Rota', 'Hamburgo → Pecém'], ['Trânsito', '19 dias'], ['Carga', 'Pás eólicas de 74 m']],
  },
];
export const CASES_ROTULO = 'Operações';
export const CASES_LINK = 'Cotar esta rota';

// /05 serviços: as palavras gigantes que giram como num tambor
export const SERVICOS = {
  rotulo: 'Serviços',
  itens: ['Marítimo', 'Aéreo', 'Rodoviário', 'Desembaraço', 'Armazenagem'],
};

// /06 equipe: o parágrafo por cima da foto e cada sócio, com a faixa da foto onde ele está (x de 0 a 1)
export const EQUIPE = {
  rotulo: 'A equipe',
  texto: 'Marina passou doze anos no cais de Santos, Tomás vem da carga aérea de Guarulhos e Dirce conhece cada aduana da fronteira com o Mercosul. Em 2011 os três juntaram o que sabiam numa agência só.',
  pessoas: [
    { nome: 'Marina Azevedo', cargo: 'Sócia · marítimo', foco: 'FCL, LCL e carga de projeto', email: 'marina@saltmere.exemplo', x: [0, 0.36] },
    { nome: 'Tomás Reis', cargo: 'Sócio · aéreo', foco: 'Perecíveis, farma e urgentes', email: 'tomas@saltmere.exemplo', x: [0.36, 0.66] },
    { nome: 'Dirce Nogueira', cargo: 'Sócia · rodoviário', foco: 'Mercosul e carga dedicada', email: 'dirce@saltmere.exemplo', x: [0.66, 1] },
  ],
};

// /07 contato
export const CONTATO = {
  rotulo: 'Contato',
  pergunta: ['Mande origem, destino e o que vai na carga.', 'A cotação volta em até 24 horas.'],
};

// o rodapé: links da página e redes
export const RODAPE = {
  pagina: [['Início', '#inicio'], ['A agência', '#agencia'], ['Operações', '#operacoes'], ['Serviços', '#servicos'], ['Equipe', '#equipe'], ['Contato', '#contato']],
  redes: [['Instagram', MARCA.instagram], ['LinkedIn', MARCA.linkedin], ['WhatsApp', MARCA.whatsapp]],
  voltar: 'Voltar ao topo',
};
