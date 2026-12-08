// Acha os quatro cantos do vidro de uma tela numa foto do cockpit, partindo de cantos aproximados (lidos de recortes
// ampliados). Em cada lado mede o perfil de luz atravessando a borda em ~64 pontos, acha onde ele cruza o meio entre a
// moldura e o vidro (procurando de dentro para fora, para pegar o começo do vidro e não a borda de fora da moldura),
// ajusta uma reta descartando os pontos fora dela e cruza as retas vizinhas. Grava <foto>.cantos.json e um print de
// conferência com o quadrilátero desenhado.
// uso: node fonte/cockpit/cantos.mjs <foto.png> x,y x,y x,y x,y [--raio=12] [--fora=lado:t0-t1,...]
//   (no projeto montado pelo prompt: node arquivos/fonte/cockpit/cantos.mjs ..., com o sharp instalado:
//   npm install -E -D sharp@0.35.5)
//   cantos na ordem: superior esquerdo, superior direito, inferior direito, inferior esquerdo (px da foto)
//   --fora=0:0.3-0.7 ignora o trecho 0,3..0,7 do lado 0 (o de cima), por exemplo onde há um reflexo forte no vidro
import { createRequire } from 'node:module';
import { writeFileSync } from 'node:fs';
const require = createRequire(import.meta.url);
const sharp = require('sharp');

const args = process.argv.slice(2);
const foto = args[0];
const opc = Object.fromEntries(args.filter((a) => a.startsWith('--')).map((a) => a.slice(2).split('=')));
const P = args.slice(1).filter((a) => !a.startsWith('--')).map((s) => s.split(',').map(Number));
if (!foto || P.length !== 4) { console.error('uso: node cantos.mjs <foto.png> x,y x,y x,y x,y [--raio=12] [--fora=0:0.3-0.7]'); process.exit(2); }
const R = +(opc.raio ?? 12);
const fora = {};
for (const parte of (opc.fora ?? '').split(',').filter(Boolean)) {
  const [lado, faixa] = parte.split(':');
  const [a, b] = faixa.split('-').map(Number);
  (fora[lado] ??= []).push([a, b]);
}

const { data, info } = await sharp(foto).removeAlpha().raw().toBuffer({ resolveWithObject: true });
const W = info.width, H = info.height, C = info.channels;
const L = new Float32Array(W * H);
for (let i = 0; i < W * H; i++) L[i] = 0.2126 * data[i * C] + 0.7152 * data[i * C + 1] + 0.0722 * data[i * C + 2];
const luz = (x, y) => {
  const x0 = Math.max(0, Math.min(W - 2, Math.floor(x))), y0 = Math.max(0, Math.min(H - 2, Math.floor(y)));
  const fx = x - x0, fy = y - y0;
  const i = y0 * W + x0;
  return (L[i] * (1 - fx) + L[i + 1] * fx) * (1 - fy) + (L[i + W] * (1 - fx) + L[i + W + 1] * fx) * fy;
};
const mediana = (v) => { const s = [...v].sort((a, b) => a - b); return s[s.length >> 1]; };
const meio = [P.reduce((s, p) => s + p[0], 0) / 4, P.reduce((s, p) => s + p[1], 0) / 4];

function lado(k) {
  const A = P[k], B = P[(k + 1) % 4];
  const len = Math.hypot(B[0] - A[0], B[1] - A[1]);
  const d = [(B[0] - A[0]) / len, (B[1] - A[1]) / len];
  let n = [-d[1], d[0]];
  const m = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2];
  if ((meio[0] - m[0]) * n[0] + (meio[1] - m[1]) * n[1] < 0) n = [-n[0], -n[1]];   // a normal aponta para dentro do vidro
  const pontos = [];
  const N = 64;
  for (let j = 0; j < N; j++) {
    const t = 0.08 + 0.84 * (j / (N - 1));
    if ((fora[k] ?? []).some(([a, b]) => t >= a && t <= b)) continue;
    const base = [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t];
    const passos = [];
    for (let s = -R; s <= R + 1e-6; s += 0.25) {
      let v = 0;
      for (let o = -2; o <= 2; o++) v += luz(base[0] + s * n[0] + o * d[0], base[1] + s * n[1] + o * d[1]);
      passos.push([s, v / 5]);
    }
    const fora_ = passos.filter(([s]) => s <= -R * 0.55).map(([, v]) => v);
    const dentro = passos.filter(([s]) => s >= R * 0.55).map(([, v]) => v);
    const vf = mediana(fora_), vd = mediana(dentro);
    if (Math.abs(vf - vd) < 5) continue;
    const corte = (vf + vd) / 2;
    const sinal = Math.sign(vd - corte);
    // de dentro para fora: o primeiro ponto em que o perfil passa do lado do vidro para o da moldura
    let achou = null;
    for (let i = passos.length - 1; i > 0; i--) {
      const [s1, v1] = passos[i], [s0, v0] = passos[i - 1];
      if (s1 > R * 0.55) continue;
      if (Math.sign(v1 - corte) === sinal && Math.sign(v0 - corte) !== sinal) {
        achou = s0 + (s1 - s0) * ((corte - v0) / (v1 - v0));
        break;
      }
    }
    if (achou === null) continue;
    pontos.push([base[0] + achou * n[0], base[1] + achou * n[1], t]);
  }
  // reta pelos pontos (mínimos quadrados totais), descartando os que fogem
  let usa = pontos;
  let reta = null;
  for (let it = 0; it < 4; it++) {
    const cx = usa.reduce((s, p) => s + p[0], 0) / usa.length;
    const cy = usa.reduce((s, p) => s + p[1], 0) / usa.length;
    let sxx = 0, syy = 0, sxy = 0;
    for (const [x, y] of usa) { sxx += (x - cx) ** 2; syy += (y - cy) ** 2; sxy += (x - cx) * (y - cy); }
    const ang = 0.5 * Math.atan2(2 * sxy, sxx - syy);
    const dir = [Math.cos(ang), Math.sin(ang)];
    const nor = [-dir[1], dir[0]];
    reta = { c: [cx, cy], dir, nor };
    const res = pontos.map(([x, y]) => (x - cx) * nor[0] + (y - cy) * nor[1]);
    const mad = mediana(res.map(Math.abs)) || 0.3;
    const lim = Math.max(0.9, 2.5 * mad);
    usa = pontos.filter((_, i) => Math.abs(res[i]) <= lim);
  }
  const resid = usa.map(([x, y]) => Math.abs((x - reta.c[0]) * reta.nor[0] + (y - reta.c[1]) * reta.nor[1]));
  return { ...reta, n: pontos.length, usados: usa.length, erroMedio: resid.reduce((s, r) => s + r, 0) / Math.max(1, resid.length), pontos: usa };
}

const cruza = (a, b) => {
  // a.c + s a.dir = b.c + u b.dir
  const det = a.dir[0] * (-b.dir[1]) - a.dir[1] * (-b.dir[0]);
  const dx = b.c[0] - a.c[0], dy = b.c[1] - a.c[1];
  const s = (dx * (-b.dir[1]) - dy * (-b.dir[0])) / det;
  return [a.c[0] + s * a.dir[0], a.c[1] + s * a.dir[1]];
};

const lados = [0, 1, 2, 3].map(lado);
const cantos = [0, 1, 2, 3].map((k) => cruza(lados[(k + 3) % 4], lados[k]));
const saida = {
  foto, largura: W, altura: H,
  cantos: cantos.map(([x, y]) => [+x.toFixed(2), +y.toFixed(2)]),
  uv: cantos.map(([x, y]) => [+(x / W).toFixed(6), +(y / H).toFixed(6)]),
  lados: lados.map((l, k) => ({ lado: ['cima', 'direita', 'baixo', 'esquerda'][k], pontos: l.n, usados: l.usados, erroMedio: +l.erroMedio.toFixed(3) })),
};
writeFileSync(foto.replace(/\.png$/, '.cantos.json'), JSON.stringify(saida, null, 1));
console.log(JSON.stringify(saida, null, 1));

// conferência: recorte em volta da tela, ampliado 2x, com o quadrilátero e os pontos medidos
const xs = cantos.map((c) => c[0]), ys = cantos.map((c) => c[1]);
const l0 = Math.max(0, Math.floor(Math.min(...xs) - 40)), t0 = Math.max(0, Math.floor(Math.min(...ys) - 40));
const l1 = Math.min(W, Math.ceil(Math.max(...xs) + 40)), t1 = Math.min(H, Math.ceil(Math.max(...ys) + 40));
const e = 2;
const pts = cantos.map(([x, y]) => `${((x - l0) * e).toFixed(1)},${((y - t0) * e).toFixed(1)}`).join(' ');
const marcas = lados.flatMap((l) => l.pontos.map(([x, y]) => `<circle cx="${((x - l0) * e).toFixed(1)}" cy="${((y - t0) * e).toFixed(1)}" r="1.6" fill="#0f0"/>`)).join('');
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${(l1 - l0) * e}" height="${(t1 - t0) * e}"><polygon points="${pts}" fill="none" stroke="#f00" stroke-width="1"/>${marcas}</svg>`;
await sharp(foto).extract({ left: l0, top: t0, width: l1 - l0, height: t1 - t0 }).resize((l1 - l0) * e, (t1 - t0) * e, { kernel: 'nearest' })
  .composite([{ input: Buffer.from(svg) }]).jpeg({ quality: 90 }).toFile(foto.replace(/\.png$/, '.cantos.jpg'));
