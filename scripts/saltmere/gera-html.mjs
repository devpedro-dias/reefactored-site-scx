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
copyFileSync(resolve(app, 'config.js'), join(tmp, 'config.mjs'));
const DADOS = await import(pathToFileURL(join(tmp, 'config.mjs')).href);

const ler = (p) => readFileSync(resolve(aqui, p), 'utf8');
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const dois = (n) => String(n).padStart(2, '0');
const fora = (url) => (/^https?:/.test(url) ? ' target="_blank" rel="noopener"' : '');
const campo = (caminho) => caminho.split('.').reduce((o, k) => o?.[k], DADOS) ?? '';
const corte = (html) => `<span class="corte"><span>${html}</span></span>`;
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

const { MARCA, TELA, FOCO, CASES, CASES_ROTULO, CASES_LINK, SERVICOS, CATALOGO, EQUIPE, RODAPE } = DADOS;
const mailto = (email) => `mailto:${email}`;
const link = (texto, href) => (!href || href === '#'
  ? corte(esc(texto))
  : `<a href="${esc(href)}"${fora(href)}>${corte(esc(texto))}</a>`);

const listas = {
  destinos: () => [...TELA.destinos, ...TELA.destinos].map((d, i) => `<li${i >= TELA.destinos.length ? ' aria-hidden="true"' : ''}>${esc(d)}</li>`).join(''),
  'foco-textos': () => FOCO.textos.map((t) => `<p class="foco__texto" data-linhas>${esc(t)}</p>`).join(''),
  // número ainda sem valor real ([preencher]) não aparece: a linha entra sozinha quando o valor chegar no config.js
  'foco-numeros': () => FOCO.numeros.filter(([, valor]) => !String(valor).includes('[preencher]')).map(([rotulo, valor]) => `<li class="foco__numero"><span class="foco__rotulo-num">${esc(rotulo)}</span><span class="foco__valor">${esc(valor)}</span></li>`).join(''),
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
  'rodape-oficiais': () => RODAPE.oficiais.map(([t, h]) => `<li>${link(t + ' ↗', h)}</li>`).join(''),
  'rodape-contato': () => RODAPE.contato.map(([t, h]) => `<li>${link(t, h)}</li>`).join(''),
};

// a página: o <body> do index.html da template. A equipe só entra quando houver pessoas no config.js.
const comEquipe = EQUIPE.pessoas.length > 0;
const corpo = `<a class="pular" href="#servicos">Pular para os serviços</a>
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

const html = monta(corpo);
const saida = `// GERADO por scripts/saltmere/gera-html.mjs a partir de config.js e das seções da template Saltmere. Não edite à mão.
export const PAGINA = ${JSON.stringify(html)};
export const TITULO = ${JSON.stringify(MARCA.titulo)};
export const DESCRICAO = ${JSON.stringify(MARCA.descricao)};
`;
writeFileSync(resolve(app, 'pagina.js'), saida);
console.log(`pagina.js gerado (${html.length} caracteres, equipe: ${comEquipe ? 'sim' : 'não'})`);
