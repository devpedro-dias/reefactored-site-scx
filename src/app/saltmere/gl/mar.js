// O mar da hero e do rodapé, vivo: a foto do mar visto de cima balança com o swell e anda devagar, sombras de nuvem
// passam e um navio de contêineres atravessa a parte de baixo deixando a esteira. O avião cargueiro passa de dois
// jeitos: na hero, uma vez só, na abertura, perto da câmera e grande o bastante para cobrir a tela (a palavra aparece
// por onde ele passou: passaRevelando); no rodapé, lá no alto, de tempos em tempos, com a sombra correndo no mar.
// Navio e avião são fotos recortadas (public/img/navio.webp e aviao.webp, feitas por
// arquivos/fonte/pecas/prepara-pecas.mjs, que grava as medidas em pecas-fotos.json); elas chegam depois da foto do mar
// sem segurar a abertura, e se uma não carregar entra o desenho de pecas.js no lugar.
//
// O cursor: nas letras, um rastro fino come o branco e se fecha em cerca de um segundo; a borda vira um pontilhado que
// ferve; as letras perto do cursor afinam antes do toque (as de longe ficam cheias, com a borda fina). Na água fica um
// rastro claro, como névoa de espuma, que deriva e se desfaz (por cima da esteira e por baixo do navio). De vez em
// quando um traço invisível corta a palavra sozinho. Sem a passada do avião, a palavra cresce do meio para as pontas
// com a frente pontilhada (forma).
//
// Modo preso (fixo: true): o canvas fica parado atrás da página; a palavra e o rastro dela andam 1:1 com a rolagem, e o
// mar (com o navio e a névoa) anda menos (paralaxe) e escurece.
//
// O mesmo motor serve a uma foto parada (cena: { agua: false, navio: false, aviao: false }) e a várias linhas de
// palavras (um .base por linha): são os serviços, com a foto da névoa do porto no lugar do mar.
import { contexto, programa, triangulo, alvo, par, textura, atualiza, liga, cobre, abre, compilou, custo } from './gl.js';
import { Ritmo } from './folga';
import { desenhaNavio, desenhaAviao } from './pecas.js';
import FOTOS from './pecas-fotos.json';

// --- números da casa (ajustados no olho em 1440 × 900 e 1512 × 730) ---
const PASSO = 1 / 60;             // os rastros andam em passos fixos (o mesmo a 60 e a 120 Hz)
const PASSOS_MAX = 3;
const SEGMENTOS = 8;              // trechos do cursor por passo
// o rastro das letras (1 texel = 1 px de CSS)
const RASTRO_RAIO = 0.02;         // fração da altura da tela; a velocidade não muda o raio
const RASTRO_PUXA = 0.23;         // quanto ele anda por passo na direção do vizinho mais forte (o corte abre um pouco)
const RASTRO_VIZINHO = 1.4;       // px até esse vizinho
const RASTRO_DECAI = 0.0069;      // o quanto perde por passo; com o piso de 8 bits, no mínimo um degrau (some em ~3,5 s)
const RASTRO_DORME = 280;         // passos sem nada novo até parar de calcular
// a névoa na água
const NEVOA_PX = 3.6;             // px de CSS por texel
const NEVOA_RAIO = 0.032;         // fração da altura da tela, com o cursor rápido...
const NEVOA_LENTO = 0.22;         // ...devagar, o raio cai até esta fração dele
const NEVOA_RAPIDO = 1.35;        // alturas de tela por segundo para o raio cheio
const NEVOA_ARRANQUE = 0.054;     // a força cresce nos primeiros 5,4% de altura de caminho...
const NEVOA_PAUSA = 160;          // ...e recomeça depois de uma pausa (ms)
const NEVOA_PUXA = 0.55;          // quanto ela cresce por passo na direção do vizinho mais forte
const NEVOA_SOME = [0.013, 0.062]; // quanto cada texel perde por passo (sorteado uma vez por texel: some em fumaça)
const NEVOA_DERIVA = [0.45, 0.9]; // px de CSS que ela deriva por passo
const NEVOA_DORME = 560;
const NEVOA_SAI = [0.45, 0.95];   // no modo preso, a névoa some entre estas rolagens (em telas)
// os traços invisíveis
const TRACO_MEDIA = 15.5;         // segundos, em média, entre um e outro
const TRACO_DUR = [0.22, 0.75];
const TRACO_PAUSA = 0.36;
// a palavra
const DESFOQUE = 0.005;           // o borrado da tinta, em fração do tamanho da fonte (pouco: os cantos ficam vivos)
const PARALAXE = 0.3;             // o mar anda 30% da rolagem (a palavra anda 100%)
const DPR_MAX = 1.5;
const DPR_TOQUE = 1.2;
const DORME = 2500;               // ms sem mexida até o laço dormir, com movimento reduzido
// o navio: o casco ocupa esta fração da largura (de pé, a outra) e atravessa de fora a fora no período, com uma volta
// longa fora da tela para a esteira sair inteira antes de recomeçar; se a foto chega com a abertura já andando, ele
// surge em tantos segundos
const NAVIO = { casco: 0.28, cascoEmPe: 0.7, periodo: 104, de: -0.2, ate: 1.62, rumo: 0.045, surge: 0.9 };
// o avião: uma passada a cada tanto, rápida, com a sombra menor e deslocada no mar (o sol vem de cima à direita)
const AVIAO = { primeira: 6.5, intervalo: [16, 27], duracao: 4.3, comprimento: 0.12, comprimentoEmPe: 0.34, sombra: [-0.045, -0.075], sombraEscala: 0.86 };
// na hero o avião passa perto da câmera: grande (o comprimento em fração da largura da tela), rápido, desfocado (a câmera
// está focada no mar, lá embaixo) e por cima da palavra; a sombra dele cai longe no mar, fora do quadro
const PERTO = { primeira: 8.5, intervalo: [21, 33], duracao: 2.35, comprimento: 0.6, comprimentoEmPe: 1.3, desfoque: 1.25, obturador: 0.55 };
// a passada da abertura da hero: as asas cobrem 1,45 vez a tela (a altura deitada, a largura de pé) e ela leva tanto
const REVELA = { cobre: 1.45, duracao: 2.9 };

// acima disto por quadro, em ms, no desenho mais leve, o mar fica na foto parada com a palavra em texto
const PESA = 160;

const CABECA = `#version 300 es
precision highp float;
precision highp sampler2D;
in vec2 vUv;
out vec4 cor;
`;

const RUIDO = `
float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}
float hash13(vec3 p3) {
  p3 = fract(p3 * 0.1031);
  p3 += dot(p3, p3.zyx + 31.32);
  return fract((p3.x + p3.y) * p3.z);
}
float ruido(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash12(i), hash12(i + vec2(1.0, 0.0)), u.x), mix(hash12(i + vec2(0.0, 1.0)), hash12(i + vec2(1.0, 1.0)), u.x), u.y);
}
float ruido3(vec3 p) {
  vec3 i = floor(p), f = fract(p);
  vec3 u = f * f * (3.0 - 2.0 * f);
  float a = mix(mix(hash13(i), hash13(i + vec3(1, 0, 0)), u.x), mix(hash13(i + vec3(0, 1, 0)), hash13(i + vec3(1, 1, 0)), u.x), u.y);
  float b = mix(mix(hash13(i + vec3(0, 0, 1)), hash13(i + vec3(1, 0, 1)), u.x), mix(hash13(i + vec3(0, 1, 1)), hash13(i + vec3(1, 1, 1)), u.x), u.y);
  return mix(a, b, u.z);
}
float fbm(vec2 p) {
  float s = 0.0, a = 0.5;
  for (int i = 0; i < 4; i++) { s += a * ruido(p); p = p * 2.03 + 17.1; a *= 0.5; }
  return s / 0.9375;
}`;

// os trechos do cursor (em px de CSS, y para cima) e a distância até o mais perto, com a força de cada um
const TRECHOS = `
uniform vec4 uSeg[${SEGMENTOS}];
uniform float uForca[${SEGMENTOS}];
uniform int uNSeg;
uniform float uRaio;
float carimbo(vec2 p) {
  float v = 0.0;
  for (int i = 0; i < ${SEGMENTOS}; i++) {
    if (i >= uNSeg) break;
    vec2 a = uSeg[i].xy, ab = uSeg[i].zw - a;
    float k = clamp(dot(p - a, ab) / max(dot(ab, ab), 1e-6), 0.0, 1.0);
    v = max(v, clamp(1.0 - length(p - a - ab * k) / uRaio, 0.0, 1.0) * uForca[i]);
  }
  return v;
}`;

// o rastro das letras, um passo: anda com a página (em px inteiros), puxa para o vizinho mais forte, perde um pouco
// com o piso de 8 bits e recebe os trechos novos
const RASTRO = `${CABECA}
uniform sampler2D uCampo;
uniform vec2 uTam;
uniform int uDesloca;
uniform float uPuxa;
uniform float uVizinho;
uniform float uDecai;
${TRECHOS}
void main() {
  ivec2 p = ivec2(gl_FragCoord.xy) - ivec2(0, uDesloca);
  float v = 0.0;
  if (p.y >= 0 && p.y < int(uTam.y)) v = floor(texelFetch(uCampo, p, 0).r * 255.0 + 0.5);
  vec2 q = (vec2(p) + 0.5) / uTam;
  vec2 e = uVizinho / uTam;
  float m = max(max(texture(uCampo, q + vec2(e.x, 0.0)).r, texture(uCampo, q - vec2(e.x, 0.0)).r),
                max(texture(uCampo, q + vec2(0.0, e.y)).r, texture(uCampo, q - vec2(0.0, e.y)).r)) * 255.0;
  v += max(m - v, 0.0) * uPuxa;
  v = floor(v * (1.0 - uDecai));
  if (uNSeg > 0) v = max(v, floor(carimbo(gl_FragCoord.xy) * 255.0));
  cor = vec4(max(v, 0.0) / 255.0, 0.0, 0.0, 1.0);
}`;

// a névoa na água, um passo: deriva num campo de ruído (puxada para um lado), cresce para o vizinho mais forte, some
// numa taxa própria de cada texel, piso de 8 bits, e recebe os trechos novos
const NEVOA = `${CABECA}
${RUIDO}
uniform sampler2D uCampo;
uniform vec2 uTam;
uniform vec2 uEscala;
uniform float uDesloca;
uniform float uPuxa;
uniform vec2 uSome;
uniform vec2 uDeriva;
uniform float uTempo;
${TRECHOS}
void main() {
  vec2 css = gl_FragCoord.xy * uEscala;
  float ang = fbm(css / 250.0 + vec2(uTempo * 0.06, -uTempo * 0.04)) * 12.566;
  float passo = mix(uDeriva.x, uDeriva.y, ruido(css / 90.0 + 3.3));
  vec2 deriva = normalize(vec2(cos(ang), sin(ang)) + vec2(0.7, 0.35)) * passo / uEscala;
  vec2 q = (gl_FragCoord.xy - deriva - vec2(0.0, uDesloca)) / uTam;
  vec2 e = 1.0 / uTam;
  float v = texture(uCampo, q).r * 255.0;
  float m = max(max(texture(uCampo, q + vec2(e.x, 0.0)).r, texture(uCampo, q - vec2(e.x, 0.0)).r),
                max(texture(uCampo, q + vec2(0.0, e.y)).r, texture(uCampo, q - vec2(0.0, e.y)).r)) * 255.0;
  v += max(m - v, 0.0) * uPuxa;
  v *= 1.0 - mix(uSome.x, uSome.y, hash12(floor(gl_FragCoord.xy) + 3.7));
  v = floor(v);
  if (uNSeg > 0) v = max(v, floor(carimbo(css) * 255.0));
  cor = vec4(max(v, 0.0) / 255.0, 0.0, 0.0, 1.0);
}`;

// o borrado da tinta da palavra (Gauss em duas passadas, só quando a palavra é reescrita)
const BORRA = `${CABECA}
uniform sampler2D uFonte;
uniform vec2 uPasso;
uniform float uSigma;
void main() {
  vec4 s = vec4(0.0);
  float peso = 0.0;
  for (int i = -12; i <= 12; i++) {
    float x = float(i);
    float w = exp(-0.5 * x * x / max(uSigma * uSigma, 1e-4));
    s += texture(uFonte, vUv + uPasso * x) * w;
    peso += w;
  }
  cor = s / peso;
}`;

const TELA = `${CABECA}
uniform sampler2D uMar;
uniform sampler2D uTexto;
uniform sampler2D uRastro;
uniform sampler2D uNevoa;
uniform sampler2D uNavio;
uniform sampler2D uAviao;
uniform vec4 uMarUv;
uniform vec2 uRes;
uniform vec2 uCss;
uniform float uAspecto;
uniform float uTempo;
uniform float uForma;
uniform float uSemente;
uniform float uMovimento;
uniform float uNoite;
uniform float uZoom;
uniform float uExposicao;
uniform float uRolagem;
uniform float uParalaxe;
uniform float uDpr;
uniform float uCursorX;
uniform float uCursorY;
uniform float uProx2D;   // 1: várias linhas de palavras (os serviços): a proximidade do cursor conta x e y
uniform float uAgua;     // 1: o fundo é o mar (swell, brilhos, sombras de nuvem); 0: uma foto parada (os serviços)
uniform vec3 uBranco;
// o navio: centro (no mar, em alturas de tela), comprimento e largura do recorte, rumo, o casco dentro do recorte
// (popa, proa, meia boca, em frações) e o nível de mipmap do tamanho em que ele aparece
uniform vec4 uNavioQ;
uniform vec2 uNavioDir;
uniform vec3 uCasco;
uniform float uNavioLod;
uniform float uNavioOn;   // de 0 a 1: o navio surge (com a esteira) quando a foto chega com a abertura andando
uniform float uEsteira;   // a esteira inteira some no fim da volta (o navio já saiu), para não sumir de uma vez
// o avião: o mesmo, mais o espelho (voando para a esquerda), a sombra e o borrão de movimento
uniform vec4 uAviaoQ;
uniform vec2 uAviaoDir;
uniform float uAviaoLod;
uniform float uAviaoOn;
uniform float uAviaoEspelha;
uniform vec2 uAviaoSombra;
uniform float uAviaoBorra;
uniform float uAviaoPerto;   // 1: o avião passa perto da câmera, por cima da palavra, sem sombra no quadro
uniform float uAviaoDesfoque;
// a abertura: tudo escondido até o avião passar; a palavra aparece por onde ele já passou. uFrente diz, linha a linha
// do recorte do avião (de baixo para cima), onde fica a ponta da frente dele (o nariz, a borda das asas), de 0 a 1
uniform float uRevela;
uniform float uFrente[64];
${RUIDO}

// fbm com o domínio girando a cada oitava (sem o xadrez do ruído de valor): a borda e a torção da esteira
float fbmG(vec2 p) {
  float s = 0.0, a = 0.5;
  mat2 g = mat2(0.8, 0.6, -0.6, 0.8);
  for (int i = 0; i < 4; i++) { s += a * ruido(p); p = g * p * 2.07 + 11.3; a *= 0.5; }
  return s / 0.9375;
}
vec2 hash22(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.103, 0.0973));
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.xx + p3.yz) * p3.zy);
}
// as células da espuma (Worley): a distância até a borda entre duas bolhas vizinhas; a espuma de hélice é essa renda de
// bordas brancas em volta de buracos de água
float celula(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  float d1 = 8.0, d2 = 8.0;
  for (int y = -1; y <= 1; y++) {
    for (int x = -1; x <= 1; x++) {
      vec2 g = vec2(float(x), float(y));
      vec2 r = g + hash22(i + g) - f;
      float d = dot(r, r);
      if (d < d1) { d2 = d1; d1 = d; } else if (d < d2) { d2 = d; }
    }
  }
  return sqrt(d2) - sqrt(d1);
}

// p e o centro em alturas de tela; devolve a coordenada dentro do recorte (0 a 1 no recorte inteiro)
vec2 noRecorte(vec2 p, vec4 q, vec2 dir) {
  vec2 d = p - q.xy;
  return vec2(dot(d, dir), dot(d, vec2(-dir.y, dir.x))) / q.zw + 0.5;
}
vec4 recorte(sampler2D t, vec2 u, float lod) {
  if (u.x < 0.0 || u.y < 0.0 || u.x > 1.0 || u.y > 1.0) return vec4(0.0);
  return textureLod(t, u, lod);
}
// a frente do avião na linha v do recorte (-1: a linha não tem avião)
float frenteDe(float v) {
  if (v < 0.0 || v > 1.0) return -1.0;
  float x = v * 63.0;
  int i = int(floor(x));
  int j = min(i + 1, 63);
  float a = uFrente[i], b = uFrente[j];
  if (a < 0.0 || b < 0.0) return max(a, b);
  return mix(a, b, fract(x));
}
// o avião com o borrão de movimento ao longo do caminho (9 amostras perto da câmera, 5 lá no alto) e o desfoque;
// devolve a cor já tratada e o alfa
vec4 aviaoCor(vec2 cp) {
  vec2 su = noRecorte(cp, uAviaoQ, uAviaoDir);
  if (uAviaoEspelha > 0.5) su.y = 1.0 - su.y;
  int n = uAviaoPerto > 0.5 ? 4 : 2;
  vec4 av = vec4(0.0);
  float soma = 0.0;
  for (int i = -4; i <= 4; i++) {
    if (abs(i) > n) continue;
    float k = float(i) / float(n);
    float peso = 1.0 - 0.35 * k * k;
    av += recorte(uAviao, su + vec2(uAviaoBorra * k, 0.0), uAviaoLod + uAviaoDesfoque) * peso;
    soma += peso;
  }
  av /= soma;
  // a foto é de sol quente: o branco perde um pouco da cor e fica abaixo do estouro
  vec3 ac = av.rgb / max(av.a, 1e-3);
  ac = mix(vec3(dot(ac, vec3(0.299, 0.587, 0.114))), ac, 0.55) * vec3(1.0, 0.97, 0.93) * 0.9;
  return vec4(ac, av.a);
}

void main() {
  vec2 uv = vUv;
  float t = uTempo;
  float mov = uMovimento;
  vec2 css = gl_FragCoord.xy / uDpr;

  // câmera: respiração lenta, uma deriva bem devagar, barril leve e tremor de película
  vec2 c = uv - 0.5;
  c.x *= uAspecto;
  float r2 = dot(c, c);
  float zoom = uZoom * (1.0 + 0.011 * sin(t * 0.25) * mov);
  vec2 cam = c * (1.0 + 0.026 * r2) / zoom;
  cam.x /= uAspecto;
  float quadro = floor(t * 24.0);
  vec2 tremor = (vec2(hash12(vec2(quadro, 1.7)), hash12(vec2(quadro, 8.3))) - 0.5) * (0.8 * uDpr / uRes) * mov;
  vec2 camUv = cam + 0.5 + tremor + vec2(sin(t * 0.043), cos(t * 0.031)) * vec2(0.005, 0.007) * mov;
  vec2 cp = camUv * vec2(uAspecto, 1.0);                       // a câmera, em alturas de tela (o avião)
  vec2 mp = (camUv - vec2(0.0, uRolagem * uParalaxe)) * vec2(uAspecto, 1.0);   // o mar parado (navio e esteira)

  // o swell: três ondas longas em direções vizinhas e um fervido fino que anda (a foto vira água)
  vec2 k1 = vec2(0.83, 0.56), k2 = vec2(0.62, 0.78), k3 = vec2(0.95, 0.31);
  vec2 sw = k1 * sin(dot(mp, k1) * 14.3 - t * 0.74) * 0.0036
          + k2 * sin(dot(mp, k2) * 10.1 - t * 0.57) * 0.0028
          + k3 * sin(dot(mp, k3) * 7.4 - t * 0.42) * 0.0022;
  sw += (vec2(ruido(mp * 23.0 + t * 0.33), ruido(mp * 23.0 - t * 0.29 + 7.1)) - 0.5) * 0.0026;
  sw *= mov * uAgua;
  vec2 mm = (mp + sw) / vec2(uAspecto, 1.0) * uMarUv.xy + uMarUv.zw;
  vec2 ab = (uv - 0.5) * r2 * (1.3 * uDpr / uRes.x) * 4.0;
  vec3 mar = vec3(texture(uMar, mm + ab).r, texture(uMar, mm).g, texture(uMar, mm - ab).b);
  float luz = dot(mar, vec3(0.299, 0.587, 0.114));
  float cintila = pow(ruido(mp * vec2(200.0, 112.0) + vec2(t * 1.1, -t * 0.7)), 7.0) * mov;
  mar += smoothstep(0.3, 0.76, luz) * cintila * 0.5 * uAgua;

  // sombras de nuvem atravessando devagar
  mar *= 1.0 - smoothstep(0.5, 0.82, fbm(mp * 1.2 + vec2(t * 0.011, t * 0.004) + 3.1)) * 0.22 * uAgua;

  // o navio
  // a névoa do cursor na água: cada pixel clareia de 50% a 100% da névoa (o pontilhado de areia), para um verde-cinza
  // pálido que ainda deixa ver a água. Ela fica na água: por cima da esteira e por baixo da sombra e do casco do navio.
  // Sobre a foto parada (os serviços, mais escura que o mar) ela fica mais rala e puxa para o cinza da neblina
  float nv = texture(uNevoa, uv).r;
  float nevK = nv > 0.0 ? clamp(nv * mix(0.5, 1.0, hash12(floor(css) + 11.0)) * 2.4, 0.0, 1.0) * mix(0.5, 0.9, uAgua) : 0.0;
  vec3 nevCor = mix(vec3(0.5, 0.58, 0.58), vec3(0.64, 0.74, 0.73), uAgua) * (0.8 + 0.4 * luz);

  if (uNavioOn > 0.0) {
    vec3 semNavio = mix(mar, nevCor, nevK);
    vec2 su = noRecorte(mp, uNavioQ, uNavioDir);
    vec2 l = (su - 0.5) * uNavioQ.zw;                        // no rumo do navio, em alturas de tela
    float L = (uCasco.y - uCasco.x) * uNavioQ.z;            // o comprimento do casco
    float popa = (uCasco.x - 0.5) * uNavioQ.z;
    float proa = (uCasco.y - 0.5) * uNavioQ.z;
    float meia = uCasco.z * uNavioQ.w;
    // a água alinhada com o rumo e parada no mar: a espuma fica no lugar enquanto o navio passa
    vec2 w = vec2(dot(mp, uNavioDir), dot(mp, vec2(-uNavioDir.y, uNavioDir.x)));
    // a esteira (como numa foto de drone): logo atrás da popa a água ferve branca (o hélice); a espuma abre em filamentos
    // e manchas que se esticam no rumo e vão rareando, sobre uma faixa turquesa de água com ar; mais para trás sobra o
    // rastro liso, onde as ondinhas somem e o brilho apaga. Tudo preso na água (anda com o swell): a espuma fica no lugar
    // enquanto o navio passa, e cada ponto vai perdendo espuma conforme o navio se afasta.
    vec2 wm = mp + sw;
    vec2 wa = vec2(dot(wm, uNavioDir), dot(wm, vec2(-uNavioDir.y, uNavioDir.x)));
    float esc = 1.0 / max(meia, 1e-3);                     // a escala da espuma acompanha a boca do navio
    float atras = (popa - l.x) / L;                        // em comprimentos de navio atrás da popa
    float fimEsteira = uEsteira;
    if (atras > -0.06 && atras < 5.2) {
      float a0 = max(atras, 0.0);
      // começa embaixo da popa, com a frente irregular (o casco cobre o começo)
      float inicio = (ruido(vec2(wa.y * esc * 2.6, 1.3)) - 0.5) * 0.035;
      float nasce = smoothstep(-0.05 + inicio, 0.035 + inicio, atras);
      float some = 1.0 - smoothstep(3.2, 5.2, a0);
      // a largura: um pouco menos que a boca logo atrás da popa, abre rápido no começo e devagar depois; borda desfiada
      float larg = meia * (0.8 + 1.12 * sqrt(a0) + 0.2 * a0);
      float desfia = fbmG(vec2(wa.x * esc * 0.7, wa.y * esc * 0.9) + 3.7) - 0.5;
      float yn = abs(l.y) / larg + desfia * (0.26 + 0.16 * min(a0, 1.5));
      float faixa = (1.0 - smoothstep(0.5, 1.0, yn)) * nasce * some * fimEsteira;
      // a água com ar por baixo da espuma: mais clara e mais verde, forte perto da popa
      float ar = faixa * exp(-a0 * 0.6);
      mar = mix(mar, mar * vec3(0.92, 1.16, 1.13) + vec3(0.012, 0.04, 0.04), ar * 0.4);
      // o rastro liso: as ondinhas apagadas (a foto do mar mais borrada), sem o brilho
      float liso = faixa * smoothstep(0.2, 1.2, a0);
      mar = mix(mar, textureLod(uMar, mm, 2.4).rgb, liso * 0.3);
      // a espuma em renda: células esticadas no rumo (mais com a idade) e torcidas, de tamanhos e bordas desiguais; as
      // bordas são grossas logo atrás do hélice (quase tudo branco, com buracos) e vão afinando e se partindo. A espuma
      // velha vira estrias ao longo do caminho (a renda esticada pela correnteza), cada vez mais raras
      if (faixa > 0.002) {
        // duas escalas: a mancha (em bocas de navio) e o grão da espuma, fino, porque a câmera está alta: de lá, a renda do
        // hélice vira uma textura miúda e a esteira é mais um clarão leve que um desenho
        vec2 fm = vec2(wa.x * esc * 0.5 / (1.0 + a0 * 0.8), wa.y * esc * 1.4);
        vec2 torce = vec2(fbmG(fm * 0.5 + 4.1), fbmG(fm * 0.5 + 9.3)) - 0.5;
        vec2 fg = vec2(wa.x * esc * 3.6 / (1.0 + a0 * 0.8), wa.y * esc * 7.5) + torce * 3.0 + vec2(0.0, t * 0.05 * mov);
        float idade = smoothstep(0.3, 1.6, a0);                 // 0: renda; 1: estrias
        float renda = 0.0, l2 = 0.0;
        if (idade < 0.999) {
          float e1 = celula(fg);
          float e2 = celula(fg * 2.1 + 7.1);
          float grosso = mix(0.36, 0.08, smoothstep(0.0, 1.0, a0)) * (1.0 - yn * 0.5) * (0.6 + 0.8 * fbmG(fm * 1.4 + 5.0));
          float l1 = 1.0 - smoothstep(grosso, grosso + 0.14, e1);
          l2 = 1.0 - smoothstep(grosso * 0.7, grosso * 0.7 + 0.12, e2);
          // de longe as células quase se fundem: a renda entra pela metade, o resto é um mosqueado macio
          renda = max(l1, l2 * 0.7) * 0.55 + smoothstep(0.38, 0.78, fbmG(fg * 0.35 + 3.3)) * 0.45;
        }
        float estria = 0.0;
        if (idade > 0.001) {
          vec2 sp = vec2(wa.x * esc * 0.3, wa.y * esc * 6.0) + torce * vec2(0.6, 2.0);
          estria = pow(1.0 - abs(2.0 * ruido(sp) - 1.0), 6.0) * smoothstep(0.4, 0.7, fbmG(sp * vec2(0.4, 0.25) + 1.0));
        }
        float presenca = smoothstep(0.32 + 0.2 * smoothstep(0.0, 2.5, a0), 0.72, fbmG(fm * 1.1 + 2.0) + 0.35 * exp(-a0 * 4.0));
        float espuma = mix(renda, estria * 0.6, idade) * presenca * faixa;
        // o fervido do hélice: curto, logo atrás da popa
        float ferve = exp(-a0 * 9.0) * faixa * (1.0 - smoothstep(0.1, 0.75, yn));
        espuma = max(espuma, ferve * (0.6 + 0.4 * l2));
        espuma *= mix(0.3, 1.0, exp(-a0 * 1.6));               // a espuma velha quase some
        // a espuma pega a luz da foto: mais clara onde o mar está claro, nunca branco de papel
        vec3 tom = vec3(0.64, 0.73, 0.72) * (0.82 + 0.5 * luz);
        mar = mix(mar, tom, clamp(espuma, 0.0, 1.0) * 0.52);
      }
    }
    // os dois braços de ondas que abrem a ~19 graus a partir da proa: uma linha de água mexida (mais clara) que vai
    // alargando e apagando, com a crista quebrando branca só aos pedaços
    float daProa = proa - l.x;
    if (daProa > 0.0 && daProa < L * 2.8) {
      float braco = abs(l.y) - meia * 0.8 - daProa * 0.34;
      float grossura = 0.0022 + daProa * 0.012;
      float linha = exp(-(braco * braco) / (grossura * grossura)) * exp(-daProa / (L * 0.95)) * (1.0 - smoothstep(2.0, 2.8, daProa / L)) * fimEsteira;
      float crista = smoothstep(0.5, 0.78, fbmG(vec2(wa.x * esc * 1.6, wa.y * esc * 2.2) + 9.0));
      mar = mix(mar, mar * 1.15 + vec3(0.01, 0.02, 0.02), clamp(linha, 0.0, 1.0) * 0.35);
      mar = mix(mar, vec3(0.7, 0.78, 0.77) * (0.85 + 0.4 * luz), clamp(linha * crista, 0.0, 1.0) * 0.25);
    }
    mar = mix(mar, nevCor, nevK);
    // o bigode de proa e a espuma rente ao casco (ao vai de 0 na popa a 1 na ponta da proa)
    vec4 casco = recorte(uNavio, su, uNavioLod);
    float rente = recorte(uNavio, su, uNavioLod + 3.2).a * (1.0 - casco.a);
    float ao = (su.x - uCasco.x) / (uCasco.y - uCasco.x);
    float bigode = rente * (smoothstep(0.72, 0.97, ao) + 0.45 * (1.0 - smoothstep(0.015, 0.13, ao))) * smoothstep(0.2, 0.7, ruido(w * vec2(90.0, 160.0)));
    mar = mix(mar, vec3(0.88, 0.92, 0.9), clamp(bigode * 2.6, 0.0, 1.0) * 0.85);
    // a sombra do casco na água, para baixo e para a esquerda
    mar *= 1.0 - recorte(uNavio, noRecorte(mp + vec2(0.009, 0.015), uNavioQ, uNavioDir), uNavioLod + 2.0).a * 0.42;
    // o casco: a foto é de sol cheio; aqui ela ganha a luz da foto do mar (menos exposição, o meio caindo mais que as
    // luzes), menos cor, as sombras para o verde-mar e as luzes quentes, e o véu do ar entre a câmera e o mar
    vec3 fc = casco.rgb / max(casco.a, 1e-3);
    float fl = dot(fc, vec3(0.299, 0.587, 0.114));
    fc = pow(mix(vec3(fl), fc, 0.7), vec3(1.2)) * 0.58;
    fc *= mix(vec3(0.82, 1.0, 1.04), vec3(1.04, 0.98, 0.9), smoothstep(0.3, 0.85, fl));
    fc = mix(fc, vec3(0.0, 0.2, 0.22), 0.15);
    mar = mar * (1.0 - casco.a) + fc * casco.a;
    mar = mix(semNavio, mar, uNavioOn);
  } else {
    mar = mix(mar, nevCor, nevK);
  }

  // o avião lá no alto: a sombra corre no mar, menor e borrada; ele passa por cima, com um borrão de movimento
  if (uAviaoOn > 0.0 && uAviaoPerto < 0.5) {
    vec2 sa = noRecorte(cp - uAviaoSombra, vec4(uAviaoQ.xy, uAviaoQ.zw * ${AVIAO.sombraEscala}), uAviaoDir);
    if (uAviaoEspelha > 0.5) sa.y = 1.0 - sa.y;
    mar *= 1.0 - recorte(uAviao, sa, uAviaoLod + 2.4).a * 0.34;
    vec4 av = aviaoCor(cp);
    mar = mar * (1.0 - av.a) + av.rgb * av.a;
  }
  mar *= mix(1.0, 0.16, uNoite);

  // as letras: a tinta borrada, menos o rastro (com a borda irregular de um ruído preso à página), mais um ruído lento
  // que quase sempre tira um pouco; a faixa que vira branco depende de quão perto o cursor está de cada letra; e um
  // ruído fino que anda com o tempo decide pixel a pixel (a borda ferve)
  vec2 tUv = uv - vec2(0.0, uRolagem);
  vec4 tx = texture(uTexto, tUv);
  float A = tx.r;
  float letra = 0.0;
  // na abertura, a palavra existe só por onde o avião já passou: a frente fica um pouco atrás do nariz e da borda das
  // asas, embaixo do avião, então ela nunca aparece nascendo (atrás dele ela já está lá)
  float revelado = 1.0;
  if (uRevela > 0.5) {
    revelado = 0.0;
    if (uAviaoOn > 0.5) {
      vec2 sr = noRecorte(cp, uAviaoQ, uAviaoDir);
      if (uAviaoEspelha > 0.5) sr.y = 1.0 - sr.y;
      float fr = frenteDe(sr.y);
      revelado = fr > -0.5 ? 1.0 - smoothstep(fr - 0.07, fr - 0.035, sr.x) : 1.0 - smoothstep(-0.03, 0.0, sr.x);
    }
  }
  if (A > 0.003) {
    vec2 pag = css - vec2(0.0, uRolagem * uCss.y);
    float a = A;
    a -= (1.0 - revelado) * 2.0;
    float rastro = texture(uRastro, uv).r;
    if (rastro > 0.0) a -= rastro * (rastro + (ruido(pag / 6.5) + ruido(pag / 38.0) + ruido(pag / 210.0)) / 3.0);
    a += mix(-0.55, 0.09, ruido3(vec3(pag / 185.0, t / 5.4 + uSemente))) * A;
    // a entrada: cresce do meio para as pontas, com a frente irregular
    if (uForma > 0.0) {
      float d = length((uv - 0.5) * vec2(uAspecto, 1.0)) / (0.5 * uAspecto);
      d += (ruido(pag / 27.0) - 0.5) * 0.3 + (ruido(pag / 6.0) - 0.5) * 0.14;
      a -= clamp((d - (1.0 - uForma) * 1.66 + 0.24) * 3.2 + 0.55, 0.0, 1.0) * 1.5;
    }
    // a proximidade do cursor à letra (o centro dela vem no verde e, com várias linhas, a altura no azul)
    float dx = tx.g / A - uCursorX;
    float dy = (tx.b / A - uCursorY) / uAspecto;
    float k = clamp((1.0 - (uProx2D > 0.5 ? length(vec2(dx, dy)) : abs(dx)) - 0.22) / 0.78, 0.0, 1.0);
    float meio = mix(0.31, 0.46, k);
    float metade = mix(0.082, 0.37, k);
    float faixa = smoothstep(meio - metade, meio + metade, a);
    float ferve = (ruido3(vec3(css, t * 4.6)) - 0.5) * 1.85;
    letra = step(mix(0.055, 0.27, k), faixa * (1.0 + ferve));
  }
  // cor de cinema no mar (sombras para o verde-mar, vinheta); as letras entram por cima, brancas de ponta a ponta
  float lumMar = dot(mar, vec3(0.299, 0.587, 0.114));
  mar = mix(mar, mar * vec3(0.86, 1.02, 1.05), (1.0 - lumMar) * 0.35);
  vec2 vg = uv - 0.5;
  mar *= 1.0 - dot(vg, vg) * 0.62;
  vec3 col = mix(mar, uBranco, letra);
  col += uBranco * textureLod(uTexto, tUv, 4.0).r * 0.045 * (1.0 - letra) * (1.0 - uForma) * revelado;   // halo das letras
  // o avião perto da câmera passa entre ela e o mar: por cima da palavra, com a mesma vinheta e a noite
  if (uAviaoOn > 0.0 && uAviaoPerto > 0.5) {
    vec4 av = aviaoCor(cp);
    av.rgb *= (1.0 - dot(vg, vg) * 0.62) * mix(1.0, 0.16, uNoite);
    col = col * (1.0 - av.a) + av.rgb * av.a;
  }
  col *= uExposicao;
  // o grão de película por cima de tudo
  float lum = dot(col, vec3(0.299, 0.587, 0.114));
  float grao = hash12(floor(css / 1.2) + quadro * vec2(37.0, 17.0));
  col += (grao - 0.5) * 0.075 * (0.55 + 0.45 * (1.0 - abs(lum - 0.5) * 2.0));
  cor = vec4(col, 1.0);
}`;

/**
 * Cria o mar num canvas. opcoes: foto (url), palavra (o elemento com uma letra por span .l e o marcador .base),
 * noite (0 a 1), fixo (o canvas fica preso atrás da página), movimento (false com movimento reduzido), toque (celular),
 * cena ({ navioY, navioYEmPe, navioFase, aviao, aviaoPerto, aviaoAuto }: a altura em que o navio passa (na tela deitada
 * e na de pé), em que ponto da volta ele começa, se o avião passa, se ele passa perto da câmera (grande e por cima da
 * palavra) e se passa sozinho de tempos em tempos (sem isso, só quando chamado: a abertura da hero); navio: false tira o
 * navio; agua: false faz do fundo uma foto parada, sem swell, brilhos nem sombras de nuvem (os serviços).
 * A palavra pode ter várias linhas: cada uma com o seu marcador .base (aí a proximidade do cursor conta x e y).
 * Devolve null se o aparelho não tem WebGL2 ou falha ao compilar.
 */
export function criaMar(canvas, { foto, palavra, noite = 0, fixo = false, movimento = true, toque = false, branco = [0.945, 0.958, 0.935], cena = {} }) {
  const gl = contexto(canvas);
  if (!gl) return null;
  const R8 = [gl.R8, gl.RED, gl.UNSIGNED_BYTE];
  const RGBA8 = [gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE];
  const {
    navioY = 0.17, navioYEmPe = navioY, navioFase = 0.27, aviao: comAviao = true, aviaoPerto = false, aviaoAuto = true,
    navio: comNavio = true, agua = true,
  } = cena;
  const variasLinhas = !!palavra && palavra.querySelectorAll('.base').length > 1;
  const AV = aviaoPerto ? { ...AVIAO, ...PERTO } : { ...AVIAO, desfoque: 0, obturador: 0.5 };

  const p = { rastro: programa(gl, RASTRO), nevoa: programa(gl, NEVOA), borra: programa(gl, BORRA), tela: programa(gl, TELA) };
  const compilados = compilou(gl, ...Object.values(p));
  compilados.catch(() => {});
  // abre leve e sobe a nitidez conforme os quadros; quem não acompanha pinta só com a página parada
  const ritmo = new Ritmo(() => { if (estado.pronto && tamanhos()) escreve(); }, [1, 0.8, 0.62]);
  const densidade = () => Math.min(window.devicePixelRatio || 1, toque ? DPR_TOQUE : DPR_MAX) * ritmo.escala;
  const desenha = triangulo(gl);

  const estado = {
    w: 0, h: 0, cssW: 1, cssH: 1, dpr: 1, aspecto: 1, tempo: 0, forma: 1, zoom: 1, exposicao: 1, noite,
    semente: Math.random() * 50, vivo: false, pronto: false, quadro: 0, ultimo: 0, sobra: 0, rolagem: 0, rolagemAntes: 0,
    ondas: false, dormindo: false, mexida: 0, cursorX: 0.5, cursorY: 0.5, rapidez: 0, deslocaRastro: 0, deslocaNevoa: 0,
    paradoRastro: RASTRO_DORME + 1, paradoNevoa: NEVOA_DORME + 1, proximoAviao: AV.primeira, aviao: null,
    fonte: 100, faixa: [0.5, 0.2], pintou: false, revela: false,
    // para os testes: pausa congela o relógio, navioS fixa o ponto da volta do navio (0 a 1), e navioQ/aviaoQ dizem
    // onde as peças foram pintadas por último (centro, comprimento e largura do recorte, em alturas de tela, y para cima)
    pausa: false, navioS: null, navioQ: null, aviaoQ: null,
  };
  let rastro, nevoa, texPapel = null, borrao = null, texto = null;
  let texMar = null, marW = 1, marH = 1;
  let navio = null, texNavio = null, aviao = null, texAviao = null;
  const papel = document.createElement('canvas');
  const ctx2d = papel.getContext('2d');

  // acorda o laço que dormiu (movimento reduzido) quando alguém mexe
  function acorda() {
    estado.mexida = performance.now();
    if (estado.vivo && estado.dormindo) {
      estado.dormindo = false;
      estado.ultimo = 0;
      requestAnimationFrame(quadro);
    }
  }

  // ---------- tamanho ----------
  function tamanhos() {
    const caixa = canvas.getBoundingClientRect();
    const dpr = densidade();
    const w = Math.max(2, Math.round(caixa.width * dpr));
    const h = Math.max(2, Math.round(caixa.height * dpr));
    if (w === estado.w && h === estado.h) return false;
    Object.assign(estado, { w, h, dpr, aspecto: w / h, cssW: caixa.width, cssH: caixa.height });
    canvas.width = w;
    canvas.height = h;
    [rastro, nevoa, borrao, texto].forEach((x) => x?.apaga());
    const cw = Math.max(8, Math.round(caixa.width));
    const ch = Math.max(8, Math.round(caixa.height));
    rastro = par(gl, cw, ch, R8);
    nevoa = par(gl, Math.max(8, Math.ceil(caixa.width / NEVOA_PX)), Math.max(8, Math.ceil(caixa.height / NEVOA_PX)), R8);
    borrao = alvo(gl, cw, ch, RGBA8);
    texto = alvo(gl, cw, ch, RGBA8);
    estado.paradoRastro = RASTRO_DORME + 1;
    estado.paradoNevoa = NEVOA_DORME + 1;
    return true;
  }

  // ---------- a palavra: R é a tinta, G é o meio de cada letra (para o "perto" de cada uma), borrada no GL ----------
  function escreve() {
    if (!palavra || !texto) return;
    const caixa = canvas.getBoundingClientRect();
    papel.width = texto.w;
    papel.height = texto.h;
    const sx = texto.w / caixa.width;
    const sy = texto.h / caixa.height;
    ctx2d.fillStyle = '#000';
    ctx2d.fillRect(0, 0, papel.width, papel.height);
    const estilo = getComputedStyle(palavra);
    const tam = parseFloat(estilo.fontSize);
    ctx2d.font = `${estilo.fontWeight} ${tam * sy}px ${estilo.fontFamily}`;
    ctx2d.textBaseline = 'alphabetic';
    const bases = [...palavra.querySelectorAll('.base')];
    if (!bases.length) return;
    const volta = fixo ? estado.rolagem * caixa.height : 0;
    // cada letra na linha de base da sua linha (o .base irmão dela; numa palavra só, o único) e o espaço entre letras do
    // pai dela; no verde vai o meio da letra na largura e no azul, na altura (y para cima), para a proximidade do cursor
    const espacos = new Map();
    const fontes = new Map();
    for (const l of palavra.querySelectorAll('.l')) {
      const linha = l.parentElement;
      const base = (linha.querySelector(':scope > .base') ?? bases[0]).getBoundingClientRect();
      if (!espacos.has(linha)) {
        const e = getComputedStyle(linha);
        espacos.set(linha, parseFloat(e.letterSpacing) || 0);
        fontes.set(linha, `${e.fontWeight} ${parseFloat(e.fontSize) * sy}px ${e.fontFamily}`);
      }
      const espaco = espacos.get(linha);
      ctx2d.font = fontes.get(linha);
      const r = l.getBoundingClientRect();
      const ch = l.textContent;
      const meio = Math.round(255 * Math.min(1, Math.max(0, (r.left + r.width / 2 - caixa.left) / caixa.width)));
      const meioY = Math.round(255 * Math.min(1, Math.max(0, 1 - (r.top + r.height / 2 - caixa.top) / caixa.height)));
      ctx2d.fillStyle = `rgb(255, ${meio}, ${meioY})`;
      const largura = ctx2d.measureText(ch).width;
      const esperado = (r.width - espaco) * sx;
      ctx2d.save();
      ctx2d.translate((r.left - caixa.left) * sx, (base.top + volta - caixa.top) * sy);
      if (largura > 0) ctx2d.scale(esperado / largura, 1);
      ctx2d.fillText(ch, 0, 0);
      ctx2d.restore();
    }
    // a faixa da palavra (onde os traços invisíveis passam), em px de CSS com y para cima: da primeira à última linha
    const b0 = bases[0].getBoundingClientRect();
    const b1 = bases[bases.length - 1].getBoundingClientRect();
    const alto = (b1.top - b0.top) + tam * 0.92;
    estado.fonte = tam;
    estado.faixa = [caixa.height - ((b0.top + b1.top) / 2 + volta - caixa.top) + tam * 0.36, alto];
    if (texPapel) atualiza(gl, texPapel, papel, { mip: false });
    else texPapel = textura(gl, papel, { mip: false });
    // borra em duas passadas e guarda com mipmaps (o halo lê um nível alto)
    p.borra.usa();
    gl.uniform1f(p.borra.u.uSigma, DESFOQUE * tam);
    gl.uniform2f(p.borra.u.uPasso, 1 / texto.w, 0);
    gl.uniform1i(p.borra.u.uFonte, liga(gl, texPapel, 0));
    desenha(borrao);
    gl.uniform2f(p.borra.u.uPasso, 0, 1 / texto.h);
    gl.uniform1i(p.borra.u.uFonte, borrao.liga(0));
    desenha(texto);
    gl.bindTexture(gl.TEXTURE_2D, texto.tex);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  }

  // ---------- o cursor ----------
  const ponteiro = { x: 0, y: 0, dentro: false, t: 0, andou: 0 };   // px de CSS do canvas, y para cima
  const trechos = [];     // { a, b, forca (a névoa), nevoa (se vai para a água), escala (a névoa leva menos rolagem) }
  let movido = 0;         // px de caminho neste quadro (a rapidez)
  function aoMover(e) {
    // toque e caneta rolam a página: no celular o rastro não segue o dedo
    if ((e.pointerType && e.pointerType !== 'mouse') || !estado.vivo) { ponteiro.dentro = false; return; }
    acorda();
    const caixa = canvas.getBoundingClientRect();
    const x = e.clientX - caixa.left;
    const y = caixa.height - (e.clientY - caixa.top);
    if (x < 0 || x > caixa.width || y < 0 || y > caixa.height) { ponteiro.dentro = false; return; }
    const agora = performance.now();
    estado.cursorX = x / caixa.width;
    estado.cursorY = y / caixa.height;
    if (!ponteiro.dentro) { Object.assign(ponteiro, { x, y, dentro: true, t: agora, andou: 0 }); return; }
    if (agora - ponteiro.t > NEVOA_PAUSA) ponteiro.andou = 0;
    const dist = Math.hypot(x - ponteiro.x, y - ponteiro.y);
    ponteiro.t = agora;
    if (dist < 0.5) return;
    ponteiro.andou += dist / caixa.height;
    movido += dist;
    trechos.push({ a: [ponteiro.x, ponteiro.y], b: [x, y], forca: Math.min(1, ponteiro.andou / NEVOA_ARRANQUE), nevoa: true });
    ponteiro.x = x;
    ponteiro.y = y;
  }
  window.addEventListener('pointermove', aoMover, { passive: true });
  const sai = () => { ponteiro.dentro = false; };
  document.documentElement.addEventListener('mouseleave', sai);
  window.addEventListener('blur', sai);

  /**
   * Um traço invisível: uma curva entre dois lados diferentes da faixa da palavra, com o ponto de controle na linha do
   * meio dela; às vezes para um instante e continua (a chance cai pela metade a cada parada).
   */
  function traco() {
    const W = estado.cssW;
    const [meioY, alt] = estado.faixa;
    const lados = [0, 1, 2, 3].sort(() => Math.random() - 0.5).slice(0, 2);   // esquerda, direita, baixo, cima
    const ponto = (lado) => {
      const s = Math.random();
      if (lado === 0) return [-8, meioY + (s - 0.5) * alt];
      if (lado === 1) return [W + 8, meioY + (s - 0.5) * alt];
      return [s * W, meioY + (lado === 2 ? -0.5 : 0.5) * alt];
    };
    const a = ponto(lados[0]);
    const b = ponto(lados[1]);
    const ctrl = [W * (0.15 + Math.random() * 0.7), meioY];
    const dur = TRACO_DUR[0] + Math.random() * (TRACO_DUR[1] - TRACO_DUR[0]);
    const passos = Math.max(6, Math.round(dur * 60));
    const volta = () => (fixo ? estado.rolagem * estado.cssH : 0);   // a faixa anda com a página
    let k = 0;
    let antes = null;
    let chance = 0.5;
    const anda = () => {
      if (k > passos || !estado.vivo) return;
      const s = k / passos;
      const dy = volta();
      const x = (1 - s) * (1 - s) * a[0] + 2 * (1 - s) * s * ctrl[0] + s * s * b[0];
      const y = (1 - s) * (1 - s) * a[1] + 2 * (1 - s) * s * ctrl[1] + s * s * b[1] + dy;
      if (antes) trechos.push({ a: antes, b: [x, y], forca: 0, nevoa: false });
      antes = [x, y];
      k++;
      if (k < passos && Math.random() < chance / passos * 2.2) { chance /= 2; setTimeout(anda, TRACO_PAUSA * 1000); }
      else setTimeout(anda, 1000 / 60);
    };
    anda();
  }

  // ---------- os passos dos rastros ----------
  function manda(prog, lista, raio) {
    const u = prog.u;
    const segs = new Float32Array(SEGMENTOS * 4);
    const forcas = new Float32Array(SEGMENTOS);
    const n = Math.min(lista.length, SEGMENTOS);
    for (let i = 0; i < n; i++) {
      const s = lista[lista.length - n + i];
      segs.set([s.a[0], s.a[1], s.b[0], s.b[1]], i * 4);
      forcas[i] = s.f;
    }
    gl.uniform4fv(u.uSeg, segs);
    gl.uniform1fv(u.uForca, forcas);
    gl.uniform1i(u.uNSeg, n);
    gl.uniform1f(u.uRaio, raio);
  }

  function passoRastro(lista) {
    const dy = Math.trunc(estado.deslocaRastro);
    if (lista.length) estado.paradoRastro = 0;
    else if (++estado.paradoRastro > RASTRO_DORME) { estado.deslocaRastro -= dy; return; }
    estado.deslocaRastro -= dy;
    p.rastro.usa();
    const u = p.rastro.u;
    gl.uniform2f(u.uTam, rastro.w, rastro.h);
    gl.uniform1i(u.uDesloca, dy);
    gl.uniform1f(u.uPuxa, RASTRO_PUXA);
    gl.uniform1f(u.uVizinho, RASTRO_VIZINHO);
    gl.uniform1f(u.uDecai, RASTRO_DECAI);
    manda(p.rastro, lista, RASTRO_RAIO * estado.cssH);
    gl.uniform1i(u.uCampo, rastro.le.liga(0));
    desenha(rastro.escreve);
    rastro.troca();
  }

  function passoNevoa(lista) {
    const dy = estado.deslocaNevoa;
    estado.deslocaNevoa = 0;
    if (lista.length) estado.paradoNevoa = 0;
    else if (++estado.paradoNevoa > NEVOA_DORME) return;
    p.nevoa.usa();
    const u = p.nevoa.u;
    const fator = NEVOA_LENTO + (1 - NEVOA_LENTO) * Math.min(1, estado.rapidez / NEVOA_RAPIDO);
    gl.uniform2f(u.uTam, nevoa.w, nevoa.h);
    gl.uniform2f(u.uEscala, estado.cssW / nevoa.w, estado.cssH / nevoa.h);
    gl.uniform1f(u.uDesloca, dy);
    gl.uniform1f(u.uPuxa, NEVOA_PUXA);
    gl.uniform2f(u.uSome, NEVOA_SOME[0], NEVOA_SOME[1]);
    gl.uniform2f(u.uDeriva, NEVOA_DERIVA[0], NEVOA_DERIVA[1]);
    gl.uniform1f(u.uTempo, estado.tempo);
    manda(p.nevoa, lista, NEVOA_RAIO * estado.cssH * fator);
    gl.uniform1i(u.uCampo, nevoa.le.liga(0));
    desenha(nevoa.escreve);
    nevoa.troca();
  }

  function anda(dt, desloca) {
    // a página andou: os rastros andam junto (a névoa, na velocidade do mar)
    estado.deslocaRastro += desloca * estado.cssH;
    estado.deslocaNevoa += (desloca * estado.cssH * PARALAXE) / (estado.cssH / nevoa.h);
    estado.sobra = Math.min(estado.sobra + dt, PASSO * PASSOS_MAX);
    if (estado.sobra < PASSO) return;   // a 120 Hz, metade dos quadros não dá passo: os trechos esperam o próximo
    const zona = fixo ? 1 - suave(NEVOA_SAI[0], NEVOA_SAI[1], estado.rolagem) : 1;
    const naPalavra = !fixo || estado.rolagem < 1.1;
    const letras = naPalavra ? trechos.map((s) => ({ a: s.a, b: s.b, f: 1 })) : [];
    const agua = trechos.filter((s) => s.nevoa && zona > 0).map((s) => ({ a: s.agua ?? s.a, b: s.b, f: s.forca * zona }));
    trechos.length = 0;
    let primeiro = true;
    while (estado.sobra >= PASSO) {
      estado.sobra -= PASSO;
      passoRastro(primeiro ? letras : []);
      passoNevoa(primeiro ? agua : []);
      primeiro = false;
    }
  }

  // ---------- o navio e o avião ----------
  function navioAgora() {
    const A = estado.aspecto;
    const L = (A < 1 ? NAVIO.cascoEmPe : NAVIO.casco) * A;           // o casco, em alturas de tela
    const comp = L / (navio.casco.x1 - navio.casco.x0);
    const larg = comp * (navio.h / navio.w);
    const s = estado.navioS ?? (movimento ? (((navioFase + estado.tempo / NAVIO.periodo) % 1) + 1) % 1 : navioFase);
    const x = NAVIO.de + (NAVIO.ate - NAVIO.de) * s;                 // o meio do navio, em fração da largura
    const y = (A < 1 ? navioYEmPe : navioY) + (x - 0.5) * A * Math.tan(NAVIO.rumo);
    const lod = Math.max(0, Math.log2(navio.w / Math.max(1, comp * estado.h)));
    return { q: [x * A, y, comp, larg], dir: [Math.cos(NAVIO.rumo), Math.sin(NAVIO.rumo)], lod, esteira: 1 - suave(0.86, 0.995, s) };
  }

  // sorteia uma passada: de que lado, em que altura e para onde (perto da câmera ela cruza o meio da tela, de fora a fora)
  function passaAviao() {
    const daEsquerda = Math.random() < 0.6;
    let y0, y1, fora;
    if (aviaoPerto) {
      const A = estado.aspecto;
      fora = 0.06 + (A < 1 ? AV.comprimentoEmPe : AV.comprimento) / (2 * (aviao?.ocupa ?? 0.87));   // meio avião + folga
      y0 = 0.3 + Math.random() * 0.4;
      y1 = Math.min(0.85, Math.max(0.15, y0 + (Math.random() - 0.5) * 0.3));
    } else {
      fora = 0.16;
      y0 = 0.6 + Math.random() * 0.34;
      y1 = 0.48 + Math.random() * 0.44;
    }
    estado.aviao = { t0: estado.tempo, de: [daEsquerda ? -fora : 1 + fora, y0], ate: [daEsquerda ? 1 + fora : -fora, y1] };
    estado.proximoAviao = estado.tempo + AV.duracao + AV.intervalo[0] + Math.random() * (AV.intervalo[1] - AV.intervalo[0]);
  }

  // o tamanho do recorte do avião (comprimento e largura, em alturas de tela): na abertura as asas cobrem a tela de ponta
  // a ponta (a altura deitada, a largura de pé), senão o comprimento é uma fração da largura
  function tamanhoAviao(revela) {
    const A = estado.aspecto;
    if (revela) {
      const larg = (REVELA.cobre * (A < 1 ? A : 1)) / aviao.envergadura;
      return [larg * (aviao.w / aviao.h), larg];
    }
    const comp = ((A < 1 ? AV.comprimentoEmPe : AV.comprimento) * A) / aviao.ocupa;   // o recorte tem folga em volta
    return [comp, comp * (aviao.h / aviao.w)];
  }

  /**
   * A passada da abertura: o avião cruza uma vez, grande, com o corpo no meio da palavra (deitada, da esquerda para a
   * direita; de pé, de baixo para cima), e a palavra aparece por onde ele passa. Devolve o caminho em px de CSS do canvas
   * (y para baixo), o comprimento do avião e a duração, para a página revelar o resto por onde ele já passou.
   */
  function passaRevelando(duracao = REVELA.duracao) {
    const A = estado.aspecto;
    const [comp] = tamanhoAviao(true);
    const folga = 0.04;
    let de, ate;
    if (A >= 1) {
      const y = estado.faixa[0] / estado.cssH;                       // o meio da palavra (alturas, y para cima)
      const fora = (comp / 2) / A + folga;
      de = [-fora, y];
      ate = [1 + fora, y];
    } else {
      de = [0.5, -(comp / 2) - folga];
      ate = [0.5, 1 + comp / 2 + folga];
    }
    estado.aviao = { t0: estado.tempo, de, ate, revela: true, duracao };
    estado.revela = true;
    acorda();
    const px = (p) => [p[0] * estado.cssW, (1 - p[1]) * estado.cssH];
    return { de: px(de), ate: px(ate), comp: comp * estado.cssH, duracao };
  }

  function aviaoAgora() {
    const v = estado.aviao;
    if (!v || !aviao) return null;
    const dur = v.duracao ?? AV.duracao;
    const s = (estado.tempo - v.t0) / dur;
    if (s > 1) { estado.aviao = null; if (v.revela) estado.revela = false; return null; }
    const A = estado.aspecto;
    const de = [v.de[0] * A, v.de[1]];
    const ate = [v.ate[0] * A, v.ate[1]];
    const d = [ate[0] - de[0], ate[1] - de[1]];
    const n = Math.hypot(d[0], d[1]);
    const [comp, larg] = tamanhoAviao(v.revela);
    const lod = Math.max(0, Math.log2(aviao.w / Math.max(1, comp * estado.h)));
    const porQuadro = (n / dur) / 60;                                  // alturas de tela por quadro
    return {
      q: [de[0] + d[0] * s, de[1] + d[1] * s, comp, larg],
      dir: [d[0] / n, d[1] / n], lod, espelha: d[0] < 0 ? 1 : 0, borra: (porQuadro * AV.obturador) / comp,
    };
  }

  function pinta() {
    const u = p.tela.u;
    p.tela.usa();
    gl.uniform1i(u.uMar, liga(gl, texMar, 0));
    gl.uniform1i(u.uTexto, texto.liga(1));
    gl.uniform1i(u.uRastro, rastro.le.liga(2));
    gl.uniform1i(u.uNevoa, nevoa.le.liga(3));
    gl.uniform1i(u.uNavio, liga(gl, texNavio ?? texMar, 4));
    gl.uniform1i(u.uAviao, liga(gl, texAviao ?? texMar, 5));
    gl.uniform4f(u.uMarUv, ...cobre(marW, marH, estado.w, estado.h));
    gl.uniform2f(u.uRes, estado.w, estado.h);
    gl.uniform2f(u.uCss, estado.cssW, estado.cssH);
    gl.uniform1f(u.uAspecto, estado.aspecto);
    gl.uniform1f(u.uTempo, estado.tempo);
    gl.uniform1f(u.uForma, estado.forma);
    gl.uniform1f(u.uSemente, estado.semente);
    gl.uniform1f(u.uMovimento, movimento ? 1 : 0);
    gl.uniform1f(u.uNoite, estado.noite);
    gl.uniform1f(u.uZoom, estado.zoom);
    gl.uniform1f(u.uExposicao, estado.exposicao);
    gl.uniform1f(u.uRolagem, fixo ? estado.rolagem : 0);
    gl.uniform1f(u.uParalaxe, movimento ? PARALAXE : 1);
    gl.uniform1f(u.uDpr, estado.dpr);
    gl.uniform1f(u.uCursorX, estado.cursorX);
    gl.uniform1f(u.uCursorY, estado.cursorY);
    gl.uniform1f(u.uProx2D, variasLinhas ? 1 : 0);
    gl.uniform1f(u.uAgua, agua ? 1 : 0);
    gl.uniform3f(u.uBranco, ...branco);
    if (navio) {
      const nv = navioAgora();
      gl.uniform4f(u.uNavioQ, ...nv.q);
      gl.uniform2f(u.uNavioDir, ...nv.dir);
      gl.uniform3f(u.uCasco, navio.casco.x0, navio.casco.x1, navio.casco.meia);
      gl.uniform1f(u.uNavioLod, nv.lod);
      gl.uniform1f(u.uEsteira, nv.esteira);
      estado.navioQ = nv.q;
    }
    gl.uniform1f(u.uNavioOn, navio ? suave(0, NAVIO.surge * 1000, performance.now() - navio.chegou) : 0);
    const av = aviaoAgora();
    if (av) {
      gl.uniform4f(u.uAviaoQ, ...av.q);
      gl.uniform2f(u.uAviaoDir, ...av.dir);
      gl.uniform1f(u.uAviaoLod, av.lod);
      gl.uniform1f(u.uAviaoEspelha, av.espelha);
      gl.uniform2f(u.uAviaoSombra, AVIAO.sombra[0], AVIAO.sombra[1]);
      gl.uniform1f(u.uAviaoBorra, av.borra);
    }
    gl.uniform1f(u.uAviaoOn, av ? 1 : 0);
    gl.uniform1f(u.uAviaoPerto, aviaoPerto ? 1 : 0);
    gl.uniform1f(u.uAviaoDesfoque, AV.desfoque);
    gl.uniform1f(u.uRevela, estado.revela ? 1 : 0);
    if (aviao?.frente) gl.uniform1fv(u.uFrente, aviao.frente);
    estado.aviaoQ = av ? av.q : null;
    desenha(null);
    estado.pintou = true;
  }

  function quadro(agora) {
    if (!estado.vivo) return;
    ritmo.conta(agora);
    // mudou de tela (DPR 1 → 2) sem mudar de tamanho: refaz os alvos e a palavra
    const dprAgora = densidade();
    if (Math.abs(dprAgora - estado.dpr) > 0.01 && tamanhos()) escreve();
    // com movimento reduzido nada anda sozinho: sem mexida há 2,5 s e com os rastros parados, o laço dorme
    if (!movimento && agora - estado.mexida > DORME && !trechos.length && estado.paradoRastro > RASTRO_DORME && estado.paradoNevoa > NEVOA_DORME) {
      estado.dormindo = true;
      return;
    }
    const dt = Math.min(Math.max((agora - (estado.ultimo || agora)) / 1000, 0), 1 / 20);
    estado.ultimo = agora;
    if (movimento && !estado.pausa) estado.tempo += dt;
    const desloca = fixo ? estado.rolagem - estado.rolagemAntes : 0;
    estado.rolagemAntes = estado.rolagem;
    // a página andou embaixo do cursor parado: um risco vertical do tamanho da rolagem (a cauda de cometa)
    if (desloca !== 0 && ponteiro.dentro && !toque) {
      const dy = desloca * estado.cssH;
      trechos.push({ a: [ponteiro.x, ponteiro.y + dy], b: [ponteiro.x, ponteiro.y], agua: [ponteiro.x, ponteiro.y + dy * PARALAXE], forca: 1, nevoa: true });
      ponteiro.andou += Math.abs(desloca);
      movido += Math.abs(dy);
    }
    // a rapidez do cursor (alturas de tela por segundo), amortecida
    if (dt > 0) estado.rapidez += ((movido / estado.cssH) / dt - estado.rapidez) * Math.min(1, dt / 0.09);
    movido = 0;
    // os traços invisíveis e o avião
    if (estado.ondas && movimento && Math.random() < dt / TRACO_MEDIA) traco();
    if (comAviao && aviaoAuto && aviao && movimento && !estado.aviao && estado.tempo > estado.proximoAviao) passaAviao();
    if (ritmo.vez(agora)) {
      if (dt > 0) anda(dt, desloca);
      pinta();
    }
    estado.quadro++;
    requestAnimationFrame(quadro);
  }

  // ---------- ciclo de vida ----------
  let espera = 0;
  let alturaAntes = 0;
  const observa = new ResizeObserver(() => {
    clearTimeout(espera);
    espera = setTimeout(() => {
      if (!estado.pronto) return;
      // no celular, a barra do navegador mexe só na altura: abaixo de ~140 px, ignora
      const r = canvas.getBoundingClientRect();
      if (toque && Math.abs(r.height - alturaAntes) < 140 && Math.abs(r.width * estado.dpr - estado.w) < 2) return;
      alturaAntes = r.height;
      if (tamanhos()) escreve();
      if (!estado.vivo) pinta();
    }, 140);
  });

  // as peças vivas chegam sozinhas, sem segurar a abertura. O navio só aparece com a foto: trocar o desenho pela foto no
  // meio da travessia seria um pulo, e desenhar os canvases tomaria a CPU bem na abertura. As fotos baixam junto com a do
  // mar e quase sempre chegam antes do primeiro quadro; se chegam depois, o navio surge em NAVIO.surge s. Se uma foto
  // falha, entra o desenho de pecas.js. Com movimento reduzido o navio fica parado e o avião não passa.
  // a foto (aberta fora da linha principal) já vem virada e com a cor multiplicada pelo alfa; o desenho sobe como canvas
  const sobe = (fonte) => (fonte instanceof HTMLCanvasElement ? textura(gl, fonte, { premult: true }) : textura(gl, fonte, { vira: false }));
  // do alfa do avião: em 64 linhas (de baixo para cima, como a textura), onde fica a ponta da frente (0 a 1 da largura
  // do recorte; -1 sem avião na linha) e a envergadura (a fração da altura do recorte que as asas ocupam)
  function mede(fonte) {
    const w = fonte.naturalWidth || fonte.width;
    const h = fonte.naturalHeight || fonte.height;
    const cv = document.createElement('canvas');
    cv.width = w;
    cv.height = h;
    const c2 = cv.getContext('2d', { willReadFrequently: true });
    c2.drawImage(fonte, 0, 0);
    const px = c2.getImageData(0, 0, w, h).data;
    const frente = new Float32Array(64);
    let cima = h, baixo = -1;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x += 2) if (px[(y * w + x) * 4 + 3] > 128) { cima = Math.min(cima, y); baixo = Math.max(baixo, y); break; }
    }
    for (let i = 0; i < 64; i++) {
      const y = Math.min(h - 1, Math.round((1 - (i + 0.5) / 64) * (h - 1)));
      let f = -1;
      for (let x = w - 1; x >= 0; x--) if (px[(y * w + x) * 4 + 3] > 128) { f = x / w; break; }
      frente[i] = f;
    }
    return { frente, envergadura: baixo >= cima ? (baixo - cima + 1) / h : 1 };
  }
  const chegou = () => (estado.pintou && movimento ? performance.now() : -Infinity);
  if (comNavio) abre(FOTOS.navio.arquivo, { premult: true })
    .then((img) => ({ w: img.width, h: img.height, casco: FOTOS.navio.casco, tex: sobe(img) }))
    .catch(() => {
      const d = desenhaNavio();
      return { w: d.canvas.width, h: d.canvas.height, casco: d.casco, tex: sobe(d.canvas) };
    })
    .then((n) => {
      texNavio = n.tex;
      navio = { ...n, chegou: chegou() };
      acorda();
    });
  let avisaAviao;
  const aviaoPronto = new Promise((ok) => { avisaAviao = ok; });
  if (comAviao) {
    Promise.all([abre(FOTOS.aviao.arquivo, { premult: true }), abre(FOTOS.aviao.arquivo, { largura: 400 })])
      .then(([img, menor]) => ({ w: img.width, h: img.height, ocupa: FOTOS.aviao.ocupa, tex: sobe(img), ...mede(menor) }))
      .catch(() => {
        const d = desenhaAviao();
        return { w: d.canvas.width, h: d.canvas.height, ocupa: 0.87, tex: sobe(d.canvas), ...mede(d.canvas) };
      })
      .then((a) => {
        texAviao = a.tex;
        aviao = a;
        avisaAviao(true);
      });
  } else avisaAviao(false);

  const pronto = new Promise((resolve, reject) => {
    Promise.all([abre(foto), compilados]).then(async ([img]) => {
      marW = img.width;
      marH = img.height;
      texMar = textura(gl, img, { espelha: fixo, vira: false });
      await new Promise((ok) => requestAnimationFrame(ok));
      tamanhos();
      alturaAntes = canvas.getBoundingClientRect().height;
      if (palavra) {
        const est = getComputedStyle(palavra);
        await document.fonts.load(`${est.fontWeight} 100px ${est.fontFamily}`);
      }
      escreve();
      if (await custo(gl, pinta) > PESA) throw new Error('mar pesado para este aparelho');
      estado.pronto = true;
      observa.observe(canvas);
      pinta();
      resolve();
    }).catch(reject);
  });

  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    estado.vivo = false;
    canvas.dispatchEvent(new CustomEvent('mar:perdido'));
  });

  return {
    pronto,
    estado,
    /** um traço invisível pela palavra (os testes chamam) */
    onda: traco,
    /** uma passada do avião agora (os testes chamam) */
    aviao: () => { if (aviao) passaAviao(); },
    /** a foto do avião chegou (true) ou não há avião (false) */
    aviaoPronto,
    /** a passada da abertura, que revela a palavra (devolve o caminho em px de CSS e a duração) */
    passaRevelando,
    /** true esconde a palavra até a passada da abertura */
    set revela(v) { estado.revela = v; acorda(); },
    get revela() { return estado.revela; },
    set forma(v) { estado.forma = v; acorda(); },
    get forma() { return estado.forma; },
    set zoom(v) { estado.zoom = v; },
    get zoom() { return estado.zoom; },
    set exposicao(v) { estado.exposicao = v; },
    get exposicao() { return estado.exposicao; },
    set noite(v) { estado.noite = v; acorda(); },
    get noite() { return estado.noite; },
    /** rolagem em alturas de tela (modo preso) */
    set rolagem(v) { if (v !== estado.rolagem) { estado.rolagem = v; acorda(); } },
    /** liga os traços invisíveis que cortam a palavra sozinhos */
    ondas(sim = true) { estado.ondas = sim; },
    reescreve() { if (estado.pronto) { escreve(); if (!estado.vivo) pinta(); } },
    pinta() { if (estado.pronto) pinta(); },
    liga() {
      if (estado.vivo || !estado.pronto || gl.isContextLost()) return;
      trechos.length = 0;
      ponteiro.dentro = false;
      estado.vivo = true;
      estado.dormindo = false;
      estado.mexida = performance.now();
      estado.ultimo = 0;
      estado.rolagemAntes = estado.rolagem;
      requestAnimationFrame(quadro);
    },
    desliga() { estado.vivo = false; },
    get vivo() { return estado.vivo; },
    destroi() {
      estado.vivo = false;
      observa.disconnect();
      window.removeEventListener('pointermove', aoMover);
      document.documentElement.removeEventListener('mouseleave', sai);
      window.removeEventListener('blur', sai);
    },
  };
}

const suave = (a, b, x) => {
  const k = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return k * k * (3 - 2 * k);
};
