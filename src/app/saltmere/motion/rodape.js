// O rodapé: a palavra gigante no mar de noite, com o mesmo efeito do cursor da hero e o mesmo mar vivo (o navio passa
// acima da palavra; na primeira vez que aparece, ela cresce do meio). O botão de cotação some quando o rodapé chega.
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { criaMar } from '../gl/mar.js';
import { reduzido, toque, cabe, aoMudarLargura } from './util.js';

const LARGURA = 0.985;
const NOITE = 0.5;
const FORMA_DUR = 2.5;     // a palavra do rodapé crescendo do meio na primeira vez
const CENA = { navioY: 0.62, navioYEmPe: 0.47, navioFase: 0.56 };   // o navio passa acima da palavra, em outro ponto da volta

export function iniciaRodape() {
  const raiz = document.documentElement;
  const caixa = document.querySelector('.rodape__palavra');
  const txt = document.querySelector('.rodape__palavra-txt');
  const canvas = document.querySelector('.rodape__gl');
  if (!caixa || !txt) return;

  const ajusta = () => {
    // o p da palavra já vai de margem a margem: a largura dele é a útil
    const util = txt.getBoundingClientRect().width * LARGURA;
    // mede só as letras (o p ocupa a largura inteira)
    const medida = document.createElement('span');
    medida.style.cssText = 'position:absolute;visibility:hidden;white-space:nowrap;font-weight:700;letter-spacing:-.034em';
    medida.textContent = txt.textContent;
    txt.appendChild(medida);
    const tam = cabe(medida, util, { min: 40 });
    medida.remove();
    if (!tam) return;
    raiz.style.setProperty('--palavra-pe', `${tam.toFixed(2)}px`);
    // a medida acima é de um texto corrido; as letras da palavra são caixas separadas (sem o kerning entre elas) e saíam
    // ~1,5% mais largas, cortando o X na borda: corrige pela largura de verdade das letras
    const ls = [...txt.querySelectorAll('.l')].map((l) => l.getBoundingClientRect());
    const real = ls.length ? Math.max(...ls.map((r) => r.right)) - Math.min(...ls.map((r) => r.left)) : 0;
    if (real > util) raiz.style.setProperty('--palavra-pe', `${(tam * util / real).toFixed(2)}px`);
  };
  document.fonts.ready.then(() => { ajusta(); ScrollTrigger.refresh(); });
  aoMudarLargura(() => { ajusta(); ScrollTrigger.refresh(); });

  // o PT / EN da barra de cima fica à esquerda do botão de cotação: a largura dele muda com a língua
  const ctaFixo = document.querySelector('.cta-fixo');
  const medeCta = () => { if (ctaFixo) raiz.style.setProperty('--cta-w', `${ctaFixo.offsetWidth}px`); };
  medeCta();
  document.fonts.ready.then(medeCta);
  aoMudarLargura(medeCta);

  // o botão redondo de voltar ao topo aparece quando a abertura já saiu da tela
  ScrollTrigger.create({
    trigger: '.hero', start: 'bottom 40%',
    onEnter: () => raiz.classList.add('topo-vivo'),
    onLeaveBack: () => raiz.classList.remove('topo-vivo'),
  });

  // o botão de cotação sai de cena quando o rodapé chega perto do topo
  ScrollTrigger.create({
    trigger: '.rodape', start: 'top 12%',
    onEnter: () => raiz.classList.add('cta-sumido'),
    onLeaveBack: () => raiz.classList.remove('cta-sumido'),
  });

  const mar = canvas ? criaMar(canvas, { foto: 'assets/saltmere/img/mar.webp', palavra: txt, noite: NOITE, fixo: false, movimento: !reduzido(), toque: toque(), cena: CENA }) : null;
  if (!mar) return;
  window.__marRodape = mar;      // os testes leem o estado daqui
  let formou = false;
  mar.forma = 1;
  canvas.addEventListener('mar:perdido', () => { raiz.classList.remove('rodape-vivo'); mar.desliga(); });
  mar.pronto.then(async () => {
    await document.fonts.ready;
    ajusta();
    mar.reescreve();
    raiz.classList.add('rodape-vivo');
    ScrollTrigger.create({
      trigger: canvas, start: 'top bottom', end: 'bottom top',
      onToggle: (st) => {
        if (!st.isActive) { mar.desliga(); return; }
        mar.liga();
        if (!formou) {
          formou = true;
          gsap.to(mar, { forma: 0, duration: reduzido() ? 0.01 : FORMA_DUR, ease: 'power3.out', delay: 0.15, onComplete: () => mar.ondas(!reduzido()) });
        }
      },
    });
  }).catch((e) => console.warn('[rodapé]', e));
  aoMudarLargura(() => requestAnimationFrame(() => mar.reescreve()));
}
