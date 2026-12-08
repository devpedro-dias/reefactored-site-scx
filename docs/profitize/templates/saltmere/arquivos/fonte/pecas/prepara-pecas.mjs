// Recorta as fotos do navio e do avião para o mar vivo (src/gl/mar.js). As fotos vêm de um gerador de imagem (as
// receitas estão em arquivos/receitas/: navio.txt e aviao.txt), vistas de cima, proa e nariz para a direita, num fundo
// magenta chapado; o gerador às vezes devolve dois navios empilhados numa foto só. O script lê as fotos desta pasta
// (navio-*.png e aviao-*.png), separa os navios empilhados, tira o magenta com alfa suave (a chave é a "magentice": R e
// B altos e G baixo), limpa o reflexo magenta das bordas sem acinzentar o branco, afina o recorte em 1 px e suaviza,
// endireita a peça, corta justo e grava:
//   public/img/navio.webp e public/img/aviao.webp   WebP com alfa, no tamanho do maior desenho que o mar.js faz
//   src/gl/pecas-fotos.json                          o casco medido (popa, ponta da proa, meia-boca) e o tamanho das peças
//   pecas-prancha.jpg (ao lado do script)           todas as peças recortadas, sobre cinza-mar, para escolher
// Rodar da raiz do projeto (a pasta com public/ e src/), com o sharp instalado (npm install -E -D sharp@0.35.5):
//   node arquivos/fonte/pecas/prepara-pecas.mjs navio-a aviao-a
// O primeiro nome é o navio escolhido e o segundo, o avião: navio-a é a foto navio-a.png inteira (um navio só);
// navio-a:baixo e navio-a:cima, o navio de baixo ou o de cima quando a foto veio com dois. Sem nomes, ficam os da demo.
import sharp from 'sharp';
import { writeFile } from 'node:fs/promises';
import { readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const AQUI = dirname(fileURLToPath(import.meta.url));
const TEMPLATE = process.cwd();   // a raiz do projeto: dali saem public/img/ e src/gl/
const [ESCOLHA_NAVIO = 'navio-b:baixo', ESCOLHA_AVIAO = 'aviao-b'] = process.argv.slice(2);

// --- números (em px da foto, 2752 × 1536, salvo onde diz) ---
const CHAVE = [0.15, 0.85];   // magentice (fração da do fundo) em que o alfa começa a cair e em que chega a zero
const BANDA = 4;              // até aqui da borda o alfa segue a chave; mais para dentro é cheio (reflexo não fura a peça)
const NUCLEO = 3;             // mais perto da borda que isso, a cor vem do pixel firme mais perto (a franja não tem cor própria)
const DESPILL = [6, 30, 12];  // o reflexo sai inteiro até 6 px da borda; dali até 30 px, sobra até 12 de min(R,B) − G
const RETO = 0.1;             // graus: mais torto que isso, endireita
const CASCO_PX = 1440;        // o casco no WebP: 28% de uma tela de 2560 px de CSS em DPR 2, o maior desenho do mar.js
const AVIAO_PX = 640;         // o avião no WebP, do nariz à cauda: 12% de 2560 px em DPR 2 dá ~615
// px de folga em volta, no WebP: o mar.js lê o alfa borrado fora da peça (a espuma rente ao casco a +3,2 níveis de
// mipmap, a sombra do avião a +2,4), e no celular, com a peça pequena, esse borrão chega a ~40 px do navio e ~20 do avião
const MARGEM = { navio: 48, aviao: 24 };
const CINZA_MAR = { r: 50, g: 70, b: 72 };   // o fundo da prancha

const limita = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const suave = (a, b, x) => { const k = limita((x - a) / (b - a)); return k * k * (3 - 2 * k); };

/** A foto em RGB cru. */
async function le(id) {
  const { data, info } = await sharp(join(AQUI, `${id}.png`)).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  return { id, w: info.width, h: info.height, px: data };
}

/** A cor do fundo: a mediana da moldura de 16 px (o magenta muda de uma foto para outra, mas é chapado em cada uma). */
function corDoFundo({ w, h, px }) {
  const c = [[], [], []];
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (x >= 16 && x < w - 16 && y >= 16 && y < h - 16) continue;
      for (let k = 0; k < 3; k++) c[k].push(px[(y * w + x) * 3 + k]);
    }
  }
  return c.map((v) => v.sort((a, b) => a - b)[v.length >> 1]);
}

/** A chave: 0 na peça, 1 no fundo, pela magentice min(R,B) − G em fração da do fundo. */
function chave({ w, h, px }, fundo) {
  const mFundo = Math.min(fundo[0], fundo[2]) - fundo[1];
  const k = new Float32Array(w * h);
  for (let i = 0; i < k.length; i++) {
    const m = (Math.min(px[i * 3], px[i * 3 + 2]) - px[i * 3 + 1]) / mFundo;
    k[i] = limita((m - CHAVE[0]) / (CHAVE[1] - CHAVE[0]));
  }
  return k;
}

/**
 * Os dois navios de uma foto: o vale de linhas com menos peça perto do meio e, numa faixa em volta dele, a costura mais
 * barata da esquerda para a direita (anda no magenta entre os cascos e contorna a asa do passadiço que encosta no outro
 * navio, com passos verticais dentro da coluna). Devolve, por coluna, a primeira e a última linha da costura.
 */
function costura(k, w, h) {
  const conta = new Int32Array(h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (k[y * w + x] < 0.5) conta[y]++;
  let topo = 0;
  let base = h - 1;
  while (topo < base && conta[topo] < 20) topo++;
  while (base > topo && conta[base] < 20) base--;
  let vale = Math.round(topo + (base - topo) * 0.3);
  for (let y = vale; y <= topo + (base - topo) * 0.7; y++) if (conta[y] < conta[vale]) vale = y;
  const y0 = Math.max(0, vale - 60);
  const n = Math.min(h - 1, vale + 60) - y0 + 1;
  const custo = (x, i) => { const f = 1 - k[(y0 + i) * w + x]; return 0.02 + 40 * f * f; };
  let D = new Float64Array(n);
  let novo = new Float64Array(n);
  const de = new Int16Array(w * n);      // a linha de onde a costura veio
  const mesma = new Uint8Array(w * n);   // 1 se veio da mesma coluna (passo vertical)
  for (let x = 0; x < w; x++) {
    for (let i = 0; i < n; i++) {
      let j = i;
      if (x > 0 && i > 0 && D[i - 1] < D[j]) j = i - 1;
      if (x > 0 && i < n - 1 && D[i + 1] < D[j]) j = i + 1;
      novo[i] = (x > 0 ? D[j] : 0) + custo(x, i);
      de[x * n + i] = x > 0 ? j : -1;
    }
    for (let i = 1; i < n; i++) {
      const c = novo[i - 1] + custo(x, i);
      if (c < novo[i]) { novo[i] = c; de[x * n + i] = i - 1; mesma[x * n + i] = 1; }
    }
    for (let i = n - 2; i >= 0; i--) {
      const c = novo[i + 1] + custo(x, i);
      if (c < novo[i]) { novo[i] = c; de[x * n + i] = i + 1; mesma[x * n + i] = 1; }
    }
    [D, novo] = [novo, D];
  }
  let i = 0;
  for (let j = 1; j < n; j++) if (D[j] < D[i]) i = j;
  const corte = new Int32Array(w * 2).fill(-1);
  for (let x = w - 1; x >= 0 && i >= 0;) {
    const y = y0 + i;
    if (corte[2 * x] < 0 || y < corte[2 * x]) corte[2 * x] = y;
    if (y > corte[2 * x + 1]) corte[2 * x + 1] = y;
    const p = x * n + i;
    const anda = !mesma[p];
    i = de[p];
    if (anda) x--;
  }
  return { corte, vale };
}

/** Distância (px) de cada pixel até o fundo, por chanfro em duas passadas. */
function distancia(fora, w, h) {
  const d = new Float32Array(w * h);
  for (let i = 0; i < d.length; i++) d[i] = fora[i] ? 0 : 1e6;
  const r2 = Math.SQRT2;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      if (!d[i]) continue;
      let v = d[i];
      if (x > 0) v = Math.min(v, d[i - 1] + 1);
      if (y > 0) {
        v = Math.min(v, d[i - w] + 1);
        if (x > 0) v = Math.min(v, d[i - w - 1] + r2);
        if (x < w - 1) v = Math.min(v, d[i - w + 1] + r2);
      }
      d[i] = v;
    }
  }
  for (let y = h - 1; y >= 0; y--) {
    for (let x = w - 1; x >= 0; x--) {
      const i = y * w + x;
      if (!d[i]) continue;
      let v = d[i];
      if (x < w - 1) v = Math.min(v, d[i + 1] + 1);
      if (y < h - 1) {
        v = Math.min(v, d[i + w] + 1);
        if (x < w - 1) v = Math.min(v, d[i + w + 1] + r2);
        if (x > 0) v = Math.min(v, d[i + w - 1] + r2);
      }
      d[i] = v;
    }
  }
  return d;
}

/** Afina o alfa em 1 px (mínimo 3 × 3) e suaviza 1 px (pesos 1-2-1 nas duas direções). */
function afinaESuaviza(a, w, h) {
  const m = new Float32Array(a.length);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      let v = 1;
      for (let dy = -1; dy <= 1; dy++) {
        const yy = Math.min(h - 1, Math.max(0, y + dy));
        for (let dx = -1; dx <= 1; dx++) v = Math.min(v, a[yy * w + Math.min(w - 1, Math.max(0, x + dx))]);
      }
      m[y * w + x] = v;
    }
  }
  const t = new Float32Array(a.length);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      t[i] = (m[x > 0 ? i - 1 : i] + 2 * m[i] + m[x < w - 1 ? i + 1 : i]) / 4;
    }
  }
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      m[i] = (t[y > 0 ? i - w : i] + 2 * t[i] + t[y < h - 1 ? i + w : i]) / 4;
    }
  }
  return m;
}

/**
 * Uma peça limpa, do tamanho da foto: o fundo é o magenta ligado à moldura (e o lado do outro navio); o alfa segue a
 * chave só perto da borda (mais para dentro é cheio); a franja e o fundo pegam a cor do pixel firme mais perto; o
 * reflexo magenta sai baixando R e B e subindo G na proporção que mantém a luminância (o branco não acinzenta); por fim
 * o alfa afina 1 px e suaviza. Devolve { a, rgb } em float (cor reta, 0 a 255) e quanto magenta havia dentro.
 */
function limpa({ w, h, px }, k, dentro) {
  const N = w * h;
  const fora = new Uint8Array(N);
  const fila = new Int32Array(N);
  let ini = 0;
  let fim = 0;
  const entra = (i) => { if (!fora[i] && (k[i] >= 0.5 || !dentro(i))) { fora[i] = 1; fila[fim++] = i; } };
  for (let x = 0; x < w; x++) { entra(x); entra(N - w + x); }
  for (let y = 0; y < h; y++) { entra(y * w); entra(y * w + w - 1); }
  while (ini < fim) {
    const i = fila[ini++];
    const x = i % w;
    if (x > 0) entra(i - 1);
    if (x < w - 1) entra(i + 1);
    if (i >= w) entra(i - w);
    if (i < N - w) entra(i + w);
  }
  const d = distancia(fora, w, h);
  const a = new Float32Array(N);
  for (let i = 0; i < N; i++) if (dentro(i)) a[i] = d[i] >= BANDA ? 1 : 1 - k[i];
  // a cor de cada pixel vem do firme mais perto (ele mesmo, se for firme), espalhada em ondas a partir dos firmes
  const origem = new Int32Array(N).fill(-1);
  ini = fim = 0;
  for (let i = 0; i < N; i++) if (d[i] >= NUCLEO) { origem[i] = i; fila[fim++] = i; }
  const passa = (j, o) => { if (origem[j] < 0) { origem[j] = o; fila[fim++] = j; } };
  while (ini < fim) {
    const i = fila[ini++];
    const x = i % w;
    const o = origem[i];
    if (x > 0) passa(i - 1, o);
    if (x < w - 1) passa(i + 1, o);
    if (i >= w) passa(i - w, o);
    if (i < N - w) passa(i + w, o);
  }
  const rgb = new Float32Array(N * 3);
  let firmes = 0;
  let rosados = 0;
  for (let i = 0; i < N; i++) {
    const o = origem[i] < 0 ? i : origem[i];
    let r = px[o * 3];
    let g = px[o * 3 + 1];
    let b = px[o * 3 + 2];
    const s = Math.min(r, b) - g;
    if (d[i] >= DESPILL[0] && dentro(i)) { firmes++; if (s > 24) rosados++; }
    const e = Math.max(0, s - DESPILL[2] * suave(DESPILL[0], DESPILL[1], d[o]));
    r -= 0.587 * e;
    b -= 0.587 * e;
    g += 0.413 * e;
    rgb[i * 3] = r;
    rgb[i * 3 + 1] = g;
    rgb[i * 3 + 2] = b;
  }
  return { a: afinaESuaviza(a, w, h), rgb, magenta: rosados / Math.max(1, firmes) };
}

/** O ângulo (graus, y para baixo) do eixo principal do alfa. */
function eixoPrincipal(a, w, h) {
  let S = 0;
  let X = 0;
  let Y = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const v = a[y * w + x]; S += v; X += v * x; Y += v * y; }
  const cx = X / S;
  const cy = Y / S;
  let m20 = 0;
  let m02 = 0;
  let m11 = 0;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const v = a[y * w + x];
      if (!v) continue;
      m20 += v * (x - cx) ** 2;
      m02 += v * (y - cy) ** 2;
      m11 += v * (x - cx) * (y - cy);
    }
  }
  return { graus: (0.5 * Math.atan2(2 * m11, m20 - m02) * 180) / Math.PI, centro: [cx, cy] };
}

/** Colunas: quantas linhas têm alfa ≥ 0,5, a primeira e a última. */
function colunas(a, w, h) {
  const ext = new Int32Array(w);
  const cima = new Int32Array(w).fill(-1);
  const baixo = new Int32Array(w).fill(-1);
  for (let x = 0; x < w; x++) {
    for (let y = 0; y < h; y++) {
      if (a[y * w + x] < 0.5) continue;
      ext[x]++;
      if (cima[x] < 0) cima[x] = y;
      baixo[x] = y;
    }
  }
  return { ext, cima, baixo };
}

const mediana = (v) => { const s = [...v].sort((p, q) => p - q); return s[s.length >> 1]; };

/**
 * O eixo da fuselagem do avião (as asas enflechadas confundem o eixo principal): as colunas só de fuselagem, à frente
 * das asas e entre as asas e os estabilizadores, e a reta pelos meios delas. Devolve o ângulo e o meio.
 */
function eixoFuselagem(a, w, h) {
  const { ext, cima, baixo } = colunas(a, w, h);
  let x0 = 0;
  let x1 = w - 1;
  while (x0 < w && !ext[x0]) x0++;
  while (x1 > 0 && !ext[x1]) x1--;
  const L = x1 - x0;
  const largura = mediana(Array.from({ length: Math.round(0.14 * L) }, (_, i) => ext[x0 + Math.round(0.78 * L) + i]));
  const pts = [];
  for (let x = x0 + Math.round(0.2 * L); x <= x0 + Math.round(0.94 * L); x++) {
    if (ext[x] && ext[x] <= 1.15 * largura && baixo[x] - cima[x] + 1 <= 1.15 * largura) pts.push([x, (cima[x] + baixo[x]) / 2]);
  }
  const n = pts.length;
  const mx = pts.reduce((s, p) => s + p[0], 0) / n;
  const my = pts.reduce((s, p) => s + p[1], 0) / n;
  const sxy = pts.reduce((s, p) => s + (p[0] - mx) * (p[1] - my), 0);
  const sxx = pts.reduce((s, p) => s + (p[0] - mx) ** 2, 0);
  return { graus: (Math.atan2(sxy, sxx) * 180) / Math.PI, centro: [mx, my], largura };
}

/**
 * Gira a peça em volta do centro para o eixo ficar deitado (bilinear com a cor pesada pelo alfa, então a borda não
 * escurece; um fio de peso nos transparentes mantém a cor espalhada em volta).
 */
function gira({ a, rgb }, w, h, graus, [cx, cy]) {
  const t = (graus * Math.PI) / 180;
  const c = Math.cos(t);
  const s = Math.sin(t);
  const a2 = new Float32Array(w * h);
  const rgb2 = new Float32Array(w * h * 3);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const dx = x - cx;
      const dy = y - cy;
      const sx = cx + c * dx - s * dy;
      const sy = cy + s * dx + c * dy;
      const x0 = Math.floor(sx);
      const y0 = Math.floor(sy);
      if (x0 < 0 || y0 < 0 || x0 >= w - 1 || y0 >= h - 1) continue;
      const fx = sx - x0;
      const fy = sy - y0;
      const j = y0 * w + x0;
      const pesos = [(1 - fx) * (1 - fy), fx * (1 - fy), (1 - fx) * fy, fx * fy];
      const idx = [j, j + 1, j + w, j + w + 1];
      let A = 0;
      let P = 0;
      let R = 0;
      let G = 0;
      let B = 0;
      for (let q = 0; q < 4; q++) {
        const p = pesos[q] * (a[idx[q]] + 1e-4);
        A += pesos[q] * a[idx[q]];
        P += p;
        R += rgb[idx[q] * 3] * p;
        G += rgb[idx[q] * 3 + 1] * p;
        B += rgb[idx[q] * 3 + 2] * p;
      }
      const i = y * w + x;
      a2[i] = A;
      rgb2[i * 3] = R / P;
      rgb2[i * 3 + 1] = G / P;
      rgb2[i * 3 + 2] = B / P;
    }
  }
  return { a: a2, rgb: rgb2 };
}

/** Um retângulo da peça em RGBA de 8 bits (cor reta), para o sharp. */
function rgba({ a, rgb }, w, h, [x0, y0, cw, ch]) {
  const out = Buffer.alloc(cw * ch * 4);
  for (let y = 0; y < ch; y++) {
    for (let x = 0; x < cw; x++) {
      // a folga pode passar da foto (as pontas das asas chegam perto da borda): ali, transparente com a cor da borda
      const fora = x0 + x < 0 || y0 + y < 0 || x0 + x >= w || y0 + y >= h;
      const i = limita(y0 + y, 0, h - 1) * w + limita(x0 + x, 0, w - 1);
      const o = (y * cw + x) * 4;
      out[o] = limita(Math.round(rgb[i * 3]), 0, 255);
      out[o + 1] = limita(Math.round(rgb[i * 3 + 1]), 0, 255);
      out[o + 2] = limita(Math.round(rgb[i * 3 + 2]), 0, 255);
      out[o + 3] = fora ? 0 : limita(Math.round(a[i] * 255), 0, 255);
    }
  }
  return out;
}

/**
 * Um navio: endireita pelo eixo principal (se passa de RETO), mede o casco depois de deitado (popa: a primeira coluna
 * com ao menos um quarto da boca; proa: a última com casco; a linha de centro e a meia-boca pelo corpo paralelo, entre
 * 30% e 75% do comprimento) e corta com o casco no meio da altura (o mar.js mede a esteira a partir do meio do recorte).
 */
function navio(foto, peca) {
  const { w, h } = foto;
  const eixo = eixoPrincipal(peca.a, w, h);
  const deitada = Math.abs(eixo.graus) > RETO ? gira(peca, w, h, eixo.graus, eixo.centro) : peca;
  const { ext, cima, baixo } = colunas(deitada.a, w, h);
  const boca = Math.max(...ext);
  let popa = 0;
  let proa = w - 1;
  while (popa < w && ext[popa] < boca * 0.25) popa++;
  while (proa > 0 && !ext[proa]) proa--;
  const L = proa - popa;
  const meios = [];
  const meias = [];
  for (let x = popa + Math.round(0.3 * L); x <= popa + Math.round(0.75 * L); x++) {
    meios.push((cima[x] + baixo[x]) / 2);
    meias.push((baixo[x] - cima[x] + 1) / 2);
  }
  const yc = mediana(meios);
  const meia = mediana(meias);
  // a altura do recorte: o que passa mais longe da linha de centro (as asas do passadiço), dos dois lados igual
  let alcance = 0;
  for (let x = popa; x <= proa; x++) {
    for (let y = 0; y < h; y++) if (deitada.a[y * w + x] > 0.01) alcance = Math.max(alcance, Math.abs(y - yc));
  }
  const escala = CASCO_PX / L;
  const m = Math.ceil(MARGEM.navio / escala);
  const meiaAltura = Math.ceil(alcance + m);
  const caixa = [popa - m, Math.round(yc - meiaAltura), L + 2 * m + 1, 2 * meiaAltura];
  return {
    deitada, caixa, escala, torto: eixo.graus, magenta: peca.magenta,
    casco: { x0: m / caixa[2], x1: (L + m) / caixa[2], meia: meia / caixa[3] },
    proporcao: L / (2 * meia),
  };
}

/** Um avião: endireita pela fuselagem (se passa de RETO) e corta com a fuselagem no meio da altura (o espelho do mar.js). */
function aviao(foto, peca) {
  const { w, h } = foto;
  const eixo = eixoFuselagem(peca.a, w, h);
  const deitada = Math.abs(eixo.graus) > RETO ? gira(peca, w, h, eixo.graus, eixo.centro) : peca;
  const yc = eixo.centro[1];
  const { ext } = colunas(deitada.a, w, h);
  let cauda = 0;
  let nariz = w - 1;
  while (cauda < w && !ext[cauda]) cauda++;
  while (nariz > 0 && !ext[nariz]) nariz--;
  const L = nariz - cauda;
  let alcance = 0;
  for (let y = 0; y < h; y++) for (let x = cauda; x <= nariz; x++) if (deitada.a[y * w + x] > 0.01) alcance = Math.max(alcance, Math.abs(y - yc));
  const escala = AVIAO_PX / L;
  const m = Math.ceil(MARGEM.aviao / escala);
  const meiaAltura = Math.ceil(alcance + m);
  const caixa = [cauda - m, Math.round(yc - meiaAltura), L + 2 * m + 1, 2 * meiaAltura];
  return { deitada, caixa, escala, torto: eixo.graus, magenta: peca.magenta, ocupa: L / caixa[2], proporcao: L / (2 * alcance) };
}

/** O WebP com alfa da peça escolhida, no tamanho final (a cor espalhada nos transparentes fica: exact). */
async function grava(p, arquivo) {
  const [, , cw, ch] = p.caixa;
  const W = Math.round(cw * p.escala);
  const H = 2 * Math.round((ch * p.escala) / 2);
  const info = await sharp(rgba(p.deitada, p.w, p.h, p.caixa), { raw: { width: cw, height: ch, channels: 4 } })
    .resize(W, H, { fit: 'fill', kernel: 'lanczos3' })
    .webp({ quality: 86, alphaQuality: 100, effort: 6, smartSubsample: true, exact: true })
    .toFile(join(TEMPLATE, arquivo));
  return { W, H, kb: +(info.size / 1024).toFixed(1) };
}

// ---------- as fotos da pasta ----------
const ids = readdirSync(AQUI).filter((n) => /^(navio|aviao)-[\w-]+\.png$/.test(n)).map((n) => n.slice(0, -4)).sort();
if (!ids.some((id) => id.startsWith('navio')) || !ids.some((id) => id.startsWith('aviao'))) {
  console.error('faltam as fotos: ponha navio-a.png e aviao-a.png na pasta deste script (arquivos/receitas/LEIA.md)');
  process.exit(2);
}
const pecas = [];
for (const id of ids) {
  const foto = await le(id);
  const fundo = corDoFundo(foto);
  const k = chave(foto, fundo);
  const { w, h } = foto;
  if (id.startsWith('navio')) {
    // a foto inteira (um navio só) e, se ela veio com dois navios empilhados, cada um deles
    pecas.push({ nome: id, tipo: 'navio', w, h, ...navio(foto, limpa(foto, k, () => true)), fundo });
    const { corte, vale } = costura(k, w, h);
    const lados = {
      cima: (i) => Math.floor(i / w) < corte[2 * (i % w)],
      baixo: (i) => Math.floor(i / w) > corte[2 * (i % w) + 1],
    };
    for (const [lado, dentro] of Object.entries(lados)) {
      // com um navio só, uma das metades sai vazia ou cortada: fica de fora (ou na prancha, para comparar)
      try {
        pecas.push({ nome: `${id}:${lado}`, tipo: 'navio', w, h, ...navio(foto, limpa(foto, k, dentro)), fundo, vale });
      } catch { /* metade sem navio */ }
    }
  } else {
    pecas.push({ nome: id, tipo: 'aviao', w, h, ...aviao(foto, limpa(foto, k, () => true)), fundo });
  }
  console.log(`${id}: fundo rgb(${fundo.join(', ')})`);
}

for (const p of pecas) {
  const extra = p.tipo === 'navio' ? `casco ${p.proporcao.toFixed(2)}:1 (popa ${p.casco.x0.toFixed(4)}, proa ${p.casco.x1.toFixed(4)}, meia ${p.casco.meia.toFixed(4)})` : `ocupa ${p.ocupa.toFixed(3)}`;
  console.log(`${p.nome.padEnd(14)} torto ${p.torto.toFixed(3)}°  magenta dentro ${(p.magenta * 100).toFixed(2)}%  ${extra}`);
}

// ---------- a escolha vai para a página ----------
const navioOk = pecas.find((p) => p.nome === ESCOLHA_NAVIO);
const aviaoOk = pecas.find((p) => p.nome === ESCOLHA_AVIAO);
if (!navioOk || !aviaoOk) throw new Error(`escolha desconhecida: ${ESCOLHA_NAVIO} ${ESCOLHA_AVIAO}`);
const nv = await grava(navioOk, 'public/img/navio.webp');
const av = await grava(aviaoOk, 'public/img/aviao.webp');
const r4 = (v) => +v.toFixed(4);
const medidas = {
  feitoPor: 'arquivos/fonte/pecas/prepara-pecas.mjs',
  navio: { arquivo: './img/navio.webp', foto: navioOk.nome, w: nv.W, h: nv.H, casco: { x0: r4(navioOk.casco.x0), x1: r4(navioOk.casco.x1), meia: r4(navioOk.casco.meia) } },
  aviao: { arquivo: './img/aviao.webp', foto: aviaoOk.nome, w: av.W, h: av.H, ocupa: r4(aviaoOk.ocupa) },
};
await writeFile(join(TEMPLATE, 'src/gl/pecas-fotos.json'), `${JSON.stringify(medidas, null, 2)}\n`);
console.log(`navio.webp ${nv.W}×${nv.H} ${nv.kb} kB · aviao.webp ${av.W}×${av.H} ${av.kb} kB`);

// ---------- a prancha: as peças sobre cinza-mar, com o nome e as medidas ----------
const LARG = 2400;
const camadas = [];
const rotulos = [];
let y = 40;
const imagem = async (p, larg) => {
  const [, , cw, ch] = p.caixa;
  const alt = Math.round((ch * larg) / cw);
  const buf = await sharp(rgba(p.deitada, p.w, p.h, p.caixa), { raw: { width: cw, height: ch, channels: 4 } }).resize(larg, alt, { fit: 'fill' }).png().toBuffer();
  return { buf, alt };
};
const legenda = (p) => {
  const medida = p.tipo === 'navio' ? `casco ${p.proporcao.toFixed(1).replace('.', ',')}:1` : `ocupa ${(p.ocupa * 100).toFixed(0)}% do recorte`;
  const escolhido = p === navioOk || p === aviaoOk ? ' · ESCOLHIDO' : '';
  return `${p.nome} · torto ${p.torto.toFixed(2).replace('.', ',')}° · magenta dentro ${(p.magenta * 100).toFixed(1).replace('.', ',')}% · ${medida}${escolhido}`;
};
for (const p of pecas.filter((q) => q.tipo === 'navio')) {
  const { buf, alt } = await imagem(p, LARG - 160);
  rotulos.push(`<text x="80" y="${y + 26}">${legenda(p)}</text>`);
  camadas.push({ input: buf, left: 80, top: y + 44 });
  y += 44 + alt + 50;
}
let alturaAvioes = 0;
const avioes = pecas.filter((q) => q.tipo === 'aviao');
for (const [n, p] of avioes.entries()) {
  const { buf, alt } = await imagem(p, 1000);
  const x = 80 + n * 1160;
  rotulos.push(`<text x="${x}" y="${y + 26}">${legenda(p)}</text>`);
  camadas.push({ input: buf, left: x, top: y + 44 });
  alturaAvioes = Math.max(alturaAvioes, alt);
}
const ALT = y + 44 + alturaAvioes + 50;
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${LARG}" height="${ALT}"><style>text{font:600 26px Helvetica,Arial,sans-serif;fill:#e9eee9}</style>${rotulos.join('')}</svg>`;
await sharp({ create: { width: LARG, height: ALT, channels: 3, background: CINZA_MAR } })
  .composite([...camadas, { input: Buffer.from(svg), left: 0, top: 0 }])
  .jpeg({ quality: 86 })
  .toFile(join(AQUI, 'pecas-prancha.jpg'));
console.log(`prancha: ${join(AQUI, 'pecas-prancha.jpg')}`);
