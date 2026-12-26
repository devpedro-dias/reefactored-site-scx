// Peças mínimas de WebGL2 usadas pelo mar da hero, pelo rodapé e pelo cockpit: contexto, programas com os uniforms
// achados sozinhos, alvos de desenho (simples e em par, para ler de um e escrever no outro) e o triângulo que cobre a tela.

export const VERTICE = `#version 300 es
layout(location = 0) in vec2 aPos;
out vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}`;

/** Contexto WebGL2 (ou null). Sem antialias: tudo é desenhado em tela cheia por shader. */
export function contexto(canvas, { alpha = false, preserva = false } = {}) {
  try {
    return canvas.getContext('webgl2', {
      alpha, antialias: false, depth: false, stencil: false, premultipliedAlpha: false,
      preserveDrawingBuffer: preserva, powerPreference: 'high-performance',
    });
  } catch {
    return null;
  }
}

function compila(gl, tipo, fonte) {
  const s = gl.createShader(tipo);
  gl.shaderSource(s, fonte);
  gl.compileShader(s);
  return s;
}

/**
 * Programa com os uniforms numa tabela: p.u.uTempo é a localização. Só pede a compilação; a tabela se preenche em
 * `compilou`, porque perguntar o resultado na hora obriga a página a parar até a placa acabar (no Windows, segundos).
 */
export function programa(gl, frag, vert = VERTICE) {
  const p = gl.createProgram();
  gl.attachShader(p, compila(gl, gl.VERTEX_SHADER, vert));
  gl.attachShader(p, compila(gl, gl.FRAGMENT_SHADER, frag));
  gl.bindAttribLocation(p, 0, 'aPos');
  gl.linkProgram(p);
  return { p, u: {}, usa: () => gl.useProgram(p) };
}

const espera = (ms) => new Promise((ok) => setTimeout(ok, ms));

/** Espera a placa compilar os programas, com a página livre, e preenche os uniforms. Rejeita se algum falhar. */
export async function compilou(gl, ...programas) {
  const paralelo = gl.getExtension('KHR_parallel_shader_compile');
  await espera(16);
  if (paralelo) while (!gl.isContextLost() && !programas.every(({ p }) => gl.getProgramParameter(p, paralelo.COMPLETION_STATUS_KHR))) await espera(16);
  for (const { p, u } of programas) {
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
      const erros = (gl.getAttachedShaders(p) ?? []).map((s) => gl.getShaderInfoLog(s)).join(' ');
      throw new Error(`programa: ${gl.getProgramInfoLog(p)} ${erros}`);
    }
    const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < n; i++) {
      const { name } = gl.getActiveUniform(p, i);
      u[name.replace(/\[0\]$/, '')] = gl.getUniformLocation(p, name);
    }
    await espera(0);
  }
}

/** Quanto a placa leva para fazer um desenho, em ms, sem a página esperar por ela (o melhor de dois, depois de um ensaio). */
export async function custo(gl, desenha) {
  let melhor = Infinity;
  for (let i = 0; i < 3; i++) {
    desenha();
    const marca = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    const t0 = performance.now();
    if (!marca) return 0;
    gl.flush();
    while (!gl.isContextLost() && gl.clientWaitSync(marca, 0, 0) === gl.TIMEOUT_EXPIRED) await espera(4);
    gl.deleteSync(marca);
    if (i) melhor = Math.min(melhor, performance.now() - t0);
  }
  return melhor;
}

const arquivos = new Map();
/** O arquivo de uma foto, baixado uma vez só. */
const arquivo = (url) => {
  if (!arquivos.has(url)) {
    const p = fetch(url, { cache: 'force-cache' }).then((r) => { if (!r.ok) throw new Error(url); return r.blob(); });
    p.catch(() => arquivos.delete(url));
    arquivos.set(url, p);
  }
  return arquivos.get(url);
};

/**
 * A foto aberta fora da linha principal e já de cabeça para baixo, pronta para subir (subir uma <img> abre a foto na
 * hora do desenho e trava a rolagem). largura: abre menor, em pé, para medir.
 */
export async function abre(url, { premult = false, largura = 0 } = {}) {
  const b = await arquivo(url);
  if (largura) return createImageBitmap(b, { resizeWidth: largura, resizeQuality: 'medium' });
  return createImageBitmap(b, { imageOrientation: 'flipY', premultiplyAlpha: premult ? 'premultiply' : 'none' });
}

/** O triângulo que cobre a tela inteira (um VAO só para todos os programas). */
export function triangulo(gl) {
  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  return (alvo) => {
    if (alvo) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, alvo.fbo);
      gl.viewport(0, 0, alvo.w, alvo.h);
    } else {
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
    }
    gl.bindVertexArray(vao);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
}

/**
 * Os formatos de textura em que dá para desenhar: meio-float (RGBA16F/RG16F/R16F) quando o aparelho aceita, senão
 * RGBA8 (aí a simulação fica mais grosseira, mas anda). Devolve null se nem isso funcionar.
 */
export function formatos(gl) {
  gl.getExtension('EXT_color_buffer_float');
  gl.getExtension('EXT_color_buffer_half_float');
  const testa = (interno, formato, tipo) => {
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texImage2D(gl.TEXTURE_2D, 0, interno, 4, 4, 0, formato, tipo, null);
    const f = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, f);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
    const ok = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.deleteFramebuffer(f);
    gl.deleteTexture(t);
    return ok;
  };
  const H = gl.HALF_FLOAT;
  if (testa(gl.RGBA16F, gl.RGBA, H)) {
    return {
      meio: true,
      rgba: [gl.RGBA16F, gl.RGBA, H],
      rg: testa(gl.RG16F, gl.RG, H) ? [gl.RG16F, gl.RG, H] : [gl.RGBA16F, gl.RGBA, H],
      r: testa(gl.R16F, gl.RED, H) ? [gl.R16F, gl.RED, H] : [gl.RGBA16F, gl.RGBA, H],
    };
  }
  const B = gl.UNSIGNED_BYTE;
  if (testa(gl.RGBA8, gl.RGBA, B)) return { meio: false, rgba: [gl.RGBA8, gl.RGBA, B], rg: [gl.RGBA8, gl.RGBA, B], r: [gl.RGBA8, gl.RGBA, B] };
  return null;
}

/** Um alvo de desenho (textura + framebuffer). */
export function alvo(gl, w, h, [interno, formato, tipo], filtro = gl.LINEAR) {
  const tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filtro);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filtro);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texImage2D(gl.TEXTURE_2D, 0, interno, w, h, 0, formato, tipo, null);
  const fbo = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
  gl.viewport(0, 0, w, h);
  gl.clearColor(0, 0, 0, 1);
  gl.clear(gl.COLOR_BUFFER_BIT);
  return {
    tex, fbo, w, h, tx: 1 / w, ty: 1 / h,
    liga(unidade) {
      gl.activeTexture(gl.TEXTURE0 + unidade);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      return unidade;
    },
    apaga() {
      gl.deleteTexture(tex);
      gl.deleteFramebuffer(fbo);
    },
  };
}

/** Par de alvos: lê de um, escreve no outro, troca. */
export function par(gl, w, h, formato, filtro) {
  let a = alvo(gl, w, h, formato, filtro);
  let b = alvo(gl, w, h, formato, filtro);
  return {
    get le() { return a; },
    get escreve() { return b; },
    w, h, tx: 1 / w, ty: 1 / h,
    troca() { [a, b] = [b, a]; },
    apaga() { a.apaga(); b.apaga(); },
  };
}

/** Textura a partir de uma imagem ou canvas (com mipmaps se pedir). */
export function textura(gl, fonte, { mip = true, repete = false, espelha = false, premult = false, vira = true } = {}) {
  const t = gl.createTexture();
  atualiza(gl, t, fonte, { mip, repete, espelha, premult, vira });
  return t;
}

/**
 * premult: a cor sobe já multiplicada pelo alfa (recortes com fundo transparente, sem franja escura nos mipmaps).
 * vira: false para um ImageBitmap que já veio de cabeça para baixo (createImageBitmap com imageOrientation 'flipY').
 */
export function atualiza(gl, t, fonte, { mip = true, repete = false, espelha = false, premult = false, vira = true } = {}) {
  gl.bindTexture(gl.TEXTURE_2D, t);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, vira);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, premult);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, fonte);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
  const modo = espelha ? gl.MIRRORED_REPEAT : repete ? gl.REPEAT : gl.CLAMP_TO_EDGE;
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, modo);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, modo);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  if (mip) {
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  } else {
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  }
}

/** Liga uma textura solta numa unidade e devolve o número da unidade (para o uniform). */
export function liga(gl, t, unidade) {
  gl.activeTexture(gl.TEXTURE0 + unidade);
  gl.bindTexture(gl.TEXTURE_2D, t);
  return unidade;
}

/** Cálculo de "cover": escala e deslocamento de uv para a imagem cobrir o canvas sem deformar. */
export function cobre(imgW, imgH, telaW, telaH, foco = [0.5, 0.5]) {
  const ri = imgW / imgH;
  const rt = telaW / telaH;
  const sx = rt < ri ? rt / ri : 1;
  const sy = rt < ri ? 1 : ri / rt;
  return [sx, sy, (1 - sx) * foco[0], (1 - sy) * foco[1]];
}
