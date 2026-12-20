/**
 * Liquid Glass engine — a tiny WebGL2 layer composited over the CSS glass
 * materials (see src/index.css). Each panel gets a transparent canvas that
 * renders physically-inspired light: drifting caustic filaments ("liquid"
 * light bending through the material), a gaussian sheen that follows the
 * cursor, a specular lobe that migrates as the panel tilts, and a chromatic
 * dispersion fringe at the edges (Fresnel-style). The frost/blur itself
 * stays in CSS backdrop-filter; this layer only adds light on top.
 *
 * Context budget: browsers cap live WebGL contexts at ~16 and the 3D
 * showcase already uses one. Layers are initialized lazily when a panel
 * scrolls into view and explicitly released (WEBGL_lose_context) when it
 * scrolls away, so only a handful are ever alive. Without WebGL2 the canvas
 * simply stays blank — the CSS glass carries the material on its own.
 */

const VERT_SRC = `#version 300 es
in vec2 aPos;
void main() {
  gl_Position = vec4(aPos, 0.0, 1.0);
}`;

const FRAG_SRC = `#version 300 es
precision highp float;

uniform vec2 uRes;
uniform float uTime;
uniform vec3 uPointer;   // xy = cursor in uv space, z = energy 0..1
uniform vec2 uTilt;      // panel tilt, -1..1 per axis
uniform float uSeed;
out vec4 outColor;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 3; i++) {
    v += a * noise(p);
    p = p * 2.03 + vec2(17.7, 9.2);
    a *= 0.5;
  }
  return v;
}

void main() {
  vec2 uv = gl_FragCoord.xy / uRes;

  // Liquid caustics — thin bright filaments drifting through the material.
  vec2 cp = uv * vec2(uRes.x / uRes.y, 1.0) * 2.6 + uSeed;
  float n1 = fbm(cp + vec2(uTime * 0.22, -uTime * 0.16));
  float caustic = smoothstep(0.68, 1.0, n1);
  caustic *= caustic;
  float n2 = fbm(cp * 1.7 - vec2(uTime * 0.14, uTime * 0.20) + 11.0);
  float sparkle = smoothstep(0.76, 1.0, n2);
  sparkle *= sparkle;

  // Cursor sheen — gaussian light that follows the pointer.
  vec2 d = uv - uPointer.xy;
  float sheen = exp(-dot(d, d) * 22.0) * uPointer.z;

  // Tilt lobe — specular highlight migrates as the panel tilts.
  vec2 tp = vec2(0.5 + uTilt.x * 0.30, 0.5 - uTilt.y * 0.30);
  vec2 dt = uv - tp;
  float lobe = exp(-dot(dt, dt) * 14.0) * 0.14;

  // Edge Fresnel fringe with chromatic dispersion (warm top-left, cool bottom-right).
  vec2 bmin = min(uv, 1.0 - uv);
  float edge = smoothstep(0.08, 0.0, min(bmin.x, bmin.y));
  float warm = smoothstep(1.2, 0.4, uv.x + uv.y);
  vec3 fringe = mix(vec3(0.45, 0.65, 1.0), vec3(1.0, 0.62, 0.42), warm);
  float fringeAmt = edge * (0.22 + 0.40 * uPointer.z);

  float light = caustic * 0.14 + sparkle * 0.05 + sheen * 0.45 + lobe * 0.12;
  vec3 col = vec3(light) + fringe * fringeAmt * 0.5;
  float alpha = clamp(light + fringeAmt * 0.25, 0.0, 0.8);
  outColor = vec4(col, alpha);
}`;

export interface GlassLayer {
  canvas: HTMLCanvasElement;
  gl: WebGL2RenderingContext | null;
  program: WebGLProgram | null;
  vao: WebGLVertexArrayObject | null;
  uRes: WebGLUniformLocation | null;
  uTime: WebGLUniformLocation | null;
  uPointer: WebGLUniformLocation | null;
  uTilt: WebGLUniformLocation | null;
  uSeed: WebGLUniformLocation | null;
  seed: number;
  pointer: {
    x: number;
    y: number;
    energy: number;
    targetX: number;
    targetY: number;
    targetEnergy: number;
  };
  tilt: { x: number; y: number };
  reduced: boolean;
  visible: boolean;
  lastRender: number;
  disposed: boolean;
}

const FRAME_INTERVAL_MS = 33; // ~30 fps is plenty for drifting light
const MAX_DPR = 1.5;

const live = new Set<GlassLayer>();
let rafId = 0;

function compile(gl: WebGL2RenderingContext, type: number, src: string): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, src);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    console.warn('[glass] shader compile failed:', gl.getShaderInfoLog(shader));
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

function buildProgram(gl: WebGL2RenderingContext): WebGLProgram | null {
  const vs = compile(gl, gl.VERTEX_SHADER, VERT_SRC);
  const fs = compile(gl, gl.FRAGMENT_SHADER, FRAG_SRC);
  if (!vs || !fs) return null;
  const program = gl.createProgram();
  if (!program) return null;
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.warn('[glass] program link failed:', gl.getProgramInfoLog(program));
    return null;
  }
  return program;
}

/** Allocate a layer bound to a canvas. Nothing GPU-side happens until initLayer. */
export function createLayer(canvas: HTMLCanvasElement): GlassLayer {
  return {
    canvas,
    gl: null,
    program: null,
    vao: null,
    uRes: null,
    uTime: null,
    uPointer: null,
    uTilt: null,
    uSeed: null,
    seed: Math.random() * 100,
    pointer: { x: 0.5, y: 0.5, energy: 0, targetX: 0.5, targetY: 0.5, targetEnergy: 0 },
    tilt: { x: 0, y: 0 },
    reduced: false,
    visible: false,
    lastRender: 0,
    disposed: false,
  };
}

/** Lazily create the WebGL2 context and join the shared render loop. Idempotent. */
export function initLayer(layer: GlassLayer): void {
  if (layer.disposed || layer.gl) return;
  const gl = layer.canvas.getContext('webgl2', {
    alpha: true,
    premultipliedAlpha: true,
    antialias: false,
    powerPreference: 'low-power',
  });
  if (!gl) return; // No WebGL2: the CSS glass carries the material on its own.

  const program = buildProgram(gl);
  if (!program) return;

  const vao = gl.createVertexArray();
  if (!vao) return;
  const vbo = gl.createBuffer();
  if (!vbo) return;
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const aPos = gl.getAttribLocation(program, 'aPos');
  gl.enableVertexAttribArray(aPos);
  gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

  // Light additive over the CSS material: premultiplied source-over.
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  layer.gl = gl;
  layer.program = program;
  layer.vao = vao;
  layer.uRes = gl.getUniformLocation(program, 'uRes');
  layer.uTime = gl.getUniformLocation(program, 'uTime');
  layer.uPointer = gl.getUniformLocation(program, 'uPointer');
  layer.uTilt = gl.getUniformLocation(program, 'uTilt');
  layer.uSeed = gl.getUniformLocation(program, 'uSeed');

  live.add(layer);
  if (rafId === 0) rafId = requestAnimationFrame(loop);
}

/** Match the canvas backing store to the panel box (DPR capped at 1.5). */
export function resizeLayer(layer: GlassLayer, width: number, height: number): void {
  const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
  const w = Math.max(1, Math.round(width * dpr));
  const h = Math.max(1, Math.round(height * dpr));
  if (layer.canvas.width !== w || layer.canvas.height !== h) {
    layer.canvas.width = w;
    layer.canvas.height = h;
    layer.gl?.viewport(0, 0, w, h);
  }
}

/** Free the context slot (panel scrolled away) without destroying the layer. */
export function releaseLayer(layer: GlassLayer): void {
  if (!layer.gl) return;
  layer.gl.getExtension('WEBGL_lose_context')?.loseContext();
  layer.gl = null;
  layer.program = null;
  layer.vao = null;
  live.delete(layer);
}

/** Permanently retire a layer (panel unmounted). */
export function disposeLayer(layer: GlassLayer): void {
  layer.disposed = true;
  releaseLayer(layer);
}

/** Cursor position in uv space (0..1) plus energy 0..1 (1 = pointer inside). */
export function setPointer(layer: GlassLayer, x: number, y: number, energy: number): void {
  layer.pointer.targetX = x;
  layer.pointer.targetY = y;
  layer.pointer.targetEnergy = energy;
}

/** Panel tilt, -1..1 per axis; drives the migrating specular lobe. */
export function setTilt(layer: GlassLayer, x: number, y: number): void {
  layer.tilt.x = x;
  layer.tilt.y = y;
}

/** Freeze the caustic drift for prefers-reduced-motion (pointer sheen still live). */
export function setReduced(layer: GlassLayer, reduced: boolean): void {
  layer.reduced = reduced;
}

function renderLayer(layer: GlassLayer, now: number): void {
  const gl = layer.gl;
  if (!gl || !layer.program || !layer.vao || gl.isContextLost()) return;

  const p = layer.pointer;
  // Critically-damped-feel smoothing: sheen glides, energy fades out slower.
  p.x += (p.targetX - p.x) * 0.25;
  p.y += (p.targetY - p.y) * 0.25;
  p.energy += (p.targetEnergy - p.energy) * 0.18;

  const t = layer.reduced ? layer.seed * 7.3 : now * 0.001;
  gl.useProgram(layer.program);
  gl.bindVertexArray(layer.vao);
  gl.uniform2f(layer.uRes, layer.canvas.width, layer.canvas.height);
  gl.uniform1f(layer.uTime, t);
  gl.uniform3f(layer.uPointer, p.x, p.y, p.energy);
  gl.uniform2f(layer.uTilt, layer.tilt.x, layer.tilt.y);
  gl.uniform1f(layer.uSeed, layer.seed);
  gl.clearColor(0, 0, 0, 0);
  gl.clear(gl.COLOR_BUFFER_BIT);
  gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
}

function loop(now: number): void {
  if (live.size === 0) {
    rafId = 0;
    return;
  }
  for (const layer of live) {
    if (!layer.visible) continue;
    if (now - layer.lastRender < FRAME_INTERVAL_MS) continue;
    layer.lastRender = now;
    renderLayer(layer, now);
  }
  rafId = requestAnimationFrame(loop);
}
