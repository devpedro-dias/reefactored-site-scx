// Leva uma foto de cockpit para a página: grava public/img/cockpit/<nome>.webp (a foto inteira) e <nome>-1600.webp
// (1600 px de largura, para tela pequena) e confere a tela dela. Os cantos do vidro vêm de cantos.mjs (o
// <foto>.cantos.json ao lado da foto); a parte acesa, de --ativa (fração do vidro: esquerda, cima, direita, baixo; num
// monitor quase o vidro inteiro, num tablet com a borda preta do aparelho e o botão de fora). O script grava
// <foto>.ativa.jpg, com o vidro em vermelho e a parte acesa em verde, e escreve o trecho para o TELA.cockpits do
// src/config.js. Rodar da raiz do projeto (a pasta com public/), com o sharp instalado (npm install -E -D sharp@0.35.5):
//   node fonte/cockpit/prepara.mjs fonte/cockpit/tablet.png --nome tablet --ativa "0.072, 0.033, 0.928, 0.967" --marca 1720,696
//   (no projeto montado pelo prompt: node arquivos/fonte/cockpit/prepara.mjs <foto.png> --nome <nome> --ativa ...)
// --marca x,y (opcional): um ponto da foto que tem de ficar fora da parte acesa (o botão do tablet); o script diz onde
// ele cai.
import { createRequire } from 'node:module';
import { mkdirSync, readFileSync } from 'node:fs';
import { basename } from 'node:path';
const require = createRequire(import.meta.url);
const sharp = require('sharp');

const args = process.argv.slice(2);
const foto = args.find((a) => !a.startsWith('--') && /\.(png|jpe?g|webp)$/i.test(a));
const opcao = (nome) => { const i = args.indexOf(`--${nome}`); return i >= 0 ? args[i + 1] : null; };
const nome = opcao('nome') ?? basename(foto ?? '', '.png');
const ativa = (opcao('ativa') ?? '0.012, 0.016, 0.988, 0.984').split(',').map(Number);
const marca = opcao('marca')?.split(',').map(Number);
if (!foto || ativa.length !== 4) {
  console.error('uso: node prepara.mjs <foto.png> --nome <nome> [--ativa esq,cima,dir,baixo] [--marca x,y]');
  process.exit(2);
}

// homografia do quadrado unitário (0,0 sup. esq. ... 1,1 inf. dir.) para os quatro cantos
function homografia(cantos) {
  const src = [[0, 0], [1, 0], [1, 1], [0, 1]];
  const A = [], b = [];
  for (let i = 0; i < 4; i++) {
    const [u, v] = src[i], [x, y] = cantos[i];
    A.push([u, v, 1, 0, 0, 0, -u * x, -v * x]); b.push(x);
    A.push([0, 0, 0, u, v, 1, -u * y, -v * y]); b.push(y);
  }
  for (let c = 0; c < 8; c++) {
    let p = c;
    for (let r = c + 1; r < 8; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r;
    [A[c], A[p]] = [A[p], A[c]]; [b[c], b[p]] = [b[p], b[c]];
    for (let r = 0; r < 8; r++) {
      if (r === c) continue;
      const f = A[r][c] / A[c][c];
      for (let k = c; k < 8; k++) A[r][k] -= f * A[c][k];
      b[r] -= f * b[c];
    }
  }
  const h = b.map((v, i) => v / A[i][i]);
  return [[h[0], h[1], h[2]], [h[3], h[4], h[5]], [h[6], h[7], 1]];
}
const aplica = (H, u, v) => {
  const w = H[2][0] * u + H[2][1] * v + H[2][2];
  return [(H[0][0] * u + H[0][1] * v + H[0][2]) / w, (H[1][0] * u + H[1][1] * v + H[1][2]) / w];
};
function inversa(m) {
  const [[a, b, c], [d, e, f], [g, h, i]] = m;
  const A = e * i - f * h, B = -(d * i - f * g), C = d * h - e * g;
  const det = a * A + b * B + c * C;
  return [[A / det, -(b * i - c * h) / det, (b * f - c * e) / det], [B / det, (a * i - c * g) / det, -(a * f - c * d) / det], [C / det, -(a * h - b * g) / det, (a * e - b * d) / det]];
}

const { cantos, largura: W, altura: H } = JSON.parse(readFileSync(foto.replace(/\.(png|jpe?g|webp)$/i, '.cantos.json'), 'utf8'));
mkdirSync('public/img/cockpit', { recursive: true });
await sharp(foto).webp({ quality: 80, effort: 6, smartSubsample: true }).toFile(`public/img/cockpit/${nome}.webp`);
await sharp(foto).resize(1600).webp({ quality: 80, effort: 6, smartSubsample: true }).toFile(`public/img/cockpit/${nome}-1600.webp`);
const Hm = homografia(cantos);
const [l, t, r, b] = ativa;
const acesa = [[l, t], [r, t], [r, b], [l, b]].map(([u, v]) => aplica(Hm, u, v));
if (marca) {
  const [u, v] = aplica(inversa(Hm), ...marca);
  console.log(`marca em u=${u.toFixed(3)} v=${v.toFixed(3)} (a parte acesa vai de u=${l} a ${r} e de v=${t} a ${b})`);
}
// conferência: o vidro em vermelho e a parte acesa em verde
const xs = cantos.map((c) => c[0]), ys = cantos.map((c) => c[1]);
const l0 = Math.max(0, Math.floor(Math.min(...xs) - 60)), t0 = Math.max(0, Math.floor(Math.min(...ys) - 60));
const w0 = Math.min(W, Math.ceil(Math.max(...xs) + 60)) - l0, h0 = Math.min(H, Math.ceil(Math.max(...ys) + 60)) - t0;
const pol = (pts, cor) => `<polygon points="${pts.map(([x, y]) => `${(x - l0).toFixed(1)},${(y - t0).toFixed(1)}`).join(' ')}" fill="none" stroke="${cor}" stroke-width="1"/>`;
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w0}" height="${h0}">${pol(cantos, '#f00')}${pol(acesa, '#0f0')}</svg>`;
await sharp(foto).extract({ left: l0, top: t0, width: w0, height: h0 }).composite([{ input: Buffer.from(svg) }]).jpeg({ quality: 88 })
  .toFile(foto.replace(/\.(png|jpe?g|webp)$/i, '.ativa.jpg'));
console.log(`gravado public/img/cockpit/${nome}.webp e ${nome}-1600.webp; para o TELA.cockpits do src/config.js:`);
console.log(`  ${nome}: {
    foto: './img/cockpit/${nome}.webp', fotoPequena: './img/cockpit/${nome}-1600.webp', tamanho: [${W}, ${H}],
    cantos: ${JSON.stringify(cantos.map(([x, y]) => [+x.toFixed(1), +y.toFixed(1)]))},
    ativa: ${JSON.stringify(ativa)}, aspecto: 4 / 3, foco: [${((xs.reduce((s, x) => s + x, 0) / 4) / W).toFixed(3)}, ${((ys.reduce((s, y) => s + y, 0) / 4) / H).toFixed(3)}],
    luzMesa: 0.15, vidro: 1, zoomCelular: [0.9, 0.94],
    alt: '[descreva a foto]',
  },`);
