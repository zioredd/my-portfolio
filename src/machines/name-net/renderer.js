import { FEATURES, HIDDEN, INPUT } from "./net.js";

// Draws the network by running it: the first pass evaluates it once per pixel
// in a fragment shader, the second cuts the result into flat contour bands.

const IN4 = INPUT / 4;
const H4 = HIDDEN / 4;
const ROW_B1 = HIDDEN * 2;
const ROWS = ROW_B1 + 4;

const VERT = `#version 300 es
out vec2 uv;
void main() {
  vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  uv = p;
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`;

const NETWORK = `#version 300 es
precision highp float;
precision highp sampler2D;
in vec2 uv;
out vec4 color;
uniform sampler2D w;
uniform float aspect;
uniform float bias;
vec4 at(int x, int y) { return texelFetch(w, ivec2(x, y), 0); }
void main() {
  vec2 p = vec2((uv.x * 2.0 - 1.0) * aspect, 1.0 - uv.y * 2.0);
  vec4 x[${IN4}];
  for (int i = 0; i < ${IN4 / 2}; i++) {
    vec4 f0 = at(i * 2, ${ROW_B1 + 3});
    vec4 f1 = at(i * 2 + 1, ${ROW_B1 + 3});
    vec4 a = vec4(dot(f0.xy, p), dot(f0.zw, p), dot(f1.xy, p), dot(f1.zw, p));
    x[i] = sin(a);
    x[i + ${IN4 / 2}] = cos(a);
  }
  vec4 h1[${H4}];
  for (int j = 0; j < ${H4}; j++) {
    vec4 s = at(j, ${ROW_B1});
    for (int i = 0; i < ${IN4}; i++) {
      s += vec4(dot(at(i, j * 4), x[i]), dot(at(i, j * 4 + 1), x[i]),
                dot(at(i, j * 4 + 2), x[i]), dot(at(i, j * 4 + 3), x[i]));
    }
    h1[j] = tanh(clamp(s, -20.0, 20.0));
  }
  float o = bias;
  for (int j = 0; j < ${H4}; j++) {
    vec4 s = at(j, ${ROW_B1 + 1});
    for (int i = 0; i < ${H4}; i++) {
      s += vec4(dot(at(i, ${HIDDEN} + j * 4), h1[i]), dot(at(i, ${HIDDEN} + j * 4 + 1), h1[i]),
                dot(at(i, ${HIDDEN} + j * 4 + 2), h1[i]), dot(at(i, ${HIDDEN} + j * 4 + 3), h1[i]));
    }
    o += dot(at(j, ${ROW_B1 + 2}), tanh(clamp(s, -20.0, 20.0)));
  }
  color = vec4(o, 0.0, 0.0, 1.0);
}`;

const BANDS = `#version 300 es
precision highp float;
in vec2 uv;
out vec4 color;
uniform sampler2D field;
uniform float aspect;
uniform vec3 pointer; // x, y, strength
uniform vec3 far, ring2, ring1, ink;
float cut(float v, float edge) {
  float w = max(fwidth(v), 1e-4) * 0.7;
  return smoothstep(edge - w, edge + w, v);
}
void main() {
  vec2 d = (uv - pointer.xy) * vec2(aspect, 1.0);
  float pull = pointer.z * exp(-dot(d, d) * 14.0);
  vec2 q = uv - d / vec2(aspect, 1.0) * pull * 0.35;
  float v = texture(field, q).r + pull * 0.16;
  // Dissolve into the page along the bottom instead of ending in a hard line.
  v = mix(-1.0, v, smoothstep(0.0, 0.09, uv.y + 0.02 * sin(uv.x * 23.0)));
  vec3 c = mix(far, ring2, cut(v, -0.78));
  c = mix(c, ring1, cut(v, -0.4));
  c = mix(c, ink, cut(v, 0.0));
  color = vec4(c, 1.0);
}`;

const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);

export function createRenderer(canvas) {
  const gl = canvas.getContext("webgl2", { antialias: false, alpha: false });
  if (!gl || !gl.getExtension("EXT_color_buffer_float")) return null;

  const program = (frag) => {
    const p = gl.createProgram();
    for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, frag]]) {
      const sh = gl.createShader(type);
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      gl.attachShader(p, sh);
    }
    gl.linkProgram(p);
    return gl.getProgramParameter(p, gl.LINK_STATUS) ? p : null;
  };
  const network = program(NETWORK);
  const bands = program(BANDS);
  if (!network || !bands) return null;

  const texture = (filter) => {
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    for (const [k, v] of [
      [gl.TEXTURE_MIN_FILTER, filter],
      [gl.TEXTURE_MAG_FILTER, filter],
      [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
      [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
    ])
      gl.texParameteri(gl.TEXTURE_2D, k, v);
    return t;
  };
  const weightTex = texture(gl.NEAREST);
  const fieldTex = texture(gl.LINEAR);
  const fbo = gl.createFramebuffer();
  gl.bindVertexArray(gl.createVertexArray());

  const at = (p, n) => gl.getUniformLocation(p, n);
  const packed = new Float32Array(IN4 * ROWS * 4);
  let bias = 0;
  let fw = 0;
  let fh = 0;
  let longest = 560; // pixels along the long side of the network pass
  let tuning = true;
  let passes = 0;
  const probe = new Float32Array(4);

  const sizeField = () => {
    const k = Math.min(1, longest / Math.max(canvas.width, canvas.height));
    fw = Math.max(2, Math.round(canvas.width * k));
    fh = Math.max(2, Math.round(canvas.height * k));
    gl.bindTexture(gl.TEXTURE_2D, fieldTex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R16F, fw, fh, 0, gl.RED, gl.HALF_FLOAT, null);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, fieldTex, 0);
  };

  const runNetwork = (aspect) => {
    gl.useProgram(network);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.viewport(0, 0, fw, fh);
    gl.bindTexture(gl.TEXTURE_2D, weightTex);
    gl.uniform1f(at(network, "aspect"), aspect);
    gl.uniform1f(at(network, "bias"), bias);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  gl.useProgram(bands);
  gl.uniform3fv(at(bands, "far"), hex("#ffc60b"));
  gl.uniform3fv(at(bands, "ring2"), hex("#f6a9c8"));
  gl.uniform3fv(at(bands, "ring1"), hex("#ff5a36"));
  gl.uniform3fv(at(bands, "ink"), hex("#0b2b26"));

  return {
    resize(w, h) {
      canvas.width = w;
      canvas.height = h;
      sizeField();
    },

    setWeights(p, freq) {
      const stride = IN4 * 4;
      let o = 0;
      for (let j = 0; j < HIDDEN; j++, o += INPUT) packed.set(p.subarray(o, o + INPUT), j * stride);
      packed.set(p.subarray(o, (o += HIDDEN)), ROW_B1 * stride);
      for (let j = 0; j < HIDDEN; j++, o += HIDDEN) packed.set(p.subarray(o, o + HIDDEN), (HIDDEN + j) * stride);
      packed.set(p.subarray(o, (o += HIDDEN)), (ROW_B1 + 1) * stride);
      packed.set(p.subarray(o, (o += HIDDEN)), (ROW_B1 + 2) * stride);
      bias = p[o];
      packed.set(freq.subarray(0, FEATURES * 2), (ROW_B1 + 3) * stride);
      gl.bindTexture(gl.TEXTURE_2D, weightTex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, IN4, ROWS, 0, gl.RGBA, gl.FLOAT, packed);
    },

    evaluate(aspect) {
      const t = performance.now();
      runNetwork(aspect);
      if (!tuning) return;
      // Reading a pixel back waits for the GPU, which makes the timing honest.
      // On slow hardware, step down until a pass leaves room for everything else.
      gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.FLOAT, probe);
      const ms = performance.now() - t;
      if (ms > 12 && longest > 180) {
        longest = Math.max(180, Math.round(longest * Math.max(0.5, Math.sqrt(10 / ms))));
        sizeField();
        runNetwork(aspect);
      } else if (++passes > 3) tuning = false;
    },

    paint(aspect, pointer) {
      gl.useProgram(bands);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.bindTexture(gl.TEXTURE_2D, fieldTex);
      gl.uniform1f(at(bands, "aspect"), aspect);
      gl.uniform3f(at(bands, "pointer"), pointer.x, 1 - pointer.y, pointer.pull);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
  };
}
