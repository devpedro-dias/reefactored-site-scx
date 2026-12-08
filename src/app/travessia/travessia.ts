/**
 * A travessia: a transição entre a home e as páginas de serviço com o navio e o
 * avião da abertura (as mesmas fotos recortadas que o mar da home usa).
 *
 * Ao clicar, o mar escuro sobe por cima da página e o navio (ou o avião, no
 * frete aéreo) entra pela esquerda até o meio da tela; aí a página troca. Na
 * página nova, o mar já está cobrindo tudo, o veículo segue do meio até sair
 * pela direita e o mar desce revelando a página.
 *
 * A troca é um carregamento inteiro (window.location), como os links da home já
 * fazem: os módulos de motion da Saltmere não têm "destroy". O estado passa de
 * uma página para a outra pelo sessionStorage.
 */

export type Veiculo = 'navio' | 'aviao';

const CHAVE = 'scx-travessia';
const IMG: Record<Veiculo, { src: string; largura: string; proporcao: number }> = {
  navio: { src: 'assets/saltmere/img/navio.webp', largura: 'min(78vw, 1100px)', proporcao: 1538 / 380 },
  aviao: { src: 'assets/saltmere/img/aviao.webp', largura: 'min(40vw, 520px)', proporcao: 689 / 546 },
};
const ENTRA_MS = 1050;
const SAI_MS = 1150;
const EXPO_OUT = 'cubic-bezier(.16, 1, .3, 1)';
const EXPO_IN = 'cubic-bezier(.7, 0, .84, 0)';

/** As rotas que fazem a travessia e o veículo de cada uma. */
export const ROTAS: Record<string, Veiculo> = {
  '/': 'navio',
  '/frete-maritimo': 'navio',
  '/frete-aereo': 'aviao',
  '/transporte-rodoviario': 'navio',
  '/desembaraco-aduaneiro': 'navio',
  '/seguro-carga': 'navio',
  '/contato': 'navio',
};

const reduzido = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

function montaCena(veiculo: Veiculo) {
  const cena = document.createElement('div');
  cena.className = 'travessia';
  cena.setAttribute('aria-hidden', 'true');
  cena.style.cssText = [
    'position:fixed', 'inset:0', 'z-index:200', 'pointer-events:none', 'overflow:hidden',
  ].join(';');

  const mar = document.createElement('div');
  mar.style.cssText = [
    'position:absolute', 'inset:0',
    "background:#040c0d url('assets/saltmere/img/mar.webp') center/cover no-repeat",
    'box-shadow:inset 0 0 0 100vmax rgba(4,12,13,.38)',
  ].join(';');

  const { src, largura, proporcao } = IMG[veiculo];
  const img = document.createElement('img');
  img.src = src;
  img.alt = '';
  img.decoding = 'async';
  img.style.cssText = [
    'position:absolute', 'left:50%', 'top:50%', `width:${largura}`, `aspect-ratio:${proporcao}`, 'height:auto',
    'margin-left:calc(' + largura + ' / -2)', 'translate:0 -50%', 'will-change:transform',
    'filter:drop-shadow(0 28px 30px rgba(0,0,0,.55))',
  ].join(';');

  cena.append(mar, img);
  document.body.append(cena);
  return { cena, mar, img };
}

/** Sai da página atual com a travessia e abre `href`. */
export function partir(href: string, veiculo: Veiculo): void {
  try { sessionStorage.setItem(CHAVE, veiculo); } catch { /* sem storage: só não há chegada animada */ }
  if (reduzido()) { window.location.assign(href); return; }

  const { mar, img } = montaCena(veiculo);
  mar.animate([{ clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: ENTRA_MS * 0.7, easing: EXPO_OUT, fill: 'both' });
  const anda = img.animate(
    [{ transform: 'translateX(-100vw)' }, { transform: 'translateX(0)' }],
    { duration: ENTRA_MS, easing: EXPO_OUT, fill: 'both' },
  );
  // a página nova começa a carregar quando o veículo já está quase parado no meio
  anda.finished.then(() => window.location.assign(href));
}

/** Na página que abriu: se veio de uma travessia, o veículo termina de passar e o mar sai de cima. */
export function chegar(): void {
  let veiculo: Veiculo | null = null;
  try {
    veiculo = sessionStorage.getItem(CHAVE) as Veiculo | null;
    sessionStorage.removeItem(CHAVE);
  } catch { /* sem storage */ }
  // o fundo de mar que o index.html pinta antes do Angular subir sai quando a cena assume (ou se não há cena)
  const fundo = () => document.getElementById('travessia-fundo')?.remove();
  if (!veiculo || !(veiculo in IMG) || reduzido()) { fundo(); return; }

  const { cena, mar, img } = montaCena(veiculo);
  fundo();
  const inicio = () => {
    img.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(110vw)' }], { duration: SAI_MS, easing: EXPO_IN, fill: 'both' });
    mar.animate(
      [{ clipPath: 'inset(0 0 0 0)' }, { clipPath: 'inset(0 0 100% 0)' }],
      { duration: SAI_MS * 0.75, delay: SAI_MS * 0.45, easing: 'cubic-bezier(.65, 0, .35, 1)', fill: 'both' },
    ).finished.then(() => cena.remove());
  };
  // espera a foto do veículo para ele não "piscar" vazio; no máximo meio segundo
  if (img.complete) requestAnimationFrame(inicio);
  else {
    const t = setTimeout(inicio, 500);
    img.addEventListener('load', () => { clearTimeout(t); inicio(); }, { once: true });
  }
}

/**
 * Liga a travessia nos cliques em links para as rotas acima (dentro de `raiz`). Devolve a função que desliga.
 * Clique com modificador (nova aba) e links para a própria página seguem o normal.
 */
export function ligaLinks(raiz: HTMLElement): () => void {
  // as fotos do navio, do avião e do mar já ficam no cache: no clique o veículo entra sem esperar a rede
  for (const src of [IMG.navio.src, IMG.aviao.src, 'assets/saltmere/img/mar.webp']) new Image().src = src;
  const aoClicar = (e: MouseEvent) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = (e.target as Element | null)?.closest?.('a[href]') as HTMLAnchorElement | null;
    if (!a || a.target === '_blank') return;
    const url = new URL(a.href, location.href);
    if (url.origin !== location.origin || url.hash) return;
    const veiculo = ROTAS[url.pathname];
    if (!veiculo || url.pathname === location.pathname) return;
    e.preventDefault();
    e.stopPropagation();
    partir(url.pathname, veiculo === 'navio' && ROTAS[location.pathname] === 'aviao' && url.pathname === '/' ? 'aviao' : veiculo);
  };
  raiz.addEventListener('click', aoClicar, true);
  return () => raiz.removeEventListener('click', aoClicar, true);
}
