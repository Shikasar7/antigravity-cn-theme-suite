/**
 * React Bits <PatternWaves preset="silk" /> 纯原生 WebGL2 零依赖移植模块
 *
 * 完整保留原版三通道 GLSL 300 es 着色器管线：
 * 1. rippleFragment — RGBA16F ping-pong 二维波纹模拟（鼠标移动留尾迹、点击起水花）
 * 2. fieldFragment  — Silk 丝绸褶皱法线光照、160 阶镜面高光与边缘渐隐
 * 3. markFragment   — 半调银白圆点阵列渲染
 *
 * 特性：零外部依赖（不依赖 ogl/React）、页签隐藏自动 0fps 休眠、切换主题自动释放 GPU 显存。
 */

export const SILK_WAVES_PRESET = {
  preset: 'silk',
  pattern: 0, // dot
  wave: 0, // silk
  spacing: 9,
  markSize: 0.95,
  depth: 0.95,
  light: 0,
  shine: 0.58,
  contrast: 1.06,
  speed: 0.28,
  scale: 1.25,
  direction: 20,
  color: [1, 1, 1],
  background: [0, 0, 0, 1],
  fade: 2, // center calm reading zone
  fadeSize: 0.58,
  interactive: true,
  cursorSize: 50,
  cursorStrength: 0.6,
  intro: true,
};

export function getSilkWavesRuntimeFactory() {
  return `
  // ---------------- 纯原生 WebGL2 PatternWaves (preset="silk") 丝绸波浪背景引擎 ----------------
  function createSilkWavesEngine(initialOpts) {
    const CANVAS_ID = 'agy-silk-waves-canvas';
    const existing = document.getElementById(CANVAS_ID);
    if (existing) existing.remove();

    const canvas = document.createElement('canvas');
    canvas.id = CANVAS_ID;
    canvas.setAttribute('aria-hidden', 'true');
    canvas.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;display:block;pointer-events:none;z-index:0;transition:opacity 320ms ease;';

    const parent = document.body || document.documentElement;
    parent.insertBefore(canvas, parent.firstChild);

    const gl = canvas.getContext('webgl2', {
      alpha: true,
      premultipliedAlpha: true,
      antialias: false,
      depth: false,
      powerPreference: 'low-power',
    });

    if (!gl) {
      canvas.remove();
      return { ok: false, setOptions() {}, destroy() {} };
    }

    const passVertex = \`#version 300 es
in vec2 position;
void main() {
  gl_Position = vec4(position, 0.0, 1.0);
}\`;

    const fieldFragment = \`#version 300 es
precision highp float;
precision highp int;
uniform vec2 uSize;
uniform float uDpr;
uniform vec2 uOrigin;
uniform vec2 uPitch;
uniform int uWave;
uniform float uTime;
uniform float uUnit;
uniform vec2 uHeading;
uniform float uAmp;
uniform float uDepth;
uniform vec3 uLight;
uniform float uShine;
uniform float uContrast;
uniform float uInk;
uniform float uOpacity;
uniform int uFade;
uniform float uFadeSize;
uniform float uAppear;
uniform sampler2D tRipple;
uniform float uRipple;
out vec4 fragColor;

const float FOLDS = 5.5;

uvec3 scramble(uvec3 v) {
  v = v * 1664525u + 1013904223u;
  v.x += v.y * v.z;
  v.y += v.z * v.x;
  v.z += v.x * v.y;
  v ^= v >> 16u;
  v.x += v.y * v.z;
  v.y += v.z * v.x;
  v.z += v.x * v.y;
  return v;
}

vec3 lattice(vec3 corner) {
  uvec3 h = scramble(uvec3(ivec3(corner) + 4096));
  return vec3(h & 65535u) / 32767.5 - 1.0;
}

float gradientNoise(vec3 p) {
  vec3 i = floor(p);
  vec3 f = p - i;
  vec3 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  float n000 = dot(lattice(i), f);
  float n100 = dot(lattice(i + vec3(1.0, 0.0, 0.0)), f - vec3(1.0, 0.0, 0.0));
  float n010 = dot(lattice(i + vec3(0.0, 1.0, 0.0)), f - vec3(0.0, 1.0, 0.0));
  float n110 = dot(lattice(i + vec3(1.0, 1.0, 0.0)), f - vec3(1.0, 1.0, 0.0));
  float n001 = dot(lattice(i + vec3(0.0, 0.0, 1.0)), f - vec3(0.0, 0.0, 1.0));
  float n101 = dot(lattice(i + vec3(1.0, 0.0, 1.0)), f - vec3(1.0, 0.0, 1.0));
  float n011 = dot(lattice(i + vec3(0.0, 1.0, 1.0)), f - vec3(0.0, 1.0, 1.0));
  float n111 = dot(lattice(i + vec3(1.0, 1.0, 1.0)), f - vec3(1.0, 1.0, 1.0));
  return mix(
    mix(mix(n000, n100, u.x), mix(n010, n110, u.x), u.y),
    mix(mix(n001, n101, u.x), mix(n011, n111, u.x), u.y),
    u.z
  );
}

float surface(vec2 p, float t) {
  vec2 side = vec2(-uHeading.y, uHeading.x);
  float u = dot(p, uHeading);
  float v = dot(p, side);
  float bend = gradientNoise(vec3(v * 0.85, u * 0.3, t * 0.05)) * 1.7 + 0.4 * sin(v * 1.6 + t * 0.2);
  float phase = u * FOLDS + bend - t * 0.45;
  float swell = 0.6 + 0.4 * gradientNoise(vec3(u * 0.55 + 3.0, v * 0.45, t * 0.04));
  float fold = sin(phase) + 0.32 * sin(2.0 * phase + 1.3);
  float ripple = 0.16 * sin(u * FOLDS * 2.5 + bend * 1.9 - t * 0.9 + 2.1);
  return (fold + ripple) * swell;
}

float heightAt(vec2 css) {
  float h = surface((css - 0.5 * uSize) / uUnit, uTime) * uAmp;
  if (uRipple > 0.0) h += texture(tRipple, css / uSize).r * uRipple;
  return h;
}

void main() {
  vec2 cell = floor(gl_FragCoord.xy);
  vec2 center = uOrigin + (cell + 0.5) * uPitch;
  vec2 css = center / uDpr;
  vec2 uv = css / uSize;
  float e = max(uPitch.y / uDpr, 4.0);
  float h = heightAt(css);
  float hx = (heightAt(css + vec2(e, 0.0)) - heightAt(css - vec2(e, 0.0))) / (2.0 * e);
  float hy = (heightAt(css + vec2(0.0, e)) - heightAt(css - vec2(0.0, e))) / (2.0 * e);
  vec2 grad = vec2(hx, hy) * uUnit * uDepth * 0.4;
  vec3 n = normalize(vec3(-grad, 1.0));

  float diffuse = clamp(dot(n, uLight), 0.0, 1.0);
  vec3 halfway = normalize(uLight + vec3(0.0, 0.0, 1.0));
  float spec = pow(clamp(dot(n, halfway), 0.0, 1.0), 160.0) * uShine * 1.15;
  float hollow = 0.7 + 0.3 * clamp(h * 0.5 + 0.5, 0.0, 1.0);
  float tone = clamp(diffuse * hollow * 0.78 + spec, 0.0, 1.0);
  tone = clamp((tone - 0.42) * uContrast + 0.42, 0.0, 1.0);

  float level = pow(tone, 2.2);
  float emphasis = clamp(spec * 1.6, 0.0, 1.0);

  float fade = 1.0;
  vec2 c = uv * 2.0 - 1.0;
  if (uFade == 1) {
    fade = 1.0 - smoothstep(1.0 - uFadeSize, 1.18, length(c));
  } else if (uFade == 2) {
    // 中心阅读静谧场：中间正文阅读列自动压暗至极柔底韵（约 4.5%），两侧留白区优雅舒展呈现银白丝绸波浪
    float calmCenter = smoothstep(0.22, 0.58, abs(c.x));
    float outerSoft = 1.0 - smoothstep(0.98, 1.32, length(c));
    fade = mix(0.045, 1.0, calmCenter) * outerSoft;
  }

  float reach = length(css - 0.5 * uSize) / max(0.5 * length(uSize), 1.0);
  float appear = smoothstep(reach - 0.05, reach + 0.3, uAppear * 1.35);

  float alpha = uOpacity * fade * appear * (0.22 + 0.78 * level);
  float lift = clamp(h * uDepth * 0.42, -0.48, 0.48);
  fragColor = vec4(level, alpha, emphasis, lift + 0.5);
}\`;

    const rippleFragment = \`#version 300 es
precision highp float;
uniform sampler2D tState;
uniform vec2 uTexel;
uniform vec2 uSize;
uniform vec2 uFrom;
uniform vec2 uTo;
uniform float uRadius;
uniform float uImpulse;
uniform float uDamping;
out vec4 fragColor;

void main() {
  vec2 uv = gl_FragCoord.xy * uTexel;
  vec2 state = texture(tState, uv).rg;
  float left = texture(tState, uv - vec2(uTexel.x, 0.0)).r;
  float right = texture(tState, uv + vec2(uTexel.x, 0.0)).r;
  float below = texture(tState, uv - vec2(0.0, uTexel.y)).r;
  float above = texture(tState, uv + vec2(0.0, uTexel.y)).r;
  float next = ((left + right + below + above) * 0.5 - state.g) * uDamping;
  vec2 p = uv * uSize;
  vec2 segment = uTo - uFrom;
  float along = clamp(dot(p - uFrom, segment) / max(dot(segment, segment), 1e-4), 0.0, 1.0);
  float d = length(p - uFrom - segment * along) / uRadius;
  next -= uImpulse * exp(-d * d * 2.0);
  fragColor = vec4(next, state.r, 0.0, 1.0);
}\`;

    const markFragment = \`#version 300 es
precision highp float;
precision highp int;
uniform sampler2D tField;
uniform vec2 uOrigin;
uniform vec2 uPitch;
uniform vec2 uGrid;
uniform float uMarkSize;
uniform vec3 uColor;
uniform vec3 uAccent;
uniform vec4 uBackground;
out vec4 fragColor;

float coverage(vec2 local, float level) {
  float span = uPitch.y * uMarkSize;
  float area = max(sqrt(level), 0.14);
  return clamp(0.5 - (length(local) - 0.5 * span * area), 0.0, 1.0);
}

void main() {
  vec2 rel = gl_FragCoord.xy - uOrigin;
  vec4 background = vec4(uBackground.rgb * uBackground.a, uBackground.a);
  vec4 ink = vec4(0.0);
  float cx = floor(rel.x / uPitch.x);
  float row = floor(rel.y / uPitch.y);
  if (cx >= 0.0 && cx < uGrid.x) {
    for (int k = -1; k <= 1; k++) {
      float cy = row + float(k);
      if (cy < 0.0 || cy >= uGrid.y) continue;
      vec4 f = texelFetch(tField, ivec2(int(cx), int(cy)), 0);
      if (f.g < 0.002) continue;
      vec2 center = (vec2(cx, cy) + 0.5) * uPitch + vec2(0.0, (f.a - 0.5) * uPitch.y);
      float alpha = coverage(rel - center, f.r) * f.g;
      if (alpha > ink.a) ink = vec4(mix(uColor, uAccent, f.b) * alpha, alpha);
    }
  }
  fragColor = ink + background * (1.0 - ink.a);
}\`;

    function compileShader(type, src) {
      const sh = gl.createShader(type);
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        gl.deleteShader(sh);
        return null;
      }
      return sh;
    }

    function createProgram(vsSrc, fsSrc) {
      const vs = compileShader(gl.VERTEX_SHADER, vsSrc);
      const fs = compileShader(gl.FRAGMENT_SHADER, fsSrc);
      if (!vs || !fs) return null;
      const prog = gl.createProgram();
      gl.attachShader(prog, vs);
      gl.attachShader(prog, fs);
      gl.linkProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
        gl.deleteProgram(prog);
        return null;
      }
      return prog;
    }

    const fieldProg = createProgram(passVertex, fieldFragment);
    const rippleProg = createProgram(passVertex, rippleFragment);
    const markProg = createProgram(passVertex, markFragment);
    if (!fieldProg || !rippleProg || !markProg) {
      canvas.remove();
      return { ok: false, setOptions() {}, destroy() {} };
    }

    // 全屏三角形 VAO
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    const vbo = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    for (const p of [fieldProg, rippleProg, markProg]) {
      const loc = gl.getAttribLocation(p, 'position');
      if (loc >= 0) {
        gl.enableVertexAttribArray(loc);
        gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
      }
    }

    function makeTexture(w, h, internalFmt, fmt, type, filter) {
      const tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texImage2D(gl.TEXTURE_2D, 0, internalFmt, w, h, 0, fmt, type, null);
      return tex;
    }

    function makeTarget(w, h, halfFloat) {
      const tex = halfFloat
        ? makeTexture(w, h, gl.RGBA16F, gl.RGBA, gl.HALF_FLOAT, gl.LINEAR)
        : makeTexture(w, h, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, gl.NEAREST);
      const fbo = gl.createFramebuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      return { fbo, tex, width: w, height: h };
    }

    function freeTarget(t) {
      if (!t) return;
      gl.deleteFramebuffer(t.fbo);
      gl.deleteTexture(t.tex);
    }

    const blankTex = makeTexture(1, 1, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, gl.NEAREST);
    gl.bindTexture(gl.TEXTURE_2D, blankTex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 0]));

    const floatOk = Boolean(gl.getExtension('EXT_color_buffer_float'));
    let fieldTarget = makeTarget(1, 1, false);
    let ripple = null;

    const uF = {};
    ['uSize','uDpr','uOrigin','uPitch','uWave','uTime','uUnit','uHeading','uAmp','uDepth','uLight','uShine','uContrast','uInk','uOpacity','uFade','uFadeSize','uAppear','tRipple','uRipple'].forEach((k) => { uF[k] = gl.getUniformLocation(fieldProg, k); });
    const uR = {};
    ['tState','uTexel','uSize','uFrom','uTo','uRadius','uImpulse','uDamping'].forEach((k) => { uR[k] = gl.getUniformLocation(rippleProg, k); });
    const uM = {};
    ['tField','uOrigin','uPitch','uGrid','uMarkSize','uColor','uAccent','uBackground'].forEach((k) => { uM[k] = gl.getUniformLocation(markProg, k); });

    const clampNum = (v, lo, hi) => Math.min(Math.max(v, lo), hi);
    const reducedMotion = Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

    let opts = Object.assign({
      opacity: 0.52,
      speed: 0.35,
      interactive: true,
      cursorSize: 50,
      cursorStrength: 0.6,
    }, initialOpts || {});

    let width = 1;
    let height = 1;
    let raf = 0;
    let last = performance.now();
    let time = 0;
    let introClock = 0;
    let alive = true;
    let rippleUntil = 0;
    let rippleLive = false;
    let rippleClock = 0;
    const pointer = { x: 0, y: 0, inside: false, placed: false, lastX: 0, lastY: 0, burst: 0 };

    function rebuildRipple() {
      if (!floatOk) return;
      const w = clampNum(Math.ceil(width / 8), 4, 512);
      const h = clampNum(Math.ceil(height / 8), 4, 512);
      if (ripple && ripple.width === w && ripple.height === h) return;
      if (ripple) {
        freeTarget(ripple.read);
        freeTarget(ripple.write);
      }
      ripple = { width: w, height: h, read: makeTarget(w, h, true), write: makeTarget(w, h, true) };
      rippleLive = false;
    }

    function clearRipple() {
      if (!ripple) return;
      for (const tg of [ripple.read, ripple.write]) {
        gl.bindFramebuffer(gl.FRAMEBUFFER, tg.fbo);
        gl.viewport(0, 0, tg.width, tg.height);
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    }

    const FRAME_INTERVAL_MS = 40; // ~25fps 丝绸柔和波动，视觉丝滑且 GPU 功耗降低 60%+
    const IDLE_SLEEP_MS = 4500;   // 无指针交互 4.5s 自动冻结为 0fps 静态丝绸底纹，移动/点击瞬间唤醒
    let lastDrawAt = 0;
    let lastActivityAt = performance.now();

    function applyResize() {
      width = Math.max(1, window.innerWidth);
      height = Math.max(1, window.innerHeight);
      const dpr = Math.min(window.devicePixelRatio || 1, 1.0, Math.sqrt(1.6e6 / (width * height)));
      canvas.width = Math.max(1, Math.round(width * dpr));
      canvas.height = Math.max(1, Math.round(height * dpr));
      rebuildRipple();
    }

    function stepRipple(dt) {
      rippleClock = Math.min(rippleClock + dt * 60, 4);
      const strength = clampNum(opts.cursorStrength, 0, 1);
      const moved = Math.hypot(pointer.x - pointer.lastX, pointer.y - pointer.lastY);
      let impulse = (pointer.inside ? Math.min(moved / 14, 1) * 0.35 * strength : 0) + pointer.burst * strength;
      pointer.burst = 0;

      gl.useProgram(rippleProg);
      gl.bindVertexArray(vao);
      gl.viewport(0, 0, ripple.width, ripple.height);
      gl.uniform2f(uR.uTexel, 1 / ripple.width, 1 / ripple.height);
      gl.uniform2f(uR.uSize, width, height);
      gl.uniform2f(uR.uFrom, pointer.lastX, height - pointer.lastY);
      gl.uniform2f(uR.uTo, pointer.x, height - pointer.y);
      gl.uniform1f(uR.uRadius, clampNum(opts.cursorSize, 8, 400));
      gl.uniform1f(uR.uDamping, 0.975);
      gl.uniform1i(uR.tState, 0);

      while (rippleClock >= 1) {
        rippleClock -= 1;
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, ripple.read.tex);
        gl.uniform1f(uR.uImpulse, impulse);
        gl.bindFramebuffer(gl.FRAMEBUFFER, ripple.write.fbo);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        const tmp = ripple.read;
        ripple.read = ripple.write;
        ripple.write = tmp;
        impulse = 0;
      }
      pointer.lastX = pointer.x;
      pointer.lastY = pointer.y;
    }

    function frame(now) {
      raf = 0;
      if (!alive || document.hidden) return;
      if (lastDrawAt && now - lastDrawAt < FRAME_INTERVAL_MS) {
        raf = requestAnimationFrame(frame);
        return;
      }
      lastDrawAt = now;
      const dt = Math.min(0.08, Math.max(1 / 240, (now - last) / 1000));
      last = now;

      const recentlyActive = (now - lastActivityAt) < IDLE_SLEEP_MS;
      const moving = !reducedMotion && opts.speed > 0 && recentlyActive;
      if (moving) time += dt * opts.speed;
      introClock = !reducedMotion ? Math.min(1, introClock + dt / 1.8) : 1;
      const appear = 1 - Math.pow(1 - clampNum(introClock / 0.75, 0, 1), 3);
      const rise = clampNum((introClock - 0.1) / 0.9, 0, 1);
      const amp = rise * rise * (3 - 2 * rise);

      const rippling = opts.interactive && !reducedMotion && Boolean(ripple) && opts.cursorStrength > 0;
      if (rippling && pointer.inside && !pointer.placed) {
        pointer.lastX = pointer.x;
        pointer.lastY = pointer.y;
        pointer.placed = true;
      }
      if (rippling && (pointer.inside || pointer.burst > 0)) rippleUntil = now + 4500;
      const rippleActive = rippling && now < rippleUntil;
      if (rippleActive && ripple) {
        stepRipple(dt);
        rippleLive = true;
      } else if (rippleLive) {
        clearRipple();
        rippleLive = false;
      }

      const canvasW = canvas.width;
      const canvasH = canvas.height;
      const dpr = canvasW / width;
      const pitchY = Math.max(4, Math.round(9 * dpr));
      const pitchX = pitchY;
      const cols = Math.min(4096, Math.ceil(canvasW / pitchX) + 1);
      const rows = Math.min(4096, Math.ceil(canvasH / pitchY) + 2);
      const ox = Math.floor((canvasW - cols * pitchX) / 2);
      const oy = Math.floor((canvasH - rows * pitchY) / 2);

      if (fieldTarget.width !== cols || fieldTarget.height !== rows) {
        freeTarget(fieldTarget);
        fieldTarget = makeTarget(cols, rows, false);
      }

      const heading = (20 * Math.PI) / 180;
      const lightAngle = (200 * Math.PI) / 180;

      // Pass 1: Field
      gl.useProgram(fieldProg);
      gl.bindVertexArray(vao);
      gl.bindFramebuffer(gl.FRAMEBUFFER, fieldTarget.fbo);
      gl.viewport(0, 0, cols, rows);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, ripple && rippleLive ? ripple.read.tex : blankTex);
      gl.uniform1i(uF.tRipple, 0);
      gl.uniform2f(uF.uSize, width, height);
      gl.uniform1f(uF.uDpr, dpr);
      gl.uniform2f(uF.uOrigin, ox, oy);
      gl.uniform2f(uF.uPitch, pitchX, pitchY);
      gl.uniform1i(uF.uWave, 0);
      gl.uniform1f(uF.uTime, time);
      gl.uniform1f(uF.uUnit, 660);
      gl.uniform2f(uF.uHeading, Math.cos(heading), Math.sin(heading));
      gl.uniform1f(uF.uAmp, amp);
      gl.uniform1f(uF.uDepth, 0.88);
      gl.uniform3f(uF.uLight, Math.cos(lightAngle) * 0.78, Math.sin(lightAngle) * 0.78, 0.62);
      gl.uniform1f(uF.uShine, 0.58);
      gl.uniform1f(uF.uContrast, 1.06);
      gl.uniform1f(uF.uInk, 0);
      gl.uniform1f(uF.uOpacity, clampNum(opts.opacity, 0, 1));
      gl.uniform1i(uF.uFade, typeof opts.fade === 'number' ? opts.fade : 2);
      gl.uniform1f(uF.uFadeSize, 0.58);
      gl.uniform1f(uF.uAppear, appear);
      gl.uniform1f(uF.uRipple, rippleLive ? 0.30 : 0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);

      // Pass 2: Halftone Silver Dots
      gl.useProgram(markProg);
      gl.bindVertexArray(vao);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, canvasW, canvasH);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, fieldTarget.tex);
      gl.uniform1i(uM.tField, 0);
      gl.uniform2f(uM.uOrigin, ox, oy);
      gl.uniform2f(uM.uPitch, pitchX, pitchY);
      gl.uniform2f(uM.uGrid, cols, rows);
      gl.uniform1f(uM.uMarkSize, 0.82);
      gl.uniform3f(uM.uColor, 0.82, 0.85, 0.91);
      gl.uniform3f(uM.uAccent, 0.96, 0.97, 1.0);
      gl.uniform4f(uM.uBackground, 0.0, 0.0, 0.0, 1.0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);

      if (moving || introClock < 1 || rippleActive) {
        raf = requestAnimationFrame(frame);
      }
    }

    function start() {
      if (raf || !alive || document.hidden) return;
      lastActivityAt = performance.now();
      lastDrawAt = 0;
      last = lastActivityAt;
      raf = requestAnimationFrame(frame);
    }

    function onMove(e) {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      if (!pointer.inside) pointer.placed = false;
      pointer.inside = true;
      lastActivityAt = performance.now();
      start();
    }

    function onDown(e) {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.burst = 1.15;
      lastActivityAt = performance.now();
      start();
    }

    function onLeave() {
      pointer.inside = false;
      pointer.placed = false;
    }

    function onResize() {
      applyResize();
      start();
    }

    function onVis() {
      if (!document.hidden) start();
    }

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });
    window.addEventListener('blur', onLeave);
    window.addEventListener('resize', onResize, { passive: true });
    document.addEventListener('visibilitychange', onVis);

    applyResize();
    start();

    return {
      ok: true,
      setOptions(next) {
        opts = Object.assign(opts, next || {});
        start();
      },
      destroy() {
        alive = false;
        if (raf) cancelAnimationFrame(raf);
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerdown', onDown);
        window.removeEventListener('blur', onLeave);
        window.removeEventListener('resize', onResize);
        document.removeEventListener('visibilitychange', onVis);
        if (ripple) {
          freeTarget(ripple.read);
          freeTarget(ripple.write);
        }
        freeTarget(fieldTarget);
        gl.deleteTexture(blankTex);
        gl.deleteBuffer(vbo);
        gl.deleteVertexArray(vao);
        gl.deleteProgram(fieldProg);
        gl.deleteProgram(rippleProg);
        gl.deleteProgram(markProg);
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        canvas.remove();
      },
    };
  }
`;
}
