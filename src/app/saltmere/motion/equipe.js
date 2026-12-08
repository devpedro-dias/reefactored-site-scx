// A equipe: a foto respira um pouco com a rolagem; o parágrafo sobe pelo revela.js e as fichas abrem no hover (CSS).
import gsap from 'gsap';
import { reduzido } from './util.js';

const RESPIRA = { de: 1.09, ate: 1.02, desce: -4.5 };   // a foto chega um pouco maior e mais alta e assenta

export function iniciaEquipe() {
  const foto = document.querySelector('.equipe__foto img');
  if (!foto || reduzido()) return;
  gsap.fromTo(foto, { scale: RESPIRA.de, yPercent: RESPIRA.desce }, {
    scale: RESPIRA.ate, yPercent: 0, ease: 'none',
    scrollTrigger: { trigger: '.capitulo--equipe', start: 'top bottom', end: 'top top', scrub: true },
  });
}
