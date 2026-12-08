// As entradas de texto da página: parágrafos grandes linha por linha, rótulos e listas de dentro do corte. Cada bloco
// sobe uma vez, quando chega a ~84% da tela.
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { partirLinhas, escondeLinhas, sobeLinhas, FORA, aoMudarLargura, reduzido } from './util.js';

const ENTRA = 'top 84%';
const PARAGRAFO = { passo: 0.066, dur: 1.02 };
const NUMEROS = { dur: 0.86, passo: 0.074, desce: 13 };

export function iniciaRevela() {
  // os parágrafos grandes: partidos nas linhas da largura atual (refeitos quando a largura muda)
  const blocos = [...document.querySelectorAll('[data-linhas]')].map((el) => ({ el, visto: false, linhas: [] }));
  const parte = (b) => {
    b.linhas = partirLinhas(b.el);
    if (!b.visto) gsap.set(b.linhas, { yPercent: FORA });
  };
  blocos.forEach(parte);
  blocos.forEach((b) => ScrollTrigger.create({
    trigger: b.el, start: ENTRA, once: true,
    onEnter: () => { b.visto = true; sobeLinhas(b.linhas, PARAGRAFO); },
  }));
  aoMudarLargura(() => { blocos.forEach(parte); ScrollTrigger.refresh(); });
  // a fonte de verdade quebra as linhas em outro lugar que a reserva: refaz quando ela chega
  document.fonts.ready.then(() => { blocos.forEach(parte); ScrollTrigger.refresh(); });

  // rótulos e listas: os spans dentro de .corte, agrupados por bloco
  const grupos = ['.agencia .cabeca', '.tela__rotulo', '.foco .cabeca', '.foco__titulo-num', '.servicos .cabeca', '.equipe .cabeca', '.catalogo .cabeca', '.pauta .cabeca', '.contato .cabeca', '.contato__pergunta', '.contato__email', '.rodape__pagina', '.rodape__redes'];
  for (const sel of grupos) {
    for (const el of document.querySelectorAll(sel)) {
      const achadas = el.querySelectorAll('.corte > span');
      if (!achadas.length) continue;
      const spans = escondeLinhas(achadas);
      ScrollTrigger.create({ trigger: el, start: ENTRA, once: true, onEnter: () => sobeLinhas(spans, { passo: 0.058 }) });
    }
  }
  // a linha do pé fica no fim da página: o gatilho tem que cair antes da rolagem máxima
  const pe = document.querySelector('.rodape__pe');
  if (pe) {
    const spans = escondeLinhas(pe.querySelectorAll('.corte > span'));
    ScrollTrigger.create({ trigger: pe, start: 'top bottom', once: true, onEnter: () => sobeLinhas(spans, { atraso: 0.15, passo: 0.058 }) });
  }
  // as linhas dos números entram uma por uma, com a régua crescendo
  const numeros = document.querySelectorAll('.foco__numero');
  if (numeros.length) {
    // opacidade (não autoAlpha): a tabela fica na árvore de acessibilidade antes de aparecer
    const r = reduzido();
    gsap.set(numeros, { opacity: 0, y: r ? 0 : NUMEROS.desce });
    ScrollTrigger.create({
      trigger: '.foco__numeros', start: ENTRA, once: true,
      onEnter: () => gsap.to(numeros, { opacity: 1, y: 0, duration: r ? 0.01 : NUMEROS.dur, ease: 'expo.out', stagger: r ? 0 : NUMEROS.passo }),
    });
  }
}
