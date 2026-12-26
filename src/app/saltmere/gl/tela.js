// A tela das rotas dentro do cockpit: a foto da ponte de comando de um navio ao anoitecer e, na tela do monitor (ou do
// tablet) da própria foto, o filme da operação com a lista de destinos correndo. A imagem da tela entra pela homografia
// dos quatro cantos do vidro medidos na foto (arquivos/fonte/cockpit/cantos.mjs), então segue a perspectiva dela. Tudo é somado
// em luz linear, como numa câmera de exposição fixa: a luz da tela soma por cima do vidro apagado da foto (os reflexos
// do vidro continuam por cima da imagem, iguais ligada e apagada), acende um pouco a mesa embaixo e faz um halo fino da
// lente só do lado de fora, com a cor da borda da imagem; o grão de filme passa por cima de tudo junto. A imagem e o
// texto têm o mesmo macio da foto àquela distância. A tela liga como uma tela de verdade (um clarão cinza da luz de
// fundo, duas piscadas, a imagem vem), a câmera respira devagar e entra com a rolagem.
import { abre, compilou, contexto, programa, triangulo, textura, liga, cobre } from './gl.js';
import { homografia, inversa, aplica, colunas } from './homografia.js';

const DPR_MAX = 1.5;
const LINHAS = 9.5;           // quantas linhas da lista de destinos cabem na altura da tela (letra de tela, não de cartaz)
const VOLTA_LISTA = 46;       // segundos para a lista dar uma volta inteira
const BRILHO = 1.0;           // a luz da tela (1 = os tons do filme como são)
const HALO = [0.015, 0.012];  // o halo da lente fora da imagem: perto (com a cor da borda) e largo (com a média)
const MACIO = [0.8, 1.0];     // o quanto o filme e a lista amaciam (viés de mipmap), para não ficarem mais nítidos que a foto
const GRAO = 0.036;

const FRAG = `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 cor;
uniform sampler2D uFoto;
uniform sampler2D uFeed;
uniform sampler2D uLista;
uniform vec4 uFotoUv;
uniform vec2 uFoco;
uniform vec2 uDesloc;
uniform float uZoom;
uniform mat3 uH;
uniform vec4 uAtiva;
uniform float uAspecto;
uniform float uFeedAsp;
uniform vec2 uListaEsc;
uniform float uRolagem;
uniform float uAcesa;
uniform float uTempo;
uniform float uMovimento;
uniform float uDpr;
uniform vec3 uVaza;
uniform vec3 uLed;
uniform float uFotoAsp;
uniform float uLuzMesa;   // o quanto a luz da tela acende a mesa embaixo (0 no tablet: nada está na frente dele)
uniform float uVidro;     // o reflexo do vidro da foto, igual ligada e apagada (abaixo de 1 tira um pouco do brilho)

float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}
float ruido(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash12(i), hash12(i + vec2(1, 0)), u.x), mix(hash12(i + vec2(0, 1)), hash12(i + vec2(1, 1)), u.x), u.y);
}
vec3 linear(vec3 c) { return pow(max(c, 0.0), vec3(2.2)); }

// onde o ponto c da tela cai no filme da proa (com o balanço do navio, um zoom lento e a água perto da proa correndo)
vec2 noFilme(vec2 c) {
  float t = uTempo * uMovimento;
  vec2 p = (c - 0.5) * vec2(uAspecto, 1.0);
  float giro = 0.0058 * sin(t * 0.69) + 0.0033 * sin(t * 1.17 + 1.3);
  p = mat2(cos(giro), sin(giro), -sin(giro), cos(giro)) * p;
  p.y += 0.0055 * sin(t * 0.83);
  p /= 1.075 + 0.035 * (0.5 - 0.5 * cos(t * 6.2831 / 26.0));
  vec2 f = vec2(0.5 + p.x / uFeedAsp, 0.5 + p.y);
  float perto = smoothstep(0.42, 0.95, f.y);
  f.x += (ruido(f * vec2(7.0, 11.0) + vec2(0.0, -t * 0.42)) - 0.5) * 0.0042 * perto;
  f.y += (ruido(f * vec2(9.0, 6.0) + vec2(t * 0.3, 0.0)) - 0.5) * 0.0028 * perto;
  return vec2(f.x, 1.0 - f.y);
}
vec3 graduaFilme(vec3 col) {
  float l = dot(col, vec3(0.299, 0.587, 0.114));
  col = mix(vec3(l), col, 0.84);
  return mix(col, col * vec3(0.86, 1.02, 1.05), (1.0 - l) * 0.35);
}

// o que a tela mostra, em sRGB: o filme e a lista (textura com o texto claro e a sombra escura, pré-multiplicada,
// correndo em laço, apagando em cima e embaixo)
vec3 tela(vec2 c) {
  vec3 col = graduaFilme(texture(uFeed, noFilme(c), ${MACIO[0].toFixed(2)}).rgb);
  vec2 s = vec2((c.x - 0.5) * uAspecto, c.y);
  vec2 lu = vec2(0.5 + s.x / uListaEsc.x, s.y / uListaEsc.y + uRolagem);
  vec4 tx = texture(uLista, vec2(lu.x, 1.0 - lu.y), ${MACIO[1].toFixed(2)});
  float masc = smoothstep(0.0, 0.2, c.y) * (1.0 - smoothstep(0.8, 1.0, c.y));
  return col * (1.0 - tx.a * masc) + tx.rgb * masc;
}

void main() {
  // a câmera: a foto cobrindo o quadro, o zoom em volta do foco e a respiração
  vec2 f = vUv * uFotoUv.xy + uFotoUv.zw;
  f = uFoco + (f - uFoco) / uZoom + uDesloc;
  vec3 L = linear(texture(uFoto, f).rgb);

  // onde este ponto da foto cai no vidro (q) e na parte acesa dele (c); a borda acesa amacia em 2 px, como a foto
  vec3 hq = uH * vec3(f, 1.0);
  vec2 q = hq.xy / max(hq.z, 1e-4);
  vec2 c = (q - uAtiva.xy) / (uAtiva.zw - uAtiva.xy);
  vec2 fw = max(fwidth(c), vec2(1e-6));
  vec2 dd = min(c, 1.0 - c) / fw;
  float dentro = hq.z > 0.0 ? clamp(min(dd.x, dd.y) * 0.5 + 0.5, 0.0, 1.0) : 0.0;
  vec2 fq = max(fwidth(q), vec2(1e-6));
  vec2 dv = min(q, 1.0 - q) / fq;
  float vidro = hq.z > 0.0 ? clamp(min(dv.x, dv.y) + 0.5, 0.0, 1.0) : 0.0;

  // ligando: um clarão cinza da luz de fundo com duas piscadas, depois a imagem, com um leve excesso no meio
  float fundo = smoothstep(0.0, 0.16, uAcesa);
  float imagem = smoothstep(0.12, 0.88, uAcesa);
  float clarao = smoothstep(0.0, 0.03, uAcesa) * (1.0 - smoothstep(0.14, 0.34, uAcesa));
  float pisca = 1.0 - 0.85 * step(0.045, uAcesa) * step(uAcesa, 0.085) - 0.5 * step(0.13, uAcesa) * step(uAcesa, 0.165);
  float excesso = 1.0 + 0.22 * exp(-pow((uAcesa - 0.5) / 0.14, 2.0));

  vec3 Lc = linear(tela(c));
  vec2 e = min(c, 1.0 - c) * vec2(uAspecto, 1.0);
  float borda = exp(-max(min(e.x, e.y), 0.0) * 24.0);       // a luz de fundo vaza um pouco nas bordas do painel
  vec3 preto = (vec3(0.0014, 0.0019, 0.0024) * fundo + vec3(0.01, 0.012, 0.015) * clarao) * (1.0 + borda * 1.6);
  vec3 emite = (preto + Lc * imagem * ${BRILHO.toFixed(2)} * excesso) * pisca * dentro;

  // a luz da tela fora dela: um pouco na mesa embaixo (somada: a base escura do pé também acende) e o halo da lente,
  // só do lado de fora da imagem e com a cor da borda mais perto (perto da espuma clara ele aparece; do mar escuro, não)
  vec2 fora = max(abs(c - 0.5) - 0.5, 0.0) * vec2(uAspecto, 1.0);
  float d = hq.z > 0.0 ? length(fora) : 9.0;
  vec3 luz = (uVaza * imagem * excesso + vec3(0.0018, 0.0022, 0.0026) * fundo + vec3(0.008, 0.009, 0.011) * clarao) * pisca;
  L *= mix(1.0, uVidro, vidro);
  L += luz * uLuzMesa * exp(-d * 3.0) * smoothstep(0.98, 1.3, c.y) * (1.0 - vidro);
  if (d < 0.6) {
    vec3 aresta = linear(graduaFilme(textureLod(uFeed, noFilme(clamp(c, 0.0, 1.0)), 3.5).rgb)) * imagem * excesso * pisca;
    L += (1.0 - dentro) * (aresta * ${HALO[0].toFixed(3)} * exp(-d * 20.0) + luz * ${HALO[1].toFixed(3)} * exp(-d * 4.5));
  }
  L += emite;
  // a luzinha do monitor: âmbar apagado, azul-claro ligado
  if (uLed.z > 0.0) {
    vec2 dl = (f - uLed.xy) * vec2(uFotoAsp, 1.0);
    float ponto = exp(-dot(dl, dl) / (uLed.z * uLed.z));
    vec3 tom = mix(vec3(0.9, 0.42, 0.06) * 0.18, vec3(0.35, 0.75, 1.0) * 0.55, fundo);
    L += tom * ponto;
  }

  vec3 col = pow(L, vec3(1.0 / 2.2));
  // grão de filme por cima da foto e da tela juntas (em px de CSS, 24 quadros por segundo)
  float g = hash12(floor(gl_FragCoord.xy / uDpr) + floor(uTempo * 24.0) * vec2(31.0, 17.0)) - 0.5;
  col += g * ${GRAO.toFixed(3)} * (0.4 + 0.6 * smoothstep(0.0, 0.5, dot(col, vec3(0.33))));
  cor = vec4(col, 1.0);
}`;

/**
 * Os quatro cantos de um retângulo da tela (em fração do vidro; sem ele, a parte acesa) em px de CSS de uma caixa de
 * cw x ch onde a foto está cobrindo, com o zoom e o deslocamento da câmera. Serve ao WebGL e à versão sem ele.
 */
export function projeta(cena, cw, ch, zoom = 1, desloc = [0, 0], [l, t, r, b] = cena.ativa) {
  const [FW, FH] = cena.tamanho;
  const H = homografia(cena.cantos.map(([x, y]) => [x / FW, 1 - y / FH]));
  const foco = [cena.foco[0], 1 - cena.foco[1]];
  const [sx, sy, ox, oy] = cobre(FW, FH, cw, ch, foco);
  return [[l, t], [r, t], [r, b], [l, b]].map(([u, v]) => {
    const [fx, fy] = aplica(H, u, v);
    const cx = foco[0] + (fx - desloc[0] - foco[0]) * zoom;
    const cy = foco[1] + (fy - desloc[1] - foco[1]) * zoom;
    return [((cx - ox) / sx) * cw, (1 - (cy - oy) / sy) * ch];
  });
}

/** A lista de destinos numa textura: um nome por linha, centralizados, com uma sombra suave por trás. */
function desenhaLista(destinos, fonte) {
  const lh = 84;
  const w = 1024;
  const cv = document.createElement('canvas');
  cv.width = w;
  cv.height = destinos.length * lh;
  const ctx = cv.getContext('2d');
  ctx.font = `500 ${Math.round(lh * 0.7)}px ${fonte}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(238, 241, 236, 0.92)';
  ctx.shadowColor = 'rgba(0, 0, 0, 0.42)';
  ctx.shadowBlur = 20;
  destinos.forEach((d, i) => ctx.fillText(d, w / 2, (i + 0.5) * lh));
  return { canvas: cv, esc: [(w / lh) / LINHAS, destinos.length / LINHAS] };
}

/**
 * Espera uma imagem da página (ou um endereço) e devolve, quando dá, um ImageBitmap já de cabeça para baixo para o
 * WebGL (imageOrientation 'flipY', feito fora da linha principal: subir a <img> virando trava a rolagem); sem
 * createImageBitmap, a própria <img> (aí a textura vira na subida). Usar a <img> da página evita baixar a foto duas vezes.
 */
async function carrega(fonte) {
  // do arquivo já baixado (a <img> da página deixou no cache), aberto fora da linha principal
  const url = typeof fonte === 'string' ? fonte : (fonte.currentSrc || fonte.src);
  try {
    const bmp = await abre(url);
    return { fonte: bmp, vira: false, w: bmp.width, h: bmp.height };
  } catch { /* segue pela <img> */ }
  let img = fonte;
  if (typeof fonte === 'string') {
    img = new Image();
    img.decoding = 'async';
    img.src = fonte;
  } else {
    img.loading = 'eager';
  }
  await img.decode();
  return { fonte: img, vira: true, w: img.naturalWidth, h: img.naturalHeight };
}
const quadroSeguinte = () => new Promise((ok) => requestAnimationFrame(() => ok()));

/**
 * Cria a cena num canvas. cena = TELA.cockpit do config (foto, tamanho, cantos, ativa, aspecto, foco, led, luzMesa,
 * vidro). respira: a amplitude da respiração da câmera [x, y] (o celular usa só a vertical). aoPintar: chamado depois
 * de cada desenho (a página reposiciona a área de clique). Devolve null sem WebGL2.
 */
export function criaTela(canvas, { cena, foto, feed, destinos, fonte, movimento = true, respira = [1, 1], aoPintar = null }) {
  const gl = contexto(canvas, { alpha: false });
  if (!gl) return null;
  const prog = programa(gl, FRAG);
  const desenha = triangulo(gl);
  const [FW, FH] = cena.tamanho;
  // os cantos em coordenadas de textura (y para cima) e a homografia de volta: da foto para o vidro (0..1)
  const Hinv = inversa(homografia(cena.cantos.map(([x, y]) => [x / FW, 1 - y / FH])));
  const focoTex = [cena.foco[0], 1 - cena.foco[1]];
  // a luzinha do monitor (em coordenadas de textura, com o raio em fração da altura da foto)
  const led = cena.led ? [cena.led[0] / FW, 1 - cena.led[1] / FH, 2.6 / FH] : [0, 0, 0];
  const caixa = canvas.getBoundingClientRect();
  const estado = {
    w: 0, h: 0, cw: Math.max(1, caixa.width), ch: Math.max(1, caixa.height), dpr: 1, tempo: 0, vivo: false, ultimo: 0,
    pronto: false, acesa: 0, zoom: 1, desloc: [0, 0], paralaxe: 0,
  };
  let texFoto = null, texFeed = null, texLista = null, feedAsp = 16 / 9, listaEsc = [1, 1], vaza = [0, 0, 0];
  let raf = 0;

  function tamanhos() {
    const c = canvas.getBoundingClientRect();
    const dpr = Math.min(devicePixelRatio || 1, DPR_MAX);
    estado.cw = Math.max(1, c.width);
    estado.ch = Math.max(1, c.height);
    estado.dpr = dpr;
    const w = Math.max(2, Math.round(c.width * dpr));
    const h = Math.max(2, Math.round(c.height * dpr));
    if (w === estado.w && h === estado.h) return;
    Object.assign(estado, { w, h });
    canvas.width = w;
    canvas.height = h;
  }

  // a câmera em uso: o deslocamento é a respiração (lenta) mais a paralaxe da entrada
  function camera() {
    const t = estado.tempo * (movimento ? 1 : 0);
    return [
      (0.0016 * Math.sin(t * 0.31) + 0.0009 * Math.sin(t * 0.67 + 2.1)) * respira[0],
      (0.0012 * Math.sin(t * 0.23 + 1.0) + 0.0007 * Math.sin(t * 0.53)) * respira[1] + estado.paralaxe,
    ];
  }

  function pinta() {
    if (!estado.pronto || gl.isContextLost()) return;
    const u = prog.u;
    prog.usa();
    estado.desloc = camera();
    gl.uniform1i(u.uFoto, liga(gl, texFoto, 0));
    gl.uniform1i(u.uFeed, liga(gl, texFeed, 1));
    gl.uniform1i(u.uLista, liga(gl, texLista, 2));
    gl.uniform4f(u.uFotoUv, ...cobre(FW, FH, estado.cw, estado.ch, focoTex));
    gl.uniform2f(u.uFoco, ...focoTex);
    gl.uniform2f(u.uDesloc, ...estado.desloc);
    gl.uniform1f(u.uZoom, estado.zoom);
    gl.uniformMatrix3fv(u.uH, false, colunas(Hinv));
    gl.uniform4f(u.uAtiva, ...cena.ativa);
    gl.uniform1f(u.uAspecto, cena.aspecto);
    gl.uniform1f(u.uFeedAsp, feedAsp);
    gl.uniform2f(u.uListaEsc, ...listaEsc);
    gl.uniform1f(u.uRolagem, movimento ? estado.tempo / VOLTA_LISTA : 0.18);
    gl.uniform1f(u.uAcesa, estado.acesa);
    gl.uniform1f(u.uTempo, estado.tempo);
    gl.uniform1f(u.uMovimento, movimento ? 1 : 0);
    gl.uniform1f(u.uDpr, estado.dpr);
    gl.uniform3f(u.uVaza, ...vaza);
    gl.uniform3f(u.uLed, ...led);
    gl.uniform1f(u.uFotoAsp, FW / FH);
    gl.uniform1f(u.uLuzMesa, cena.luzMesa ?? 0.15);
    gl.uniform1f(u.uVidro, cena.vidro ?? 1);
    desenha(null);
    aoPintar?.();
  }

  function quadro(agora) {
    raf = 0;
    if (!estado.vivo) return;
    const dprAgora = Math.min(devicePixelRatio || 1, DPR_MAX);
    if (Math.abs(dprAgora - estado.dpr) > 0.01) { estado.w = 0; tamanhos(); }
    const dt = Math.min(Math.max((agora - (estado.ultimo || agora)) / 1000, 0), 1 / 20);
    estado.ultimo = agora;
    estado.tempo += dt;
    pinta();
    raf = requestAnimationFrame(quadro);
  }
  const para = () => { estado.vivo = false; if (raf) cancelAnimationFrame(raf); raf = 0; };

  const observa = new ResizeObserver(() => { if (estado.pronto) { tamanhos(); pinta(); } });
  // a densidade da tela mudou (janela arrastada para outro monitor) sem mudar o tamanho: refaz o canvas
  const densidade = () => {
    const mq = matchMedia(`(resolution: ${devicePixelRatio || 1}dppx)`);
    mq.addEventListener('change', () => { if (estado.pronto) { estado.w = 0; tamanhos(); pinta(); } densidade(); }, { once: true });
  };
  densidade();
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    para();
    estado.pronto = false;
    canvas.dispatchEvent(new CustomEvent('tela:perdida'));
  });

  // as três subidas em quadros diferentes (a foto, o filme, a lista), para nenhuma travar a rolagem
  const pronto = (async () => {
    const [iFoto, iFeed] = await Promise.all([carrega(foto), carrega(feed), document.fonts?.ready]);
    await compilou(gl, prog);
    await quadroSeguinte();
    texFoto = textura(gl, iFoto.fonte, { vira: iFoto.vira });
    await quadroSeguinte();
    texFeed = textura(gl, iFeed.fonte, { vira: iFeed.vira });
    feedAsp = iFeed.w / iFeed.h;
    // a cor média do filme (a luz que a tela joga em volta), em luz linear
    const amostra = document.createElement('canvas');
    amostra.width = amostra.height = 1;
    const a = amostra.getContext('2d');
    a.drawImage(iFeed.fonte, iFeed.w * 0.12, 0, iFeed.w * 0.76, iFeed.h, 0, 0, 1, 1);
    const [r, g, b] = a.getImageData(0, 0, 1, 1).data;
    vaza = [r, g, b].map((v) => (v / 255) ** 2.2 * BRILHO);
    await quadroSeguinte();
    const lista = desenhaLista(destinos, fonte);
    texLista = textura(gl, lista.canvas, { repete: true, premult: true });
    gl.bindTexture(gl.TEXTURE_2D, texLista);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    listaEsc = lista.esc;
    if (gl.isContextLost()) throw new Error('contexto perdido');
    tamanhos();
    estado.pronto = true;
    observa.observe(canvas);
    pinta();
  })();

  return {
    pronto,
    get pintando() { return estado.pronto; },
    /** os cantos da parte acesa (ou de outro retângulo do vidro) em px de CSS do canvas, com a câmera de agora */
    cantosNaCaixa: (ret) => projeta(cena, estado.cw, estado.ch, estado.zoom, estado.pronto ? camera() : [0, estado.paralaxe], ret),
    set acesa(v) { estado.acesa = v; if (!estado.vivo) pinta(); },
    get acesa() { return estado.acesa; },
    set zoom(v) { estado.zoom = v; if (!estado.vivo) pinta(); },
    get zoom() { return estado.zoom; },
    set paralaxe(v) { estado.paralaxe = v; if (!estado.vivo) pinta(); },
    tamanhos() { if (estado.pronto) { tamanhos(); pinta(); } },
    liga() {
      if (estado.vivo || raf || !estado.pronto || gl.isContextLost()) return;
      // com movimento reduzido nada anda sozinho: pinta quando muda e fica
      if (!movimento) { pinta(); return; }
      estado.vivo = true;
      estado.ultimo = 0;
      raf = requestAnimationFrame(quadro);
    },
    desliga: para,
  };
}
