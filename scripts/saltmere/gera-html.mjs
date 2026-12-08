// Gera src/app/saltmere/pagina.js: o HTML da home (o <body> da template Saltmere), montado com os dados de
// src/app/saltmere/config.js e as seções de scripts/saltmere/secoes/. É a mesma montagem do plugin `secoes` do
// vite.config.js da template, só que feita uma vez aqui, porque o Angular não tem esse plugin.
// Rodar depois de mexer no config.js ou nas seções: node scripts/saltmere/gera-html.mjs
import { copyFileSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const aqui = import.meta.dirname;
const app = resolve(aqui, '../../src/app/saltmere');

// o config.js é ESM dentro de um pacote CommonJS: uma cópia .mjs para o Node importar
const tmp = mkdtempSync(join(tmpdir(), 'saltmere-'));
const importa = async (nome) => {
  copyFileSync(resolve(app, `${nome}.js`), join(tmp, `${nome}.mjs`));
  return import(pathToFileURL(join(tmp, `${nome}.mjs`)).href);
};
const PT = { ...(await importa('config')) };
const EN_PARCIAL = await importa('config.en');

// o inglês: o config.js com o config.en.js por cima (objetos juntados campo a campo) e as operações traduzidas
const junta = (a, b) => (b && typeof b === 'object' && !Array.isArray(b) && a && typeof a === 'object' && !Array.isArray(a)
  ? Object.fromEntries([...new Set([...Object.keys(a), ...Object.keys(b)])].map((k) => [k, k in b ? junta(a[k], b[k]) : a[k]]))
  : (b === undefined ? a : b));
const EN = Object.fromEntries(Object.keys(PT).map((k) => [k, k in EN_PARCIAL ? junta(PT[k], EN_PARCIAL[k]) : PT[k]]));
EN.CASES_ROTULO = EN_PARCIAL.CASES_ROTULO;
EN.CASES_LINK = EN_PARCIAL.CASES_LINK;
EN.CASES = PT.CASES.map((c) => ({
  ...c,
  nome: EN_PARCIAL.CASES_NOMES[c.id] ?? c.nome,
  dados: c.dados.map(([k, v]) => [EN_PARCIAL.CASES_DADOS[k] ?? k, k === 'Modal' ? (EN_PARCIAL.CASES_MODAL[v] ?? v) : v.replace('[preencher]', '[fill in]')]),
}));

function gera(DADOS, lingua) {
const ler = (p) => readFileSync(resolve(aqui, p), 'utf8');
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const dois = (n) => String(n).padStart(2, '0');
const fora = (url) => (/^https?:/.test(url) ? ' target="_blank" rel="noopener"' : '');
const campo = (caminho) => caminho.split('.').reduce((o, k) => o?.[k], DADOS) ?? '';
const corte = (html) => `<span class="corte"><span>${html}</span></span>`;
// Número sem dado real ([preencher]) não vai para a página: número
// inventado num site de empresa é pior que número nenhum. Com menos de
// dois números reais o bloco "Em números" some inteiro.
const PENDENTE = /\[(preencher|fill in)\]/i;
const numerosReais = DADOS.FOCO.numeros.filter(([, valor]) => !PENDENTE.test(valor));
const linhas = (lista) => [].concat(lista).map((l) => corte(esc(l))).join('');
const letras = (palavra) => [...String(palavra)].map((l) => `<span class="l">${l === ' ' ? '&nbsp;' : esc(l)}</span>`).join('') + '<i class="base"></i>';

// o símbolo da SCX: o logo é uma imagem colorida, então vira uma máscara pintada com currentColor (uma cor só, como
// o símbolo da template). Cada cópia tem o seu id de máscara.
const [SW, SH] = [480, 457];
let nSimbolo = 0;
const svg = () => {
  const id = `scx-simbolo-${++nSimbolo}`;
  return `<svg aria-hidden="true" focusable="false" viewBox="0 0 ${SW} ${SH}" width="${SW}" height="${SH}"><defs><mask id="${id}" maskUnits="userSpaceOnUse" x="0" y="0" width="${SW}" height="${SH}" style="mask-type:alpha"><image href="assets/saltmere/img/simbolo-scx.png" width="${SW}" height="${SH}"/></mask></defs><rect width="${SW}" height="${SH}" fill="currentColor" mask="url(#${id})"/></svg>`;
};

const { MARCA, TELA, FOCO, CASES, CASES_ROTULO, CASES_LINK, SERVICOS, CATALOGO, EQUIPE, RODAPE, UI } = DADOS;
const mailto = (email) => `mailto:${email}`;
const link = (texto, href) => (!href || href === '#'
  ? corte(esc(texto))
  : `<a href="${esc(href)}"${fora(href)}>${corte(esc(texto))}</a>`);

const listas = {
  destinos: () => [...TELA.destinos, ...TELA.destinos].map((d, i) => `<li${i >= TELA.destinos.length ? ' aria-hidden="true"' : ''}>${esc(d)}</li>`).join(''),
  'foco-textos': () => FOCO.textos.map((t) => `<p class="foco__texto" data-linhas>${esc(t)}</p>`).join(''),
  'foco-numeros': () => numerosReais.map(([rotulo, valor]) => `<li class="foco__numero"><span class="foco__rotulo-num">${esc(rotulo)}</span><span class="foco__valor">${esc(valor)}</span></li>`).join(''),
  cases: () => CASES.map((c, i) => ler('secoes/operacao.html')
    .replace(/%op:(\w+)%/g, (_, k) => ({
      id: c.id,
      i: String(i),
      ancora: i === 0 ? 'id="operacoes" aria-labelledby="operacoes-titulo"' : '',
      titulo: i === 0 ? `<h2 class="sr" id="operacoes-titulo">${esc(CASES_ROTULO)}</h2>` : '',
      foco: c.foco ?? '50% 50%',
      alt: esc(c.alt),
      carga: i < 1 ? 'eager' : 'lazy',
      nome: esc(c.nome),
      letras: [...c.nome.toUpperCase()].map((l) => `<span class="case__letra" aria-hidden="true">${l === ' ' ? '&nbsp;' : esc(l)}</span>`).join(''),
      dados: c.dados.map(([k, v]) => `<div class="case__dado"><dt>${corte(esc(k))}</dt><dd>${corte(esc(v))}</dd></div>`).join(''),
      link: corte(`<a href="#contato">${esc(CASES_LINK)}<span class="sr">: ${esc(c.dados.find(([k]) => k === 'Rota')?.[1] ?? c.nome)}</span> <span aria-hidden="true">→</span></a>`),
      conta: `${dois(i + 1)} / ${dois(CASES.length)}`,
    })[k] ?? '')).join('\n'),
  servicos: () => SERVICOS.itens.map((s, i) => `<li class="servico" style="--i:${i}"><span class="servico__palavra" aria-hidden="true">${[...s.toUpperCase()].map((l) => `<span class="l">${esc(l)}</span>`).join('')}<i class="base"></i></span><span class="sr">${esc(s)}</span></li>`).join(''),
  catalogo: () => CATALOGO.itens.map(([nome, resumo, href], i) => `<li class="item-cat">
  <a class="item-cat__link" href="${esc(href)}">
    <span class="item-cat__num" aria-hidden="true">${dois(i + 1)}</span>
    <span class="item-cat__nome">${esc(nome)}</span>
    <span class="item-cat__resumo">${esc(resumo)}</span>
    <span class="item-cat__ir" aria-hidden="true">${esc(CATALOGO.link)} →</span>
  </a>
</li>`).join('\n'),
  pessoas: () => EQUIPE.pessoas.map((p) => `<li class="pessoa" style="--x0:${p.x[0]};--x1:${p.x[1]}">
  <span class="pessoa__alvo" aria-hidden="true"></span>
  <div class="pessoa__ficha grao-p" role="note">
    ${corte(`<b>${esc(p.nome)}</b>`)}${corte(esc(p.cargo))}${corte(esc(p.foco))}${corte(`<a href="${mailto(p.email)}">${esc(p.email)}</a>`)}
  </div>
</li>`).join('\n'),
  'rodape-pagina': () => RODAPE.pagina.map(([t, h]) => `<li>${link(t, h)}</li>`).join(''),
  // as redes com o ícone (o mesmo do rodapé antigo) antes do nome
  'rodape-redes': () => RODAPE.redes.map(([t, h, d]) => `<li><a class="rodape__rede" href="${esc(h)}"${fora(h)}><svg aria-hidden="true" focusable="false" viewBox="0 0 32 32" fill="currentColor">${String(d ?? '').split('|').filter(Boolean).map((x) => `<path d="${x}"/>`).join('')}</svg>${corte(esc(t))}</a></li>`).join(''),
  // PT | EN na barra de cima (topo.html); o HomeComponent troca a língua no clique (data-idioma)
  // o botão de idioma da barra de cima: redondo, com o ícone de tradução; leva para a outra língua
  // o botão de idioma (redondo, ícone de tradução) e o menu que ele abre, com as línguas e a atual marcada; o
  // HomeComponent abre e fecha o menu e troca a língua no clique (data-idioma)
  idiomas: () => {
    const linguas = [['pt', 'pt-BR'], ['en', 'en-US']];
    const rotulo = lingua === 'en' ? 'Language' : 'Idioma';
    const itens = linguas.map(([l, nome]) => `<li><button type="button" data-idioma="${l}" lang="${l === 'en' ? 'en-US' : 'pt-BR'}"${l === lingua ? ' aria-current="true"' : ''}><span>${nome}</span><svg class=\"idioma-menu__ok\" aria-hidden=\"true\" focusable=\"false\" width=\"14\" height=\"14\" viewBox=\"0 0 14 14\" fill=\"none\"><path d=\"M2.5 7.5 5.5 10.5 11.5 3.5\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></svg></button></li>`).join('');
    return `<button type="button" class="idioma-btn" aria-label="${rotulo}" title="${rotulo}" aria-haspopup="true" aria-expanded="false" aria-controls="idioma-menu"><svg aria-hidden=\"true\" focusable=\"false\" width=\"20\" height=\"20\" viewBox=\"0 0 24 24\" fill=\"currentColor\"><path d=\"M12.87 15.07l-2.54-2.51.03-.03A17.52 17.52 0 0 0 14.07 6H17V4h-7V2H8v2H1v1.99h11.17C11.5 7.92 10.44 9.75 9 11.35 8.07 10.32 7.3 9.19 6.69 8h-2c.73 1.63 1.73 3.17 2.98 4.56l-5.09 5.02L4 19l5-5 3.11 3.11.76-2.04zM18.5 10h-2L12 22h2l1.12-3h4.75L21 22h2l-4.5-12zm-2.62 7l1.62-4.33L19.12 17h-3.24z\"/></svg></button><ul class="idioma-menu" id="idioma-menu" aria-label="${rotulo}">${itens}</ul>`;
  },
  'rodape-oficiais': () => RODAPE.oficiais.map(([t, h]) => `<li>${link(t + ' ↗︎', h)}</li>`).join(''),
  'rodape-contato': () => RODAPE.contato.map(([t, h]) => `<li>${link(t, h)}</li>`).join(''),
};

// a página: o <body> do index.html da template. A equipe só entra quando houver pessoas no config.js.
const comEquipe = EQUIPE.pessoas.length > 0;
const corpo = `<a class="pular" href="#servicos">${esc(UI.pular)}</a>
<!-- @secao filtros -->
<div class="mar" aria-hidden="true">
  <img class="mar__foto" src="assets/saltmere/img/mar.webp" alt="" width="1672" height="941" fetchpriority="high" decoding="async" draggable="false">
  <canvas class="mar__gl"></canvas>
</div>
<!-- @secao topo -->
<main>
  <!-- @secao hero -->
  <!-- @secao agencia -->
  <!-- @secao tela -->
  <div class="capitulo capitulo--foco"><!-- @secao foco --></div>
  <!-- as operações (os portos 01/05) saíram da página; as fotos delas seguem no filme do tablet (motion/filme.js) -->
  <div class="capitulo capitulo--servicos"><!-- @secao servicos --></div>
  ${comEquipe ? '<div class="capitulo capitulo--equipe"><!-- @secao equipe --></div>' : ''}
  <div class="capitulo capitulo--catalogo"><!-- @secao catalogo --></div>
  <div class="capitulo capitulo--pauta"><!-- @secao pauta --></div>
</main>
<!-- @secao rodape -->
<!-- @secao filme -->
<div class="grao" aria-hidden="true"></div>`;

const SECAO = /<!--\s*@secao\s+([\w-]+)\s*-->/g;
const inclui = (html) => html.replace(SECAO, (_, n) => inclui(ler(`secoes/${n}.html`)));
const monta = (html) => inclui(html)
  .replace(/<!--\s*@lista\s+([\w-]+)\s*-->/g, (_, n) => listas[n]())
  .replace(/<!--\s*@svg\s+([\w-]+)\s*-->/g, () => svg())
  .replace(/%linhas:([\w.]+)%/g, (_, c) => linhas(campo(c)))
  .replace(/%letras:([\w.]+)%/g, (_, c) => letras(campo(c)))
  .replace(/%texto:([\w.]+)%/g, (_, c) => esc(campo(c)))
  .replace(/%mailto:([\w.]+)%/g, (_, c) => esc(mailto(campo(c))))
  .replace(/%marca:([\w-]+)%/g, (_, c) => esc(MARCA[c] ?? ''))
  .replace(/(["'(])\.\/img\//g, '$1assets/saltmere/img/');


  let html = monta(corpo);
  if (numerosReais.length < 2) {
    html = html
      .replace(/<h3 class="foco__titulo-num[\s\S]*?<\/h3>\s*/, '')
      .replace(/<ul class="foco__numeros[\s\S]*?<\/ul>\s*/, '');
  }
  return { html, titulo: MARCA.titulo, descricao: MARCA.descricao };
}

const paginas = { pt: gera(PT, 'pt'), en: gera(EN, 'en') };
const saida = `// GERADO por scripts/saltmere/gera-html.mjs a partir de config.js, config.en.js e das seções da template Saltmere.
// Não edite à mão. Uma página por língua; a cotação e as notícias são componentes Angular que o HomeComponent põe nos lugares data-angular.
export const PAGINAS = ${JSON.stringify(paginas, null, 1)};
`;
writeFileSync(resolve(app, 'pagina.js'), saida);
console.log(`pagina.js gerado (pt ${paginas.pt.html.length}, en ${paginas.en.html.length} caracteres)`);
