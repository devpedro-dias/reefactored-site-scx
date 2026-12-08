// Tudo o que é da marca fica aqui: textos, rotas, operações, serviços, equipe e contatos. O vite.config.js monta o
// HTML das seções a partir destes dados (<!-- @lista nome --> e %marca:campo%), e os módulos de motion leem o resto.
// Para outra agência de cargas, trocar estes textos e as fotos de public/img/ (o guia do projeto, "Personalizar"; as
// receitas das fotos e os scripts que as preparam vêm no pacote, em arquivos/receitas/ e arquivos/fonte/).

export const MARCA = {
  nome: 'SCX',
  palavra: 'SCX',                      // a palavra gigante da hero e do rodapé (caixa alta, como aparece)
  subpalavra: 'AGENCIAMENTOS',         // a 2ª linha da palavra da hero, na largura dela e com o mesmo efeito (caixa alta, como aparece)
  descritor: 'Agenciamentos marítimos',
  titulo: 'SCX Agenciamentos Marítimos · Frete marítimo, aéreo e rodoviário',
  descricao: 'SCX Agenciamentos Marítimos: frete marítimo, aéreo e rodoviário, desembaraço aduaneiro e seguro de carga para quem importa e exporta, desde 2013.',
  chamada: ['Conectividade global,', 'agilidade em logística.'],   // o título da home antiga
  promessa: ['Do porto de origem à porta do cliente,', 'com desembaraço e seguro no mesmo lugar.'],
  cta: 'Cotar um frete',
  email: 'scx@scxagenciamentos.com.br',
  telefone: '+55 13 3321-5574',
  cidades: 'Santos',
  instagram: '#',
  linkedin: 'https://www.linkedin.com/in/scxagenciamentos-5a060b109',
  whatsapp: '#',
  razao: 'SCX Agenciamentos Marítimos',
  ano: String(new Date().getFullYear()),
  // o crédito do pé (o mesmo do rodapé do site antigo)
  creditoTexto: 'Desenvolvido por',
  creditoNome: 'pedrodiasdev',
  creditoUrl: 'https://pedrodiasdev.com.br',
};

// /02 a agência: o rótulo do lado e o parágrafo grande
export const SOBRE = {
  rotulo: 'Sobre a SCX',
  lema: ['Uma operação integrada,', 'do embarque à entrega.'],
  // o texto de abertura da home antiga
  texto: 'Comércio exterior desde 2013. A SCX Agenciamentos Marítimos se posiciona como um parceiro estratégico no comércio exterior, focando em conectividade global e agilidade em logística.',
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
  // a dica fixa de que o tablet é clicável (no celular, "toque")
  dica: 'Clique no tablet para ver a operação',
  dicaToque: 'Toque no tablet para ver a operação',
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
  // os textos da home antiga (o "Sobre a SCX" e o "Entre em contato com nosso time")
  textos: [
    'O departamento de frete da SCX Agenciamentos é dividido em várias subdivisões e garante que ele ofereça um serviço de qualidade aos clientes. A divisão de Frete Marítimo está envolvida nas atividades FCL e LCL, além do transporte Break Bulk.',
    'A SCX Agenciamentos oferece uma gama diversificada de serviços, tanto no movimento internacional quanto na distribuição doméstica de mercadorias, garantindo a satisfação de nossos clientes, com soluções econômicas, confiáveis e pontuais de entrega.',
    'Nossos profissionais experientes garantem a liberação das mercadorias de forma rápida e eficiente por meio de nossa rede de desembaraço aduaneiro eletrônico. Temos o compromisso de fornecer serviços consistentes e confiáveis de maneira oportuna e profissional.',
    'A SCX Agenciamentos cobre todos os principais aeroportos globais, fornecendo serviços de qualidade e valores competitivos. Mantemos parcerias com várias companhias qualificadas e comprometidas em fornecer serviços seguros, eficientes e pontuais em todo mundo.',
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

// /05 o que fazemos: os cards de serviço da home antiga (nome, resumo e a página do serviço)
export const CATALOGO = {
  rotulo: 'O que fazemos',
  lema: 'Explore nossos serviços',
  link: 'Ver o serviço',
  itens: [
    ['Frete Marítimo', 'FCL, LCL, Break Bulk, Ro-Ro e cargas de projeto, com tarifas competitivas e tempos de trânsito rápidos.', '/frete-maritimo'],
    ['Frete Aéreo', 'Consolidação programada, porta a porta e fretamento para cargas urgentes, perecíveis e farmacêuticas.', '/frete-aereo'],
    ['Transporte Rodoviário', 'Coleta, transporte e distribuição em todo o território nacional, com rastreamento via satélite.', '/transporte-rodoviario'],
    ['Desembaraço Aduaneiro', 'Classificação tarifária NCM, regimes especiais, LPCO e registro de DUIMP e DU-E.', '/desembaraco-aduaneiro'],
    ['Seguro de Carga', 'Cobertura de perdas e danos no transporte marítimo, aéreo, terrestre e aquaviário.', '/seguro-carga'],
  ],
};

// /06 em pauta: a cotação PTAX do dia e as notícias do MDIC da home antiga. São os componentes Angular app-cotacao e
// app-noticias: o HomeComponent os põe nos lugares marcados com data-angular (scripts/saltmere/secoes/pauta.html).
export const PAUTA = {
  rotulo: 'Em pauta',
  lema: ['Câmbio oficial e notícias', 'do comércio exterior.'],
};

// equipe: o parágrafo por cima da foto e cada sócio, com a faixa da foto onde ele está (x de 0 a 1)
// a seção da equipe está fora da página até chegarem os nomes e a foto dos sócios (ver src/app/saltmere/pagina.js)
export const EQUIPE = {
  rotulo: 'A equipe',
  texto: '[preencher]',
  pessoas: [],
};

// /07 contato
export const CONTATO = {
  rotulo: 'Contato',
  // o "Entre em contato com nosso time" da home antiga
  pergunta: ['Entre em contato com nosso time.', 'Responderemos em 24 horas.'],
  texto: 'Se você está interessado em nossa tarifa, solicite uma cotação. Esteja ciente de que também oferecemos soluções para sua melhor logística.',
  botao: 'Fale Conosco',
  pagina: '/contato',
};

// o rodapé: links da página e redes
export const RODAPE = {
  pagina: [
    ['Início', '#inicio'], ['Frete marítimo', '/frete-maritimo'], ['Frete aéreo', '/frete-aereo'],
    ['Rodoviário', '/transporte-rodoviario'], ['Desembaraço', '/desembaraco-aduaneiro'], ['Seguro de carga', '/seguro-carga'],
    ['Contato', '/contato'],
  ],
  // o que o rodapé do site antigo tinha (src/app/components/footer): redes, órgãos oficiais e contato direto
  titulos: { pagina: 'Navegação', oficiais: 'Informações adicionais', redes: 'Redes sociais', contato: 'Contato' },
  // [nome, endereço, ícone]: o ícone é o d dos paths do rodapé antigo (viewBox 0 0 32 32), separados por |
  redes: [
    ['LinkedIn', MARCA.linkedin, 'M12 12h5.535v2.837h0.079c0.77-1.381 2.655-2.837 5.464-2.837 5.842 0 6.922 3.637 6.922 8.367v9.633h-5.769v-8.54c0-2.037-0.042-4.657-3.001-4.657-3.005 0-3.463 2.218-3.463 4.509v8.688h-5.767v-18z|M2 12h6v18h-6v-18z|M8 7c0 1.657-1.343 3-3 3s-3-1.343-3-3c0-1.657 1.343-3 3-3s3 1.343 3 3z'],
    ['Facebook', 'https://www.facebook.com/SCXAGENCIAMENTOS/', 'M19 6h5v-6h-5c-3.86 0-7 3.14-7 7v3h-4v6h4v16h6v-16h5l1-6h-6v-3c0-0.542 0.458-1 1-1z'],
    ['X', 'https://www.twitter.com/SCXAGENCIAMENTO', 'M24.325 3h4.411l-9.636 11.013 11.336 14.987h-8.876l-6.952-9.089-7.955 9.089h-4.413l10.307-11.78-10.875-14.22h9.101l6.284 8.308zM22.777 26.36h2.444l-15.776-20.859h-2.623z'],
  ],
  oficiais: [
    ['Portal Siscomex', 'https://portalunico.siscomex.gov.br/portal/'],
    ['Banco Central', 'https://www.bcb.gov.br/'],
    ['Mdic', 'https://www.gov.br/mdic/pt-br'],
    ['Receita Federal', 'https://www.gov.br/receitafederal/pt-br'],
    ['Anvisa', 'https://www.gov.br/anvisa/pt-br'],
    ['Vigiagro', 'https://www.gov.br/agricultura/pt-br/assuntos/vigilancia-agropecuaria'],
    ['Inmetro', 'https://www.gov.br/pt-br/orgaos/instituto-nacional-de-metrologia-qualidade-e-tecnologia'],
  ],
  contato: [['(13) 3321-5574', 'tel:+551333215574'], [MARCA.email, `mailto:${MARCA.email}`]],
  desde: '2013',
  voltar: 'Voltar ao topo',
};

// os textos de interface fixos das seções e do filme (o config.en.js traduz)
export const UI = {
  pular: 'Pular para os serviços',
  rodape: 'Rodapé',
  voltarSite: 'Voltar ao site',
  pausar: 'Pausar',
  continuar: 'Continuar',
  telaCheia: 'Tela cheia',
  filme: 'Filme da operação',
  rotas: 'Principais portos',
  destinos: 'Portos',
  sairTelaCheia: 'Sair da tela cheia',
  idioma: [['PT', 'pt'], ['EN', 'en']],
};

