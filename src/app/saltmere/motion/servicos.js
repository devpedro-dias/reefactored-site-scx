// Os serviços: as palavras gigantes do mesmo tamanho (a mais comprida ocupa ~88% da largura). Cada linha entra com as
// letras subindo de baixo e girando para trás, em ordem embaralhada; depois a equipe sobe por cima da cena. No
// computador, quando a entrada acaba, o motor do mar da hero (src/gl/mar.js, com a foto da névoa no lugar do mar, sem
// navio nem avião) assume as palavras: o cursor quebra as letras como na hero, deixa a névoa clara na foto e de vez em
// quando um traço invisível corta as palavras sozinho.
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { criaMar } from '../gl/mar.js';
import { reduzido, toque, cabe, aoMudarLargura, atualizaGatilhos } from './util.js';

const LARGURA = 0.88;
const TETO = 0.148;        // a palavra nunca passa desta fração da altura da tela
const DUR = 1.06;
const GIRO = -28;          // graus em X no começo
const ESPALHA = 0.38;      // segundos em que os começos das letras se espalham
const LINHA_PASSO = 0.11;  // o atraso de uma linha para a seguinte
const NOITE = 0.08;        // a foto um pouco abaixo (era a <img> a 92% sobre o fundo escuro)

export function iniciaServicos() {
  const raiz = document.documentElement;
  const secao = document.querySelector('.servicos');
  const lista = document.querySelector('.servicos__lista');
  if (!lista) return;
  const palavras = [...lista.querySelectorAll('.servico__palavra')];
  const ajusta = () => {
    const util = lista.getBoundingClientRect().width * LARGURA;
    let menor = Infinity;
    for (const p of palavras) {
      const tam = cabe(p, util);
      if (tam) menor = Math.min(menor, tam);
    }
    if (menor < Infinity) lista.style.setProperty('--servico-tam', `${Math.min(menor, innerHeight * TETO).toFixed(1)}px`);
  };
  document.fonts.ready.then(() => { ajusta(); atualizaGatilhos(); });

  // o efeito do cursor só no computador (no toque não há cursor)
  const canvas = secao?.querySelector('.servicos__gl');
  const mar = canvas && !toque()
    ? criaMar(canvas, { foto: 'assets/saltmere/img/servicos.webp', palavra: lista, noite: NOITE, fixo: false, movimento: !reduzido(), toque: false, cena: { navio: false, aviao: false, agua: false } })
    : null;
  let entrou = false;
  const assume = () => {
    if (!mar || !raiz.classList.contains('servicos-vivo')) return;
    mar.reescreve();
    mar.forma = 0;
    raiz.classList.add('servicos-texto');
    mar.ondas(!reduzido());
  };
  if (mar) {
    mar.forma = 1;   // as palavras do WebGL ficam escondidas até a entrada das letras acabar
    canvas.addEventListener('mar:perdido', () => { raiz.classList.remove('servicos-vivo', 'servicos-texto'); mar.desliga(); });
    mar.pronto.then(async () => {
      await document.fonts.ready;
      raiz.classList.add('servicos-vivo');
      ScrollTrigger.create({
        trigger: secao, start: 'top bottom', end: 'bottom top',
        onToggle: (st) => (st.isActive ? mar.liga() : mar.desliga()),
      });
      if (entrou) assume();
    }).catch((e) => console.warn('[serviços]', e));
  }
  aoMudarLargura(() => { ajusta(); requestAnimationFrame(() => mar?.reescreve()); });

  // a cena fica presa: as linhas entram em sequência quando ela chega, não quando cada palavra cruza a tela
  const r = reduzido();
  if (toque() && !r) {
    // no toque: cada palavra sobe inteira, uma depois da outra (as letras soltas girando pareciam se desmontar na rolagem)
    gsap.set(palavras, { yPercent: 40, autoAlpha: 0 });
    ScrollTrigger.create({
      trigger: '.servicos', start: 'top 75%', once: true,
      onEnter: () => gsap.to(palavras, { yPercent: 0, autoAlpha: 1, duration: 0.9, ease: 'expo.out', stagger: 0.08 }),
    });
    window.__marServicos = mar;
    return;
  }
  const porLinha = palavras.map((p) => p.querySelectorAll('.l'));
  porLinha.forEach((letras) => gsap.set(letras, { yPercent: r ? 0 : 108, rotationX: r ? 0 : GIRO }));
  ScrollTrigger.create({
    trigger: '.servicos', start: 'top 62%', once: true,
    onEnter: () => {
      const tl = gsap.timeline({ onComplete: () => { entrou = true; assume(); } });
      porLinha.forEach((letras, i) => tl.to(letras, {
        yPercent: 0, rotationX: 0, duration: r ? 0.01 : DUR, ease: 'expo.out',
        stagger: r ? 0 : { amount: ESPALHA, from: 'random' },
      }, r ? 0 : i * LINHA_PASSO));
    },
  });
  window.__marServicos = mar;   // para os testes
}
