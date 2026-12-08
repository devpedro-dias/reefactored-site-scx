// A hero: o mar vivo preso atrás da página (o navio passando) e, na abertura, uma passada só de um avião perto da câmera,
// grande o bastante para cobrir a tela, com o corpo no meio da palavra: a palavra aparece por onde ele passou e o resto
// (símbolo, rótulos, chamada, cotação, cidades) sobe de dentro das linhas quando a cauda dele passa por cada peça. Depois
// a palavra quebra no cursor. Ao rolar, a palavra sobe com a página, o mar anda menos e escurece até a agência; quando as
// operações cobrem a tela, o mar para de desenhar.
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { criaMar } from '../gl/mar.js';
import { escondeLinhas, sobeLinhas, reduzido, toque, cabe, aoMudarLargura, atualizaGatilhos } from './util.js';
import { lenis } from './rolagem.js';

const LARGURA_PALAVRA = 0.985;  // quanto da largura útil a palavra ocupa
const NOITE_MAX = 0.84;         // o quanto o mar escurece embaixo da agência
const NOITE_DE = 0.12;          // começa a escurecer em 12% da primeira tela...
const NOITE_ATE = 0.95;         // ...e chega ao fundo em 95%
const ENTRADA = { zoom: 7.5, forma: 2.6, atrasoForma: 0.5, aviao: 0.3, esperaAviao: 2.5 };   // aviao: o mar sozinho antes da passada
const EMPURRA = 1.035;        // a câmera entra devagar no mar durante a entrada (dolly)
const MARE_PAUSA = 1.5;       // segundos parados entre uma maré e outra nas cidades
const SIMBOLO_DUR = 1.06;     // o símbolo sobe e aparece
const CTA_DUR = 1.0;

const ease = (x) => x * x * (3 - 2 * x);

export function iniciaHero() {
  const raiz = document.documentElement;
  const h1 = document.querySelector('.hero__palavra');
  const txt = h1.querySelector('.hero__palavra-txt');
  const canvas = document.querySelector('.mar__gl');
  // no toque, a altura da abertura fica fixa em px (a da primeira tela, com a barra do Safari aparecendo)
  if (toque()) raiz.style.setProperty('--hero-h', `${Math.max(480, innerHeight)}px`);

  // a palavra ocupa a largura inteira (o nome pode mudar no config; a conta é feita na hora)
  // a largura das letras de uma linha (sem o espaço depois da última)
  const larguraLetras = (linha) => {
    const rs = [...linha.querySelectorAll('.l')].map((l) => l.getBoundingClientRect());
    const espaco = parseFloat(getComputedStyle(linha).letterSpacing) || 0;
    return rs.length ? Math.max(...rs.map((r) => r.right)) - Math.min(...rs.map((r) => r.left)) - espaco : 0;
  };
  const ajusta = () => {
    // a 2ª linha (AGENCIAMENTOS) na mesma largura de letras da 1ª (SCX): a proporção vale em qualquer tamanho
    const [l1, l2] = txt.querySelectorAll('.hero__linha');
    if (l1 && l2) {
      const em = parseFloat(getComputedStyle(txt).getPropertyValue('--sub-em')) || 0.2;
      const a = larguraLetras(l1);
      const b = larguraLetras(l2);
      if (a && b) txt.style.setProperty('--sub-em', (em * a / b).toFixed(5));
    }
    const util = h1.getBoundingClientRect().width * LARGURA_PALAVRA;
    let tam = cabe(txt, util, { min: 40 });
    if (!tam) return;
    h1.style.setProperty('--palavra-tam', `${tam.toFixed(2)}px`);
    cabeNaAltura(tam);
  };

  // a palavra (as duas linhas) também tem que caber na altura: entre o símbolo no alto e a chamada no pé, com folga.
  // Numa tela larga e baixa, a largura sozinha deixava o SCX cortado em cima e AGENCIAMENTOS em cima dos textos do pé.
  // Depois de caber, o par fica centrado nesse vão (--palavra-dy).
  const ALTURA_MAIUSCULA = 0.72;   // a altura das maiúsculas da Instrument Sans, em em
  const cabeNaAltura = (tam) => {
    const bases = txt.querySelectorAll('.base');
    const simbolo = document.querySelector('.hero__simbolo');
    const chamada = document.querySelector('.hero__chamada');
    if (!bases.length || !simbolo || !chamada) return;
    const hero = h1.parentElement.getBoundingClientRect();
    const margem = parseFloat(getComputedStyle(h1).left) || 16;
    const folga = Math.max(16, innerHeight * 0.035);
    const cima = hero.top + margem + simbolo.offsetHeight + folga;
    // embaixo, na tela deitada, sobra o vão por onde o navio passa (entre AGENCIAMENTOS e a chamada)
    const deitada = innerWidth > innerHeight;
    const baixo = chamada.getBoundingClientRect().top - (deitada ? Math.max(folga, innerWidth * 0.07) : folga);
    const mede = (t) => {
      const b0 = bases[0].getBoundingClientRect().top;
      const b1 = bases[bases.length - 1].getBoundingClientRect().top;
      return { topo: b0 - ALTURA_MAIUSCULA * t, pe: b1 };
    };
    let m = mede(tam);
    const altura = m.pe - m.topo;
    const vao = baixo - cima;
    if (altura > vao && vao > 0) {
      tam = Math.max(40, tam * (vao / altura));
      h1.style.setProperty('--palavra-tam', `${tam.toFixed(2)}px`);
      m = mede(tam);
    }
    const dy = parseFloat(h1.style.getPropertyValue('--palavra-dy')) || 0;
    const centro = (m.topo + m.pe) / 2;
    h1.style.setProperty('--palavra-dy', `${(dy + (cima + baixo) / 2 - centro).toFixed(1)}px`);
  };
  ajusta();

  const linhasTopo = escondeLinhas('.hero__topo .corte > span');
  const role = document.querySelector('.hero__role');
  const num = escondeLinhas('.hero__num .corte > span');
  const simbolo = document.querySelector('.hero__simbolo');
  const cta = escondeLinhas('.cta-fixo .corte > span');
  // as cidades, no alto à esquerda: as letras sobem uma a uma
  const roleSpan = role.querySelector('.corte > span');
  roleSpan.innerHTML = [...roleSpan.textContent].map((l) => `<span class="l">${l === ' ' ? '&nbsp;' : l}</span>`).join('');
  const roleLetras = escondeLinhas(role.querySelectorAll('.l'));
  gsap.set(roleSpan, { yPercent: 0 });
  gsap.set(simbolo, { autoAlpha: 0, yPercent: 26 });
  const ctaEl = document.querySelector('.cta-fixo');
  if (!reduzido()) gsap.set(ctaEl, { autoAlpha: 0 });

  // na hero o avião passa uma vez só, na abertura, perto da câmera (grande, desfocado, por cima da palavra); no rodapé
  // ele passa lá no alto de tempos em tempos. O navio passa no vão entre a palavra e os textos do pé
  // (no celular baixo, 375 × 553, ele sobe o que precisar para passar acima da chamada)
  const pe = innerHeight - document.querySelector('.hero__chamada').getBoundingClientRect().top;
  const navioYEmPe = Math.max(0.31, (pe + 0.12 * innerWidth) / innerHeight);
  // na tela deitada, o navio passa no vão entre a 2ª linha da palavra (AGENCIAMENTOS) e os textos do pé (y para cima)
  const ultima = [...txt.querySelectorAll('.hero__linha')].pop();
  const linhaBase = ultima?.querySelector('.base')?.getBoundingClientRect().top;
  const vao = linhaBase ? (linhaBase + (innerHeight - pe)) / 2 : innerHeight * 0.755;
  const navioY = Math.min(0.3, Math.max(0.08, 1 - vao / innerHeight));
  const mar = criaMar(canvas, { foto: 'assets/saltmere/img/mar.webp', palavra: txt, fixo: !toque(), movimento: !reduzido(), toque: toque(), cena: { aviaoPerto: true, aviaoAuto: false, navioY, navioYEmPe } });

  // a rolagem leva a palavra junto e escurece o mar
  const aoRolar = () => {
    if (!mar) return;
    const h = canvas.getBoundingClientRect().height || innerHeight;
    const v = lenis?.scroll;
    const y = Number.isFinite(v) ? v : scrollY;
    mar.rolagem = y / h;
    const k = Math.min(Math.max((y / innerHeight - NOITE_DE) / (NOITE_ATE - NOITE_DE), 0), 1);
    mar.noite = ease(k) * NOITE_MAX;
  };

  // depois da entrada, uma maré passa pelas letras das cidades de tempos em tempos (parada fora da tela)
  const mare = reduzido() ? null : gsap.timeline({ paused: true, repeat: -1, repeatDelay: MARE_PAUSA })
    .to(roleLetras, { opacity: 0.38, duration: 0.7, ease: 'sine.inOut', stagger: 0.06 })
    .to(roleLetras, { opacity: 1, duration: 0.7, ease: 'sine.inOut', stagger: 0.06 }, 0.62);
  if (mare) {
    ScrollTrigger.create({ trigger: '.hero', start: 'top top', end: 'bottom top', onToggle: (st) => (st.isActive ? mare.play() : mare.pause()) });
  }

  const entraTopo = (tl, t0) => {
    tl.add(sobeLinhas(linhasTopo, { passo: 0.07 }), t0)
      .to(simbolo, { autoAlpha: 1, yPercent: 0, duration: SIMBOLO_DUR, ease: 'expo.out' }, t0 + 0.05)
      .to(ctaEl, { autoAlpha: 1, duration: 0.25, clearProps: 'opacity,visibility' }, t0 + 0.2)
      .add(sobeLinhas(cta, { dur: CTA_DUR }), t0 + 0.2)
      .add(sobeLinhas(roleLetras, { passo: 0.035, dur: 0.95 }), t0 + 0.4)
      .add(sobeLinhas(num, {}), t0 + 0.5)
      .call(() => mare?.play(), null, t0 + 2.2);
    return tl;
  };

  // a entrada pela passada do avião: cada peça sobe quando a cauda dele passa pelo canto dela que fica mais adiante no
  // sentido do voo (as peças do HTML ficam por cima do canvas, então só aparecem depois que ele passou inteiro). O
  // relógio é o do próprio avião, para nada aparecer antes dele se a máquina engasgar.
  const entraPelaPassada = () => {
    const passe = mar.passaRevelando();
    const d = [passe.ate[0] - passe.de[0], passe.ate[1] - passe.de[1]];
    const n = Math.hypot(d[0], d[1]);
    const dir = [d[0] / n, d[1] / n];
    const quando = (el) => {
      if (!el?.getClientRects().length) return 1;
      const r = el.getBoundingClientRect();
      const longe = Math.max(...[[r.left, r.top], [r.right, r.top], [r.left, r.bottom], [r.right, r.bottom]]
        .map(([x, y]) => (x - passe.de[0]) * dir[0] + (y - passe.de[1]) * dir[1]));
      return Math.min(1, Math.max(0, (longe + passe.comp * 0.5) / n));
    };
    const rotulo = document.querySelector('.hero__rotulo');
    const chamada = document.querySelector('.hero__chamada');
    const pecas = [
      [simbolo, () => gsap.to(simbolo, { autoAlpha: 1, yPercent: 0, duration: SIMBOLO_DUR, ease: 'expo.out' })],
      [rotulo, () => sobeLinhas(rotulo.querySelectorAll('.corte > span'), { passo: 0.07 })],
      [chamada, () => sobeLinhas(chamada.querySelectorAll('.corte > span'), { passo: 0.07 })],
      // o botão de cotação (no celular ele tem fundo): a caixa some junto até a cauda passar
      [ctaEl, () => { gsap.to(ctaEl, { autoAlpha: 1, duration: 0.25, clearProps: 'opacity,visibility' }); sobeLinhas(cta, { dur: CTA_DUR }); }],
      [role, () => sobeLinhas(roleLetras, { passo: 0.035, dur: 0.95 })],
      [document.querySelector('.hero__num'), () => sobeLinhas(num, {})],
    ].map(([el, fn]) => ({ s: quando(el), fn, feito: false }));
    const confere = () => {
      const v = mar.estado.aviao;
      const s = v?.revela ? (mar.estado.tempo - v.t0) / v.duracao : 1;
      for (const p of pecas) if (!p.feito && s >= p.s) { p.feito = true; p.fn(); }
      if (s >= 1) {
        gsap.ticker.remove(confere);
        gsap.delayedCall(1.4, () => mare?.play());
        gsap.delayedCall(1.0, () => mar.ondas(true));
      }
    };
    gsap.ticker.add(confere);
  };

  const solta = () => {
    raiz.classList.remove('abrindo');
    lenis?.start();
    atualizaGatilhos();
  };

  const semMar = () => {
    // sem WebGL: a foto do mar parada, a palavra em texto (com o filtro de grão) e o topo subindo
    raiz.classList.remove('mar-vivo');
    const tl = gsap.timeline();
    tl.call(solta, null, 0);
    tl.fromTo(txt, { autoAlpha: 0, yPercent: 8 }, { autoAlpha: 1, yPercent: 0, duration: 1.4, ease: 'expo.out' }, 0.1);
    entraTopo(tl, 0.35);
  };

  if (!mar) {
    semMar();
    return { pronto: Promise.resolve() };
  }

  // o canvas aparece por cima da foto no mesmo enquadramento (sem tela preta) e a câmera entra devagar; a palavra fica
  // escondida até a passada do avião (com movimento reduzido, ela já vem formada)
  mar.exposicao = 1;
  mar.zoom = 1;
  mar.forma = reduzido() ? 1 : 0;
  mar.revela = !reduzido();

  const pronto = Promise.race([
    Promise.all([mar.pronto, document.fonts.ready]),
    new Promise((_, nao) => setTimeout(() => nao(new Error('mar demorou')), 5500)),
  ]).then(() => {
    ajusta();
    raiz.classList.add('mar-vivo');
    aoRolar();
    mar.reescreve();
    mar.liga();
    const r = reduzido();
    const tl = gsap.timeline();
    tl.to(mar, { zoom: r ? 1 : EMPURRA, duration: r ? 0.01 : ENTRADA.zoom, ease: 'power2.out' }, 0)
      .call(solta, null, r ? 0 : 0.5);
    if (r) {
      tl.set(mar, { forma: 0 }, 0);
      entraTopo(tl, 0);
      return;
    }
    // a passada do avião; se a foto dele não chegar a tempo, a palavra cresce do meio e o topo sobe, como antes
    const espera = new Promise((ok) => setTimeout(() => ok(false), ENTRADA.esperaAviao * 1000));
    Promise.race([mar.aviaoPronto, espera]).then((tem) => {
      if (tem) {
        gsap.delayedCall(ENTRADA.aviao, entraPelaPassada);
        return;
      }
      mar.revela = false;
      mar.forma = 1;
      const tl2 = gsap.timeline();
      tl2.to(mar, { forma: 0, duration: ENTRADA.forma, ease: 'power3.out' }, ENTRADA.atrasoForma);
      entraTopo(tl2, 0.75);
      tl2.call(() => mar.ondas(true), null, ENTRADA.atrasoForma + ENTRADA.forma);
    });
  }).catch((erro) => {
    console.warn('[hero]', erro);
    mar.desliga();
    semMar();
  });

  lenis?.on('scroll', aoRolar);
  addEventListener('scroll', () => { if (!lenis) aoRolar(); }, { passive: true });

  // quando a primeira operação cobre a tela, o mar para (e volta quando ela desce)
  const primeira = document.querySelector('.case') ?? document.querySelector('.servicos');
  if (primeira) {
    ScrollTrigger.create({
      trigger: primeira, start: 'top 1px', end: 'max',
      onEnter: () => { raiz.classList.add('mar-coberto'); mar.desliga(); },
      onLeaveBack: () => { raiz.classList.remove('mar-coberto'); if (raiz.classList.contains('mar-vivo')) mar.liga(); },
    });
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) mar.desliga();
    else if (raiz.classList.contains('mar-vivo') && !raiz.classList.contains('mar-coberto')) mar.liga();
  });

  aoMudarLargura(() => {
    ajusta();
    requestAnimationFrame(() => mar.reescreve());
  });

  canvas.addEventListener('mar:perdido', () => semMar());
  window.__mar = mar;            // os testes leem o estado daqui
  return { pronto, mar };
}
