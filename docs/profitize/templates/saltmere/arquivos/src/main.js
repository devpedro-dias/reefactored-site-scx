// Saltmere: o mar com a palavra que vira espuma → a agência por cima do mar escurecendo → o cockpit com as rotas → o
// método → as operações em capítulos → os serviços → a equipe → contato e rodapé com o mar de noite.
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

window.__vivo = true;
window.scrollTo(0, 0);

// o modo do grão das letras (filtro SVG ou máscara no WebKit) é escolhido no script do <head>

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
