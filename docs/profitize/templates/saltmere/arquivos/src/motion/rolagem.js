// A rolagem: Lenis alisando a roda e o trackpad, ligado ao ScrollTrigger do GSAP. Os capítulos são sticky de CSS, então
// nenhum pin do ScrollTrigger mexe no comprimento da página.
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);

const SUAVE = 0.11;          // quanto da distância que falta a rolagem anda por quadro
const RODA = 0.94;
const VIAGEM = 1.7;          // segundos de uma ida por âncora

export let lenis = null;

export function iniciaRolagem() {
  lenis = new Lenis({ lerp: SUAVE, smoothWheel: true, wheelMultiplier: RODA, touchMultiplier: 1 });
  lenis.on('scroll', ScrollTrigger.update);
  window.__lenis = lenis;      // testes automáticos rolam por aqui
  window.__st = ScrollTrigger;
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  lenis.stop();                // a entrada solta
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute('href').slice(1);
    if (!rolaPara(id)) return;
    e.preventDefault();
    history.replaceState(null, '', id ? `#${id}` : location.pathname);
  });
  document.addEventListener('focusin', (e) => {
    const el = e.target;
    if (!el.matches?.(':focus-visible')) return;
    const cap = el.closest('main > .capitulo');
    if (!cap || el === cap || cap.firstElementChild.offsetHeight > innerHeight + 1) return;
    requestAnimationFrame(() => lenis.scrollTo(cap, { immediate: true }));
  });
  return lenis;
}

/** Rola até a âncora. Dentro de um capítulo, o destino é o começo dele; o rodapé leva ao fim da página. */
export function rolaPara(id) {
  const alvo = id ? document.getElementById(id) : null;
  if (!lenis || (!alvo && id !== 'inicio' && id !== '')) return false;
  const fim = alvo?.closest('[data-rolagem="fim"]') && id === 'contato';
  const destino = !alvo || id === 'inicio' ? 0 : fim ? alvo : alvo.closest('.capitulo') ?? alvo;
  lenis.scrollTo(destino, { duration: VIAGEM, easing: (x) => 1 - Math.pow(1 - x, 4), immediate: document.documentElement.classList.contains('reduzido') });
  const foco = alvo ?? document.getElementById('inicio');
  if (foco) {
    if (foco.tabIndex < 0 && !foco.hasAttribute('tabindex')) foco.setAttribute('tabindex', '-1');
    foco.focus({ preventScroll: true });
  }
  return true;
}

export function soltaRolagem() {
  document.documentElement.classList.remove('abrindo');
  lenis?.start();
  ScrollTrigger.refresh();
}
