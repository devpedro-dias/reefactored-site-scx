// As operações: cada destino entra com a foto subindo por cima do anterior (com um pouco de paralaxe dentro dela) e o
// nome letra por letra de dentro da linha; os dados do pé sobem logo depois. No celular, o nome cabe na largura.
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { escondeLinhas, sobeLinhas, reduzido, toque, cabe, aoMudarLargura, FORA } from './util.js';

const PARALAXE = 13;          // % da foto que ela sobe por dentro enquanto o capítulo chega
const LETRA_PASSO = 0.044;
const LETRA_DUR = 0.96;
const ENTRA = 'top 62%';

export function iniciaCases() {
  const cases = [...document.querySelectorAll('.case')];
  const r = reduzido();
  for (const c of cases) {
    const cena = c.querySelector('.case__cena');
    const foto = c.querySelector('.case__foto');
    const letras = c.querySelectorAll('.case__letra');
    const dados = escondeLinhas(c.querySelectorAll('.case__dados .corte > span, .case__link .corte > span'));
    gsap.set(letras, { yPercent: FORA });
    const conta = c.querySelector('.case__conta');
    gsap.set(conta, { autoAlpha: 0 });

    if (!r) {
      gsap.fromTo(foto, { yPercent: -PARALAXE, scale: 1.12 }, {
        yPercent: 0, scale: 1.04, ease: 'none',
        scrollTrigger: { trigger: c, start: 'top bottom', end: 'top top', scrub: true },
      });
    }
    ScrollTrigger.create({
      trigger: c, start: ENTRA, once: true,
      onEnter: () => {
        gsap.to(letras, { yPercent: 0, duration: r ? 0.01 : LETRA_DUR, ease: 'expo.out', stagger: r ? 0 : LETRA_PASSO });
        sobeLinhas(dados, { atraso: r ? 0 : 0.35, passo: 0.05 });
        gsap.to(conta, { autoAlpha: 1, duration: 0.6, delay: r ? 0 : 0.5 });
      },
    });
    // só a operação da vez e as vizinhas ficam promovidas na placa de vídeo
    ScrollTrigger.create({
      trigger: c, start: 'top bottom', end: 'bottom top',
      onToggle: (st) => { foto.style.willChange = st.isActive ? 'transform' : 'auto'; },
    });
    void cena;
  }

  // no celular, o nome mais comprido cabe na largura
  const ajusta = () => {
    if (innerWidth >= 900) return;
    const nomes = document.querySelectorAll('.case__nome');
    if (!nomes.length) return;
    // a margem real (o left do nome), não o texto da variável CSS
    const util = innerWidth - 2 * (parseFloat(getComputedStyle(nomes[0]).left) || 16);
    let menor = Infinity;
    for (const n of nomes) {
      const tam = cabe(n, util);
      if (tam) menor = Math.min(menor, tam);
    }
    if (menor < Infinity) document.documentElement.style.setProperty('--nome-max', `${menor.toFixed(1)}px`);
  };
  document.fonts.ready.then(ajusta);
  aoMudarLargura(ajusta);
  void toque;
}
