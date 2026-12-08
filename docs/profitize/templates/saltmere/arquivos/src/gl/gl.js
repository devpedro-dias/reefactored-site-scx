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
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    const erro = gl.getShaderInfoLog(s);
    gl.deleteShader(s);
    throw new Error(`shader: ${erro}`);
  }
  return s;
}

/** Programa com os uniforms numa tabela: p.u.uTempo é a localização. */
export function programa(gl, frag, vert = VERTICE) {
  const p = gl.createProgram();
  gl.attachShader(p, compila(gl, gl.VERTEX_SHADER, vert));
  gl.attachShader(p, compila(gl, gl.FRAGMENT_SHADER, frag));
  gl.bindAttribLocation(p, 0, 'aPos');
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(`programa: ${gl.getProgramInfoLog(p)}`);
  const u = {};
  const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
  for (let i = 0; i < n; i++) {
    const { name } = gl.getActiveUniform(p, i);
    u[name.replace(/\[0\]$/, '')] = gl.getUniformLocation(p, name);
  }
  return { p, u, usa: () => gl.useProgram(p) };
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
