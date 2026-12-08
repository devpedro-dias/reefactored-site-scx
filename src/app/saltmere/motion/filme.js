// O filme da operação: a tela do cockpit abre as fotos das operações em sequência, em tela cheia, cada uma com o nome do
// destino e um zoom lento; a barra do pé mostra o tempo. Esc, "Voltar ao site" ou o fim fecham.
import gsap from 'gsap';
import { CASES } from '../config.js';
import { lenis } from './rolagem.js';
import { reduzido } from './util.js';

const CENA = 3.4;          // segundos de cada foto
const TROCA = 0.9;         // a fusão entre uma e outra
const NOME_SOBE = 24;      // px que o nome do destino sobe ao entrar
const NOME_DUR = 0.94;

const doisDig = (n) => String(Math.floor(n)).padStart(2, '0');
const relogio = (s) => `${doisDig(s / 60)}:${doisDig(s % 60)}`;

export function iniciaFilme() {
  const dialogo = document.querySelector('.filme');
  if (!dialogo) return {};
  const palco = dialogo.querySelector('.filme__palco');
  const nome = dialogo.querySelector('.filme__nome');
  const tempo = dialogo.querySelector('.filme__tempo');
  const total = dialogo.querySelector('.filme__total');
  const trilha = dialogo.querySelector('.filme__trilha i');
  // as cenas: a proa e as operações, na ordem da página
  const cenas = [
    { src: 'assets/saltmere/img/tela/proa.webp', nome: '' },
    // as operações não estão mais na página: as fotos e os nomes vêm do config.js
    ...CASES.map((c) => ({ src: `assets/saltmere/img/cases/${c.id}.webp`, nome: c.nome })),
  ];
  const duracao = cenas.length * CENA;
  total.textContent = relogio(duracao);
  let tl = null;

  const monta = () => {
    if (palco.childElementCount) return;
    for (const c of cenas) {
      const img = new Image();
      img.src = c.src;
      img.alt = '';
      img.decoding = 'async';
      palco.appendChild(img);
    }
  };

  let pausa = null;
  const fecha = () => {
    tl?.kill();
    tl = null;
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    if (dialogo.open) dialogo.close();
    lenis?.start();
  };

  const abre = () => {
    monta();
    lenis?.stop();
    dialogo.showModal();
    const imgs = [...palco.children];
    const r = reduzido();
    gsap.set(imgs, { autoAlpha: 0, scale: 1.08 });
    tl = gsap.timeline({ onComplete: fecha });
    imgs.forEach((img, i) => {
      const t = i * CENA;
      tl.to(img, { autoAlpha: 1, duration: r ? 0.01 : TROCA, ease: 'power1.inOut' }, t)
        .to(img, { scale: 1, duration: r ? 0.01 : CENA + TROCA, ease: 'none' }, t)
        .call(() => { nome.textContent = cenas[i].nome; gsap.fromTo(nome, { autoAlpha: 0, y: NOME_SOBE }, { autoAlpha: cenas[i].nome ? 1 : 0, y: 0, duration: NOME_DUR, ease: 'expo.out' }); }, null, t + 0.2);
      if (i > 0) tl.set(imgs[i - 1], { autoAlpha: 0 }, t + TROCA);
    });
    tl.to({}, { duration: 0.6 }, duracao);
    tl.eventCallback('onUpdate', () => {
      const s = Math.min(tl.time(), duracao);
      tempo.textContent = relogio(s);
      trilha.style.transform = `scaleX(${(s / duracao).toFixed(4)})`;
    });
    pausa.textContent = pausa.dataset.pausar;
    pausa.focus();
  };

  dialogo.querySelector('.filme__voltar').addEventListener('click', fecha);
  // pausar e continuar (o espaço também), com o texto do botão dizendo o que ele faz agora
  pausa = dialogo.querySelector('.filme__pausa');
  const alterna = () => {
    if (!tl) return;
    tl.paused(!tl.paused());
    pausa.textContent = tl.paused() ? pausa.dataset.continuar : pausa.dataset.pausar;
  };
  pausa.addEventListener('click', alterna);
  dialogo.addEventListener('keydown', (e) => {
    if (e.code === 'Space' && !e.target.closest('button')) { e.preventDefault(); alterna(); }
  });
  // tela cheia só onde o navegador deixa (o iPhone não deixa: o botão some)
  const cheia = dialogo.querySelector('.filme__cheia');
  if (!document.fullscreenEnabled || !dialogo.requestFullscreen) cheia.hidden = true;
  document.addEventListener('fullscreenchange', () => {
    cheia.textContent = document.fullscreenElement ? cheia.dataset.sair : cheia.dataset.cheia;
  });
  cheia.addEventListener('click', () => {
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    else dialogo.requestFullscreen?.().catch(() => {});
  });
  dialogo.addEventListener('cancel', (e) => { e.preventDefault(); fecha(); });
  return { abre, fecha };
}
