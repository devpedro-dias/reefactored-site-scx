// A tela das rotas: a ponte de comando de um navio ao anoitecer, com o filme da operação na tela do tablet da foto
// (src/gl/tela.js). A cena fica presa enquanto a câmera entra devagar em direção à tela; a tela liga quando o vidro
// inteiro já está na vista. O rótulo "Ver a operação" segue o cursor por cima da tela e clicar nela abre o filme.
// ?cockpit=monitor no endereço mostra a outra foto (o monitor no painel), para comparar.
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { criaTela, projeta } from '../gl/tela.js';
import { matrix3d } from '../gl/homografia.js';
import { TELA } from '../config.js';
import { reduzido, toque } from './util.js';
import { lenis } from './rolagem.js';

const SEGUE = 0.16;        // quanto do caminho até o cursor o rótulo anda por quadro (~0,35 s para assentar)
const ZOOM = [1, 1.38];    // a câmera do computador, do começo ao fim da cena presa (o celular usa o zoomCelular da foto)
const PARALAXE = 0.045;    // na entrada a foto anda mais devagar que a página (fração da altura da foto)
const LIGA_EM = 'top 40%'; // a tela liga quando o vidro inteiro já está na vista
const LIGA_DUR = 1.1;      // a tela ligando
const DESLIGA_DUR = 0.28;
const ALVO = [1000, 750];  // o tamanho de desenho do .tela__tela (a área de clique e a versão sem WebGL)

export function iniciaTela({ abreFilme }) {
  const raiz = document.documentElement;
  const secao = document.querySelector('.tela');
  if (!secao) return;
  const palco = secao.querySelector('.tela__palco');
  const canvas = secao.querySelector('.tela__gl');
  const foto = secao.querySelector('.tela__foto');
  const alvo = secao.querySelector('.tela__tela');
  const botao = secao.querySelector('.tela__botao');
  const celular = () => matchMedia('(max-width: 899px)').matches;

  // a foto escolhida no config ou a pedida no endereço; o WebGL e a <img> usam o mesmo arquivo (uma descarga só): a
  // grande quando a parte da foto que aparece, ampliada pela câmera, passa da pequena
  const cena = TELA.cockpits[new URLSearchParams(location.search).get('cockpit')] ?? TELA.cockpit;
  const zooms = () => (celular() ? cena.zoomCelular ?? [1, 1] : ZOOM);
  const [FW, FH] = cena.tamanho;
  const corte = Math.min(1, (innerWidth / innerHeight) / (FW / FH));
  const precisa = (Math.min(devicePixelRatio || 1, 1.5) * innerWidth * zooms()[1]) / corte;
  const arquivo = precisa > 1760 ? cena.foto : cena.fotoPequena;
  foto.removeAttribute('srcset');
  foto.src = arquivo;
  foto.alt = cena.alt;
  palco.style.setProperty('--foco-x', `${(cena.foco[0] * 100).toFixed(2)}%`);
  palco.style.setProperty('--foco-y', `${(cena.foco[1] * 100).toFixed(2)}%`);

  const cam = { zoom: zooms()[0], paralaxe: 0 };
  let tela = null;
  let viva = false;          // o WebGL já pinta (antes disso, e se ele falhar, vale a conta sem ele)
  let ativa = false;         // a seção está na tela

  // o .tela__tela em cima da tela da foto, seguindo a câmera (a cada quadro com o WebGL vivo, pela respiração)
  const encaixa = () => {
    const r = palco.getBoundingClientRect();
    const cantos = tela && viva ? tela.cantosNaCaixa() : projeta(cena, r.width, r.height, cam.zoom);
    alvo.style.transform = matrix3d(cantos, ALVO[0], ALVO[1]);
    palco.style.setProperty('--tela-x', `${((cantos[2][0] + cantos[3][0]) / 2).toFixed(1)}px`);
    palco.style.setProperty('--tela-y', `${((cantos[2][1] + cantos[3][1]) / 2).toFixed(1)}px`);
    palco.style.setProperty('--tela-cx', `${((cantos[0][0] + cantos[2][0]) / 2).toFixed(1)}px`);
    palco.style.setProperty('--tela-cy', `${((cantos[0][1] + cantos[2][1]) / 2).toFixed(1)}px`);
  };
  const aplicaCamera = () => {
    palco.style.setProperty('--zoom', cam.zoom.toFixed(4));
    if (tela) { tela.zoom = cam.zoom; tela.paralaxe = cam.paralaxe; }
    encaixa();
  };
  new ResizeObserver(() => { tela?.tamanhos(); encaixa(); }).observe(palco);
  // sem WebGL (ou se ele cair), a versão em CSS assume no mesmo lugar
  const semGl = () => {
    tela?.desliga();
    tela = null;
    viva = false;
    window.__tela = null;
    raiz.classList.remove('tela-viva');
    encaixa();
  };

  // o WebGL e as fotos só sobem depois da abertura da página e com a seção a menos de 60% de tela (a abertura não
  // divide a banda nem a linha principal com elas)
  const comeca = () => {
    tela = criaTela(canvas, {
      cena,
      foto,                                         // a própria <img> da página (uma descarga só)
      feed: secao.querySelector('.tela__proa'),     // idem, a proa da versão sem WebGL
      destinos: TELA.destinos,
      fonte: getComputedStyle(document.body).fontFamily,
      movimento: !reduzido(),
      respira: celular() ? [0, 1] : [1, 1],
      aoPintar: () => { if (viva) encaixa(); },
    });
    window.__tela = tela;   // para testes automáticos (ligar, zoom)
    if (!tela) return;
    canvas.addEventListener('tela:perdida', semGl);
    tela.pronto.then(() => {
      viva = true;
      raiz.classList.add('tela-viva');
      aplicaCamera();
      if (ativa) tela.liga();
      if (reduzido()) {
        // com movimento reduzido a tela já está ligada, como na versão sem WebGL
        tela.acesa = 1;
        return;
      }
      ScrollTrigger.create({
        trigger: secao, start: LIGA_EM,
        onEnter: () => gsap.to(tela, { acesa: 1, duration: LIGA_DUR, ease: 'none', overwrite: true }),
        onLeaveBack: () => gsap.to(tela, { acesa: 0, duration: DESLIGA_DUR, ease: 'power2.in', overwrite: true }),
      });
    }).catch((e) => { console.warn('[tela]', e); semGl(); });
  };
  const perto = new IntersectionObserver((itens) => {
    if (!itens.some((i) => i.isIntersecting)) return;
    perto.disconnect();
    comeca();
  }, { rootMargin: '60% 0px' });
  const observaDepoisDaAbertura = () => {
    if (!raiz.classList.contains('abrindo')) { perto.observe(secao); return; }
    const mo = new MutationObserver(() => {
      if (raiz.classList.contains('abrindo')) return;
      mo.disconnect();
      perto.observe(secao);
    });
    mo.observe(raiz, { attributes: true, attributeFilter: ['class'] });
  };
  observaDepoisDaAbertura();

  // a seção na tela: o laço do WebGL anda só aqui (e para por baixo do filme aberto)
  const filme = document.querySelector('.filme');
  ScrollTrigger.create({
    trigger: secao, start: 'top bottom', end: 'bottom top',
    onToggle: (st) => {
      ativa = st.isActive;
      if (ativa && !filme?.open) tela?.liga();
      else tela?.desliga();
    },
  });
  const abre = () => { tela?.desliga(); abreFilme?.(); };
  filme?.addEventListener('close', () => { if (ativa) tela?.liga(); });

  // a câmera: a foto anda mais devagar na entrada e, presa, entra devagar na direção da tela
  if (reduzido()) {
    const [z0, z1] = zooms();
    cam.zoom = (z0 + z1) / 2;
    aplicaCamera();
  } else {
    gsap.fromTo(cam, { paralaxe: -PARALAXE }, {
      paralaxe: 0, ease: 'none', onUpdate: aplicaCamera,
      scrollTrigger: { trigger: secao, start: 'top bottom', end: 'top top', scrub: true },
    });
    gsap.fromTo(cam, { zoom: () => zooms()[0] }, {
      zoom: () => zooms()[1], ease: 'power1.inOut', onUpdate: aplicaCamera,
      scrollTrigger: { trigger: secao, start: 'top top', end: 'bottom bottom', scrub: true, invalidateOnRefresh: true },
    });
  }
  aplicaCamera();

  // o rótulo segue o cursor por cima da tela. Ele mora em coordenadas da janela (só o desenho desconta o palco), para não
  // ficar para trás quando a página rola embaixo de um cursor parado
  if (!toque()) {
    const alvoXY = { x: 0, y: 0 };
    const pos = { x: 0, y: 0 };
    const ultimo = { x: -1, y: -1 };
    let dentro = false;
    let laco = 0;
    addEventListener('pointermove', (e) => { ultimo.x = e.clientX; ultimo.y = e.clientY; }, { passive: true });
    const anda = () => {
      pos.x += (alvoXY.x - pos.x) * SEGUE;
      pos.y += (alvoXY.y - pos.y) * SEGUE;
      const r = palco.getBoundingClientRect();
      botao.style.setProperty('--x', `${pos.x - r.left}px`);
      botao.style.setProperty('--y', `${pos.y - r.top}px`);
      if (dentro || Math.abs(alvoXY.x - pos.x) + Math.abs(alvoXY.y - pos.y) > 0.5) laco = requestAnimationFrame(anda);
      else laco = 0;
    };
    const mira = (x, y, pula) => {
      alvoXY.x = x - botao.offsetWidth / 2;
      alvoXY.y = y - botao.offsetHeight / 2;
      if (pula) { pos.x = alvoXY.x; pos.y = alvoXY.y; }
      if (!laco) laco = requestAnimationFrame(anda);
    };
    alvo.addEventListener('pointerenter', (e) => { dentro = true; palco.classList.add('segue'); mira(e.clientX, e.clientY, true); });
    alvo.addEventListener('pointermove', (e) => mira(e.clientX, e.clientY, false));
    alvo.addEventListener('pointerleave', () => { dentro = false; palco.classList.remove('segue'); });
    lenis?.on('scroll', () => {
      if (!ativa || ultimo.x < 0) return;
      const sob = document.elementFromPoint(ultimo.x, ultimo.y);
      const sobre = !!sob && alvo.contains(sob);
      palco.classList.toggle('segue', sobre);
      if (!sobre) { dentro = false; return; }
      mira(ultimo.x, ultimo.y, !dentro);
      dentro = true;
    });
    // pelo teclado: a página vai até a cena presa e o rótulo aparece no meio da tela
    botao.addEventListener('focus', () => {
      if (!botao.matches(':focus-visible')) return;
      const meio = secao.offsetTop + (secao.offsetHeight - innerHeight) * 0.6;
      if (lenis) lenis.scrollTo(meio, { immediate: true, force: true });
      else scrollTo(0, meio);
      requestAnimationFrame(() => requestAnimationFrame(() => {
        encaixa();
        const r = palco.getBoundingClientRect();
        const cs = getComputedStyle(palco);
        mira(r.left + parseFloat(cs.getPropertyValue('--tela-cx')), r.top + parseFloat(cs.getPropertyValue('--tela-cy')), true);
      }));
    });
  }
  alvo.addEventListener('click', abre);
  secao.querySelector('.tela__dica')?.addEventListener('click', abre);
  botao.addEventListener('click', (e) => { e.stopPropagation(); abre(); });
}
