// A home da SCX sobre a template Saltmere: o mar com a palavra que vira espuma → a agência por cima do mar escurecendo
// → o cockpit com os portos → o método → as operações em capítulos → os serviços → contato e rodapé com o mar de noite.
// É o src/main.js da template, mais o script do <head> do index.html dela (as classes de estado no <html>), que no
// Angular só podem rodar quando a home abre.
import { iniciaRolagem } from './motion/rolagem.js';
import { iniciaHero } from './motion/hero.js';
import { iniciaCapitulos } from './motion/capitulos.js';
import { iniciaRevela } from './motion/revela.js';
import { iniciaTela } from './motion/tela.js';
import { iniciaCases } from './motion/cases.js';
import { iniciaServicos } from './motion/servicos.js';
import { iniciaEquipe } from './motion/equipe.js';
import { iniciaRodape } from './motion/rodape.js';
import { iniciaFilme } from './motion/filme.js';

// as classes de estado: a primeira pintura (abrindo), o movimento reduzido, o toque e o modo do grão das letras
export function marcaRaiz() {
  const r = document.documentElement;
  r.classList.add('sm', 'js', 'abrindo');
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) r.classList.add('reduzido');
  if (matchMedia('(hover: none)').matches) r.classList.add('toque');
  const ua = navigator.userAgent;
  const ios = /iP(hone|ad|od)/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  const webkit = ios || (/AppleWebKit/.test(ua) && !/Chrome|Chromium|Edg|OPR|Android/.test(ua));
  // o grão nas letras: no WebKit a máscara de ruído; nos outros, os filtros SVG (feTurbulence) ficaram desligados, porque
  // refazer o filtro nas letras que sobem, encolhem e escurecem com a rolagem derrubava quadros (motion/capitulos.js)
  // (no WebKit era a máscara de ruído: também saiu, pesava na rolagem do iPhone)
  void webkit;
  try { history.scrollRestoration = 'manual'; } catch (e) { /* sem suporte */ }
  setTimeout(() => { if (!window.__vivo) r.classList.remove('abrindo'); }, 6000);
}

export function iniciaSaltmere() {
  window.__vivo = true;
  window.scrollTo(0, 0);
  iniciaRolagem();
  iniciaHero();
  iniciaCapitulos();
  iniciaRevela();
  const filme = iniciaFilme();
  iniciaTela({ abreFilme: filme.abre });
  iniciaCases();
  iniciaServicos();
  iniciaEquipe();
  iniciaRodape();
}
