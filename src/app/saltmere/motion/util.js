// Peças de motion usadas pela página inteira.
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

export const reduzido = () => document.documentElement.classList.contains('reduzido');
export const toque = () => document.documentElement.classList.contains('toque');

export const FORA = 114;       // o deslocamento de quem está escondido dentro do corte (em % da própria linha)
export const LINHA_DUR = 0.98; // quanto uma linha leva para subir
export const LINHA_PASSO = 0.063; // o atraso de uma linha para a seguinte

/** Esconde as linhas (spans dentro de .corte ou .linha) para a entrada. */
export function escondeLinhas(alvo) {
  const linhas = gsap.utils.toArray(alvo);
  gsap.set(linhas, { yPercent: FORA });
  return linhas;
}

/** Linhas sobem de dentro do corte, uma depois da outra (com movimento reduzido, todas juntas e na hora). */
export function sobeLinhas(linhas, { atraso = 0, passo = LINHA_PASSO, dur = LINHA_DUR } = {}) {
  const r = reduzido();
  return gsap.to(linhas, { yPercent: 0, duration: r ? 0.01 : dur, ease: 'expo.out', stagger: r ? 0 : passo, delay: r ? 0 : atraso, overwrite: 'auto' });
}

/**
 * Parte um parágrafo nas linhas que ele ocupa na largura atual: cada linha vira .linha > span, para subir de dentro
 * dela. Guarda o texto original e refaz em outra largura (chamar de novo no redimensionamento).
 */
export function partirLinhas(el) {
  const texto = el.dataset.original ?? (el.dataset.original = el.textContent.trim().replace(/\s+/g, ' '));
  el.textContent = '';
  // cada palavra num span e os espaços como texto solto entre eles: um span que começa com espaço mede a linha errada
  // no Safari (o espaço fica no fim da linha de cima)
  const palavras = texto.split(' ').map((p, i) => {
    if (i) el.appendChild(document.createTextNode(' '));
    const s = document.createElement('span');
    s.textContent = p;
    el.appendChild(s);
    return s;
  });
  const grupos = [];
  let topo = null;
  for (const s of palavras) {
    const y = s.getClientRects()[0]?.top ?? s.offsetTop;
    if (topo === null || Math.abs(y - topo) > 2) { grupos.push([]); topo = y; }
    grupos[grupos.length - 1].push(s.textContent);
  }
  el.textContent = '';
  for (const g of grupos) {
    const linha = document.createElement('span');
    linha.className = 'linha';
    const dentro = document.createElement('span');
    dentro.textContent = g.join(' ');
    linha.appendChild(dentro);
    el.appendChild(linha);
  }
  return [...el.querySelectorAll('.linha > span')];
}

/** Espera uma imagem carregar e decodificar (sem travar quando já está pronta ou falha). */
export function pronta(img) {
  if (img.complete && img.naturalWidth) return img.decode ? img.decode().catch(() => {}) : Promise.resolve();
  return new Promise((ok) => {
    img.addEventListener('load', () => (img.decode ? img.decode().catch(() => {}).then(ok) : ok()), { once: true });
    img.addEventListener('error', ok, { once: true });
  });
}

/** Faz uma palavra caber numa largura: mede a 100 px e devolve o tamanho de fonte. */
export function cabe(el, largura, { min = 10, max = 2000 } = {}) {
  const antes = el.style.fontSize;
  el.style.fontSize = '100px';
  const w = el.getBoundingClientRect().width;
  el.style.fontSize = antes;
  if (!w) return null;
  return Math.max(min, Math.min(max, (100 * largura) / w));
}

/**
 * ScrollTrigger.refresh(), mas no toque só depois que a rolagem para (~1/4 s sem rolar). No iOS, recalcular no meio de
 * uma rolagem com inércia corta a inércia e reposiciona a página (o "tranco"). Chamadas seguidas viram uma só.
 */
let ultimaRolagem = 0;
let refreshPendente = 0;
addEventListener('scroll', () => { ultimaRolagem = performance.now(); }, { passive: true });
export function atualizaGatilhos() {
  clearTimeout(refreshPendente);
  const espera = () => {
    const parado = performance.now() - ultimaRolagem;
    if (toque() && parado < 260) { refreshPendente = setTimeout(espera, 260 - parado); return; }
    ScrollTrigger.refresh();
  };
  refreshPendente = setTimeout(espera, 0);
}

/** Liga a cada redimensionamento de largura (a altura do celular mexe com a barra do navegador). */
export function aoMudarLargura(fn, espera = 160) {
  let w = innerWidth;
  let t = 0;
  addEventListener('resize', () => {
    if (innerWidth === w) return;
    w = innerWidth;
    clearTimeout(t);
    t = setTimeout(fn, espera);
  });
}
