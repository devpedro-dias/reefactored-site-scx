// A home em inglês: só o que muda em relação ao config.js (o resto, como fotos, cockpit e medidas, vem de lá).
// scripts/saltmere/gera-html.mjs junta os dois e gera a página EN. Textos tirados do src/assets/i18n/en.json.
export const MARCA = {
  descritor: 'Freight forwarding',
  titulo: 'SCX Agenciamentos Marítimos · Sea, air and road freight',
  descricao: 'SCX Agenciamentos Marítimos: sea, air and road freight, customs clearance and cargo insurance for importers and exporters, since 2013.',
  chamada: ['Global connectivity,', 'logistics agility.'],
  promessa: ['From the port of origin to your door,', 'with customs and insurance in one place.'],
  cta: 'Get a freight quote',
  cidades: 'Santos',
  creditoTexto: 'Developed by',
};

export const SOBRE = {
  rotulo: 'About SCX',
  lema: ['One integrated operation,', 'from booking to delivery.'],
  texto: 'International trade since 2013. SCX Agenciamentos Marítimos positions itself as a strategic partner in foreign trade, focusing on global connectivity and logistical agility.',
};

export const TELA = {
  rotulo: ['Major ports', 'of global trade'],
  botao: 'See the operation',
  dica: 'Click the tablet to see the operation',
  dicaToque: 'Tap the tablet to see the operation',
  destinos: [
    'Shanghai', 'Singapore', 'Rotterdam', 'Hamburg', 'Antwerp', 'Houston', 'Los Angeles', 'New York',
    'Busan', 'Ningbo', 'Jebel Ali', 'Valencia', 'Buenos Aires', 'Montevideo', 'Callao', 'Cartagena',
    'Miami', 'Yokohama', 'Durban', 'Lagos',
  ],
};

export const FOCO = {
  rotulo: 'The method',
  textos: [
    "SCX AGENCY's freight department is divided into several subdivisions and ensures that it offers quality service to customers. The Sea Freight division is involved in FCL and LCL activities, as well as Break Bulk transport.",
    'SCX AGENCY offers a diverse range of services, both in international movement and domestic distribution of goods, ensuring customer satisfaction with economical, reliable and timely delivery solutions.',
    'Our experienced professionals ensure fast and efficient release of goods through our electronic customs clearance network. We are committed to providing consistent and reliable services in a timely and professional manner.',
    'SCX AGENCY covers all major global airports, providing quality services and competitive values. We maintain partnerships with several qualified companies committed to providing safe, efficient and timely services worldwide.',
  ],
  numerosRotulo: 'In numbers',
  numeros: [
    ['In foreign trade since', '2013'],
    ['TEUs moved per year', '[fill in]'],
    ['Countries with partner agents', '[fill in]'],
    ['Shipments without damage', '[fill in]'],
  ],
};

export const CASES_NOMES = { roterda: 'Rotterdam', miami: 'Miami', santiago: 'Santiago', xangai: 'Shanghai', pecem: 'Pecém' };
export const CASES_ROTULO = 'Operations';
export const CASES_LINK = 'Quote this route';
export const CASES_DADOS = { Modal: 'Mode', Rota: 'Route', 'Trânsito': 'Transit', Carga: 'Cargo' };
export const CASES_MODAL = {
  'Marítimo · FCL': 'Sea · FCL', 'Aéreo': 'Air', 'Rodoviário': 'Road', 'Marítimo · reefer': 'Sea · reefer',
  'Marítimo · carga de projeto': 'Sea · project cargo',
};

export const SERVICOS = {
  rotulo: 'Services',
  itens: ['Sea', 'Air', 'Road', 'Customs', 'Insurance'],
};

export const CATALOGO = {
  rotulo: 'What we do',
  lema: 'Explore our services',
  link: 'See the service',
  itens: [
    ['Sea Freight', 'FCL, LCL, Break Bulk, Ro-Ro and project cargo, with competitive rates and fast transit times.', '/frete-maritimo'],
    ['Air Freight', 'Scheduled consolidation, door-to-door and charter for urgent, perishable and pharmaceutical cargo.', '/frete-aereo'],
    ['Road Transport', 'Pickup, transport and distribution across Brazil, with satellite tracking.', '/transporte-rodoviario'],
    ['Customs Clearance', 'NCM tariff classification, special regimes, LPCO and DUIMP/DU-E filing.', '/desembaraco-aduaneiro'],
    ['Cargo Insurance', 'Coverage for loss and damage across sea, air, road and inland waterway transport.', '/seguro-carga'],
  ],
};

export const PAUTA = {
  rotulo: 'On the agenda',
  lema: ['Official exchange rate and', 'foreign trade news.'],
};

export const CONTATO = {
  rotulo: 'Contact',
  pergunta: ['Contact our team.', 'We will respond within 24 hours.'],
  texto: 'If you are interested in our rates, request a quote. Be aware that we also offer solutions for your best logistics.',
  botao: 'Contact Us',
};

export const RODAPE = {
  pagina: [
    ['Home', '#inicio'], ['Sea freight', '/frete-maritimo'], ['Air freight', '/frete-aereo'],
    ['Road transport', '/transporte-rodoviario'], ['Customs clearance', '/desembaraco-aduaneiro'], ['Cargo insurance', '/seguro-carga'],
    ['Contact', '/contato'],
  ],
  titulos: { pagina: 'Navigation', oficiais: 'Additional information', redes: 'Social media', contato: 'Contact' },
  redes: [
    ['LinkedIn', 'https://www.linkedin.com/in/scxagenciamentos-5a060b109'],
    ['Facebook', 'https://www.facebook.com/SCXAGENCIAMENTOS/'],
    ['X', 'https://www.twitter.com/SCXAGENCIAMENTO'],
  ],
  voltar: 'Back to top',
};

export const UI = {
  pular: 'Skip to services',
  rodape: 'Footer',
  voltarSite: 'Back to the site',
  pausar: 'Pause',
  continuar: 'Play',
  telaCheia: 'Full screen',
  filme: 'Operation film',
  rotas: 'Major ports',
  destinos: 'Ports',
  sairTelaCheia: 'Exit full screen',
};
