// Gera src/app/saltmere/saltmere.css a partir das folhas da template Saltmere (scripts/saltmere/estilo/).
// Todo seletor passa a valer só com a classe `sm` no <html>, que a home liga ao entrar: assim o CSS da home
// não vaza para as outras páginas do site (que têm o seu próprio design system).
// Rodar depois de mexer em scripts/saltmere/estilo/: node scripts/saltmere/gera-css.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import postcss from 'postcss';

const aqui = import.meta.dirname;
const ordem = ['base', 'hero', 'agencia', 'cases', 'servicos', 'equipe', 'catalogo', 'rodape', 'filme'];
const fonte = ordem.map((n) => readFileSync(resolve(aqui, 'estilo', `${n}.css`), 'utf8')).join('\n');

// classes que os módulos ligam no <html>: o seletor que começa por uma delas se prende ao próprio html.sm
const ESTADO = ['js', 'abrindo', 'reduzido', 'toque', 'grao-mascara', 'filtros-on', 'mar-vivo', 'mar-coberto',
  'cta-sumido', 'topo-vivo', 'servicos-vivo', 'servicos-texto', 'rodape-vivo', 'tela-viva'];
const RAIZ = 'html.sm';

const prefixa = (sel) => {
  sel = sel.trim();
  if (sel === ':root' || sel === 'html') return RAIZ;
  if (sel.startsWith('html')) return RAIZ + sel.slice(4);
  // o primeiro composto (até o primeiro espaço ou combinador)
  const m = sel.match(/^([^\s>+~]+)(.*)$/s);
  const primeiro = m[1];
  const resto = m[2];
  const classes = [...primeiro.matchAll(/\.([\w-]+)/g)].map((x) => x[1]);
  if (classes.length && classes.every((c) => ESTADO.includes(c)) && /^(\.[\w-]+)+$/.test(primeiro)) {
    return RAIZ + primeiro + resto;
  }
  return `${RAIZ} ${sel}`;
};

const raiz = postcss.parse(fonte);
raiz.walkRules((regra) => {
  if (regra.parent?.type === 'atrule' && /keyframes/.test(regra.parent.name)) return;
  regra.selectors = regra.selectors.map(prefixa);
});
raiz.walkDecls((d) => {
  d.value = d.value.replace(/url\((['"]?)\/img\//g, 'url($1/assets/saltmere/img/');
});

// o que o src/styles.scss do site põe direto nos elementos e a template não espera (ela foi escrita sobre os padrões
// do navegador): volta ao padrão antes das regras da template, que vêm depois e ganham onde dizem algo
const neutraliza = `
html.sm { scroll-behavior: auto; scroll-padding-top: 0; }
html.sm body { line-height: normal; font-variant-numeric: normal; text-rendering: auto; transition: none; overflow-x: visible; }
html.sm :is(h1, h2, h3, h4, p) { font-family: revert; font-size: revert; font-weight: revert; line-height: revert; letter-spacing: revert; text-wrap: revert; font-variation-settings: revert; }
html.sm :target { scroll-margin-top: 0; }
`;
const cabeca = '/* GERADO por scripts/saltmere/gera-css.mjs a partir da template Saltmere (ProfitizeBuild). Não edite à mão. */\n' + neutraliza;
writeFileSync(resolve(aqui, '../../src/app/saltmere/saltmere.css'), cabeca + raiz.toString());
console.log('saltmere.css gerado');
