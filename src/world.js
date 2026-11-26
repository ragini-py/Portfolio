import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { PATH, GATES } from './scenes.js';

const col = (h) => new THREE.Color(h);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
const lerp = (a, b, t) => a + (b - a) * t;

// ── Palettes ────────────────────────────────────────────────
// Background/fog colour shifts with scroll progress so each environment
// has its own atmosphere. Dark = night, light = day.
const mk = (arr) => arr.map(([p, c]) => ({ p, c: col(c) }));
const PAL = {
  // Night: near-black indigo, light is gold and glowing.
  dark: {
    stops: mk([
      [0, '#040306'], [0.12, '#06060f'], [0.3, '#0a0a1c'], [0.48, '#12091a'],
      [0.66, '#1b0e12'], [0.78, '#04141b'], [0.92, '#0b0a06'], [1, '#1a1305'],
    ]),
    gold: col('#d9b45a'), goldHi: col('#ffe3a0'), metal: col('#211f2c'),
    deep: col('#02090c'), shallow: col('#0f4650'), moon: col('#fff0c8'),
    ink: col('#f3ecd9'), text: col('#ffe3a0'),
    fog: 0.03, ambient: 0.7, dir: 1.1, point: 90, bloom: 0.38,
  },
  // Day: bright pastel sky per scene, forms drawn in deep ink and dark gold.
  light: {
    stops: mk([
      [0, '#f6efe0'], [0.12, '#f3e9d2'], [0.3, '#d9e2f5'], [0.48, '#f6d6cc'],
      [0.66, '#f6dcbc'], [0.78, '#b9e4df'], [0.92, '#f8e7b0'], [1, '#ffdf86'],
    ]),
    gold: col('#6e4c02'), goldHi: col('#945e00'), metal: col('#1c1a2e'),
    deep: col('#0e525c'), shallow: col('#5cb8c4'), moon: col('#ff7800'),
    ink: col('#140f06'), text: col('#140f06'),
    fog: 0.0075, ambient: 0.95, dir: 1.5, point: 25, bloom: 0.08,
  },
};
const tA = new THREE.Color();
const tB = new THREE.Color();
function sampleStops(stops, p, out) {
  if (p <= stops[0].p) return out.copy(stops[0].c);
  for (let i = 1; i < stops.length; i++) {
    if (p <= stops[i].p) {
      const a = stops[i - 1], b = stops[i];
      return out.copy(a.c).lerp(b.c, (p - a.p) / (b.p - a.p));
    }
  }
  return out.copy(stops[stops.length - 1].c);
}

// ── Shaders ─────────────────────────────────────────────────
const POINT_FRAG = /* glsl */ `
  uniform vec3 uColor;
  varying float vA;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    if (d > 0.5) discard;
    gl_FragColor = vec4(uColor, smoothstep(0.5, 0.05, d) * vA);
  }
`;

const NAME_VERT = /* glsl */ `
  varying vec2 vUv; varying vec3 vW;
  void main() {
    vUv = uv;
    vec4 w = modelMatrix * vec4(position, 1.0);
    vW = w.xyz;
    gl_Position = projectionMatrix * viewMatrix * w;
  }
`;
// The name is engraved in the dark: faint at rest, filled in by moving light.
const NAME_FRAG = /* glsl */ `
  uniform sampler2D uTex;
  uniform vec3 uTrail[14];
  uniform float uTrailW[14];
  uniform float uRadius, uAmbient, uBaseA, uTime, uThemeT;
  uniform vec3 uLit, uBase;
  varying vec2 vUv; varying vec3 vW;

  void main() {
    vec4 tex = texture2D(uTex, vUv);
    if (tex.a < 0.005) discard;

    // Cinematic double blink / pulse on opening
    float blink = 1.0;
    if (uTime < 2.0) {
      float b1 = exp(-pow((uTime - 0.32) / 0.10, 2.0));
      float b2 = exp(-pow((uTime - 0.82) / 0.12, 2.0));
      float settle = smoothstep(0.85, 1.55, uTime);
      blink = clamp(0.08 + 0.92 * max(b1, b2) + settle * 0.92, 0.04, 1.0);
    }

    // Pointer hover trail illumination - ONLY from actual mouse interaction
    float lit = uAmbient;
    for (int i = 0; i < 14; i++) {
      float d = distance(vW.xy, uTrail[i].xy);
      lit = max(lit, uTrailW[i] * (1.0 - smoothstep(0.0, uRadius, d)));
    }
    lit = clamp(lit, 0.0, 1.0);

    // Clean ombre colors: pure transparent pastel in dark mode
    vec3 ombreDark = tex.rgb * 0.72;
    // Rich, high-contrast jewel-tone ombre for light mode (clearly legible on cream background)
    vec3 dayAmber = vec3(0.48, 0.28, 0.01);   // #7a4702 (deep rich bronze amber)
    vec3 dayBerry = vec3(0.55, 0.09, 0.44);   // #8c1770 (deep rich berry magenta)
    vec3 dayPlum  = vec3(0.26, 0.13, 0.38);   // #422161 (deep royal amethyst plum)
    float textUvX = clamp((vUv.x - 0.16) / 0.68, 0.0, 1.0);
    vec3 ombreLight = mix(dayAmber, dayBerry, smoothstep(0.0, 0.50, textUvX));
    ombreLight = mix(ombreLight, dayPlum, smoothstep(0.48, 1.0, textUvX));
    vec3 baseCol = mix(ombreDark, ombreLight, uThemeT);

    // Occasional horizontal shimmer passing across the letters when not hovering
    float sheen = 0.0;
    if (uTime > 2.0) {
      float cycle = mod(uTime - 2.0, 7.5);
      if (cycle < 1.5) {
        float progress = cycle / 1.5;
        float sweepPos = mix(-0.2, 1.2, progress);
        float coord = vUv.x + (vUv.y - 0.5) * 0.20;
        float dist = abs(coord - sweepPos);
        sheen = exp(-pow(dist / 0.05, 2.0)) * (1.0 - lit);
      }
    }

    // Hover glow: ONLY active on pointer hover (produces HDR bloom strictly when hovered)
    vec3 hoverGlow = (vec3(1.4, 1.3, 1.15) + uLit * 1.6) * (lit * 1.5);

    // Sheen glow: produces HDR bloom strictly along the sweeping beam
    vec3 sheenGlow = vec3(1.3, 1.2, 1.1) * (sheen * 1.4);

    // At rest (lit == 0 && sheen == 0):
    // finalCol is strictly baseCol (<= 0.72), which is completely below bloom threshold.
    // ZERO glow at rest! Crisp, flat, non-glowing typography.
    vec3 finalCol = (baseCol + hoverGlow + sheenGlow) * blink;

    // Base transparency: soft translucency at rest (0.80), solid on hover or shimmer pass
    float alpha = tex.a * clamp(mix(uBaseA, 1.0, max(lit, sheen * 0.85)), 0.0, 1.0) * blink;

    gl_FragColor = vec4(finalCol, alpha);
  }
`;

const GRID_VERT = /* glsl */ `
  varying vec3 vW;
  void main() {
    vec4 w = modelMatrix * vec4(position, 1.0);
    vW = w.xyz;
    gl_Position = projectionMatrix * viewMatrix * w;
  }
`;
// A sparse, hairline floor: one line every uCell units, always 1px wide,
// fading out with distance and toward the sides.
const GRID_FRAG = /* glsl */ `
  uniform vec3 uColor;
  uniform float uOpacity, uCell;
  varying vec3 vW;
  void main() {
    vec2 c = vW.xz / uCell;
    vec2 g = abs(fract(c - 0.5) - 0.5) / fwidth(c);
    float line = 1.0 - clamp(min(g.x, g.y), 0.0, 1.0);
    float d = distance(cameraPosition.xz, vW.xz);
    float fade = smoothstep(22.0, 48.0, d) * (1.0 - smoothstep(55.0, 100.0, d));
    float side = 1.0 - smoothstep(12.0, 40.0, abs(vW.x - cameraPosition.x));
    float zf = smoothstep(-160.0, -140.0, vW.z);
    gl_FragColor = vec4(uColor, line * fade * side * zf * uOpacity);
  }
`;

const DUST_VERT = /* glsl */ `
  attribute float aSeed;
  uniform float uTime, uPx;
  varying float vA;
  void main() {
    vec3 p = position;
    p.x += sin(uTime * 0.12 + aSeed * 60.0) * 0.6;
    p.y += sin(uTime * 0.1 + aSeed * 23.0) * 0.5;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    float dist = max(0.001, -mv.z);
    gl_PointSize = (0.8 + aSeed * 1.6) * uPx * 30.0 / dist;
    float tw = 0.55 + 0.45 * sin(uTime * (0.4 + aSeed) + aSeed * 90.0);
    vA = 0.5 * tw * smoothstep(75.0, 8.0, dist) * smoothstep(0.5, 3.0, dist);
    gl_Position = projectionMatrix * mv;
  }
`;

const DISC_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
`;
const DISC_FRAG = /* glsl */ `
  uniform float uTime, uHover, uFade;
  uniform vec3 uColA, uColB, uText;
  uniform sampler2D uTex;
  varying vec2 vUv;
  void main() {
    vec2 p = (vUv - 0.5) * 2.0;
    float r = length(p);
    float a = atan(p.y, p.x);
    float n = sin(9.0 * r - uTime * (0.6 + uHover * 2.2)) * 0.5 + 0.5;
    float s = sin(a * 5.0 + r * 6.0 - uTime * (0.5 + uHover)) * 0.5 + 0.5;
    vec3 c = mix(uColB, uColA, s * n);
    c *= 1.0 - uHover * 0.62;
    float alpha = (1.0 - smoothstep(0.94, 1.0, r)) * (0.35 + uHover * 0.45 + (1.0 - r) * 0.35);
    vec4 t = texture2D(uTex, vUv);
    float labelVisibility = max(0.75, uHover);
    c = mix(c, uText, t.a * labelVisibility);
    alpha = clamp(alpha + t.a * labelVisibility * 0.8, 0.0, 1.0);
    gl_FragColor = vec4(c, alpha * uFade);
  }
`;

const SEA_VERT = /* glsl */ `
  varying vec3 vPos; varying vec3 vN;
  uniform float uTime;
  void main() {
    vec4 wp = modelMatrix * vec4(position, 1.0);
    float x = wp.x, z = wp.z, t = uTime;
    float h = sin(x*0.35 + t*0.6)*0.18 + sin(z*0.28 - t*0.45)*0.16
            + sin((x+z)*0.7 + t*0.9)*0.05 + sin(x*1.9 + z*1.3 + t*1.4)*0.025;
    float dx = cos(x*0.35 + t*0.6)*0.35*0.18 + cos((x+z)*0.7 + t*0.9)*0.7*0.05 + cos(x*1.9 + z*1.3 + t*1.4)*1.9*0.025;
    float dz = cos(z*0.28 - t*0.45)*0.28*0.16 + cos((x+z)*0.7 + t*0.9)*0.7*0.05 + cos(x*1.9 + z*1.3 + t*1.4)*1.3*0.025;
    wp.y += h;
    vN = normalize(vec3(-dx, 1.0, -dz));
    vPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;
const SEA_FRAG = /* glsl */ `
  varying vec3 vPos; varying vec3 vN;
  uniform vec3 uDeep, uShallow, uGold, uFog, uMoon;
  uniform float uFogD;
  void main() {
    vec3 N = normalize(vN);
    vec3 V = normalize(cameraPosition - vPos);
    vec3 L = normalize(uMoon - vPos);
    vec3 H = normalize(L + V);
    float fres = pow(1.0 - max(dot(N, V), 0.0), 3.0);
    float spec = pow(max(dot(N, H), 0.0), 140.0) * 1.0 + pow(max(dot(N, H), 0.0), 18.0) * 0.05;
    vec3 c = mix(uDeep, uShallow, fres * 0.85);
    c = mix(c, uFog, fres * 0.25) + uGold * spec;
    float dist = length(cameraPosition - vPos);
    float f = 1.0 - exp(-pow(uFogD * dist, 2.0));
    c = mix(c, uFog, f);
    float edge = clamp((-vPos.z - 150.0) / 28.0, 0.0, 1.0);
    gl_FragColor = vec4(c, edge);
  }
`;

const GLOW_VERT = DISC_VERT;
const GLOW_FRAG = /* glsl */ `
  uniform vec3 uColor; uniform float uAlpha;
  varying vec2 vUv;
  void main() {
    float r = length(vUv - 0.5) * 2.0;
    float a = pow(1.0 - clamp(r, 0.0, 1.0), 2.2) * uAlpha;
    gl_FragColor = vec4(uColor, a);
  }
`;

// ── World ───────────────────────────────────────────────────
export function createWorld({ canvas, content, reduced = false, callbacks = {} }) {
  const coarse = matchMedia('(pointer: coarse)').matches;
  const lowPower = coarse || (navigator.hardwareConcurrency || 8) <= 4;
  const pr = Math.min(window.devicePixelRatio || 1, lowPower ? 1.5 : 2);

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
  renderer.setPixelRatio(pr);
  renderer.setSize(innerWidth, innerHeight, false);

  const scene = new THREE.Scene();
  const colors = {
    bg: PAL.dark.stops[0].c.clone(),
    gold: PAL.dark.gold.clone(), goldHi: PAL.dark.goldHi.clone(), metal: PAL.dark.metal.clone(),
    deep: PAL.dark.deep.clone(), shallow: PAL.dark.shallow.clone(), moon: PAL.dark.moon.clone(),
    ink: PAL.dark.ink.clone(), text: PAL.dark.text.clone(),
  };
  scene.background = colors.bg;
  scene.fog = new THREE.FogExp2(colors.bg.clone(), PAL.dark.fog);

  const camera = new THREE.PerspectiveCamera(55, innerWidth / innerHeight, 0.1, 500);

  // Post-processing: MSAA'd HDR target → bloom → output (tone/sRGB)
  const rt = new THREE.WebGLRenderTarget(innerWidth * pr, innerHeight * pr, {
    type: THREE.HalfFloatType,
    samples: lowPower ? 0 : 4,
  });
  const composer = new EffectComposer(renderer, rt);
  composer.setPixelRatio(pr);
  composer.setSize(innerWidth, innerHeight);
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), 0.38, 0.6, 0.85);
  bloom.threshold = 0.85;
  composer.addPass(bloom);
  composer.addPass(new OutputPass());

  // Lights
  const ambient = new THREE.AmbientLight(0xffffff, 0.7);
  const dirLight = new THREE.DirectionalLight(0xffe2a8, 1.1);
  dirLight.position.set(-6, 10, 6);
  const camLight = new THREE.PointLight(0xffd88a, 90, 34, 2);
  scene.add(ambient, dirLight, dirLight.target, camLight);

  // Shared material registries (re-coloured every frame from the palette)
  const goldMats = [];      // basic/line materials in gold
  const goldHiMats = [];    // brighter gold
  const blendMats = [];     // additive in night, normal in day
  const metalMats = [];     // obelisk stone
  const hitMeshes = [];     // raycasting targets
  const reg = (m, list, blend = false) => { m.userData.base = m.opacity; list.push(m); if (blend) blendMats.push(m); return m; };
  // Day mode needs stronger lines to read on a pale background.
  let boost = 1;
  const B = (x) => Math.min(1, x * boost);
  const goldBasic = (opacity = 1, blend = true) =>
    reg(new THREE.MeshBasicMaterial({ color: colors.gold, transparent: true, opacity, depthWrite: false, blending: THREE.AdditiveBlending }), goldMats, blend);
  const goldLine = (opacity = 1) =>
    reg(new THREE.LineBasicMaterial({ color: colors.gold, transparent: true, opacity, depthWrite: false, blending: THREE.AdditiveBlending }), goldMats, true);

  const state = { p: 0, target: 0, pulse: 0, themeT: 0, discovered: new Set() };
  let themeGoal = 0;
  let normalBlend = false;
  let paused = false;
  let interactive = true;

  // ── Pointer state ─────────────────────────────────────────
  const pointer = { x: 0, y: 0, real: false, moved: -99 };
  const par = { x: 0, y: 0 };
  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2();

  // ── Dust (ambient depth) ──────────────────────────────────
  const dustN = lowPower ? 1400 : 2600;
  const dustPos = new Float32Array(dustN * 3);
  const dustSeed = new Float32Array(dustN);
  for (let i = 0; i < dustN; i++) {
    dustPos[i * 3] = (Math.random() - 0.5) * 46;
    dustPos[i * 3 + 1] = Math.random() * 18 - 3;
    dustPos[i * 3 + 2] = 14 - Math.random() * 270;
    dustSeed[i] = Math.random();
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
  dustGeo.setAttribute('aSeed', new THREE.BufferAttribute(dustSeed, 1));
  const dustMat = new THREE.ShaderMaterial({
    vertexShader: DUST_VERT, fragmentShader: POINT_FRAG, transparent: true, depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: { uTime: { value: 0 }, uPx: { value: pr }, uColor: { value: colors.goldHi } },
  });
  blendMats.push(dustMat);
  const dust = new THREE.Points(dustGeo, dustMat);
  dust.frustumCulled = false;
  scene.add(dust);

  // ── Threshold: the name, engraved and revealed by light ───
  const NAME_Z = -10;
  const SIDE_Z = -6;
  const NAME_W = 26;
  const NAME_H = 13;
  const TRAIL_N = 14;
  const trail = Array.from({ length: TRAIL_N }, () => ({ x: 0, y: 0, t: -99 }));
  let nameGroup, nameMat;

  function buildName() {
    const W = 2400, H = 1200;
    const cv = document.createElement('canvas');
    cv.width = W; cv.height = H;
    const g = cv.getContext('2d');
    const parts = content.name.trim().split(/\s+/);
    const first = (parts[0] || 'RAGINI').toUpperCase();
    const last = (parts.slice(1).join(' ') || 'SARKAR').toUpperCase();

    const drawTracked = (text, x, y, tracking) => {
      let curX = x;
      for (let i = 0; i < text.length; i++) {
        const ch = text[i];
        g.fillText(ch, curX, y);
        curX += g.measureText(ch).width + tracking;
      }
    };

    let tex;

    const render = () => {
      g.clearRect(0, 0, W, H);
      g.textBaseline = 'alphabetic';
      g.textAlign = 'left';

      // Typography matching reference: modern uppercase geometric sans with wide tracking
      const fontSize = 420;
      g.font = `700 ${fontSize}px "Plus Jakarta Sans", system-ui, -apple-system, sans-serif`;

      // Measure character widths to compute justified tracking
      const naturalW1 = first.split('').reduce((acc, ch) => acc + g.measureText(ch).width, 0);
      const naturalW2 = last.split('').reduce((acc, ch) => acc + g.measureText(ch).width, 0);

      const baseTracking = Math.round(fontSize * 0.13); // ~49px
      const w2 = naturalW2 + Math.max(0, last.length - 1) * baseTracking;

      // Justify first line tracking so its left and right boundaries align with line 2
      let tracking1 = Math.max(0, last.length - 1) > 0 && Math.max(0, first.length - 1) > 0
        ? (w2 - naturalW1) / (first.length - 1)
        : baseTracking;
      if (tracking1 < baseTracking * 0.4 || tracking1 > baseTracking * 2.6) {
        tracking1 = baseTracking;
      }
      const tracking2 = baseTracking;

      const w1 = naturalW1 + Math.max(0, first.length - 1) * tracking1;
      const blockWidth = Math.max(w1, w2);

      // Centered block between left DB and right Prism
      const startX = Math.round((W - blockWidth) / 2);

      // Vertical positions for two stacked lines
      const y1 = 475;
      const y2 = 905;

      // Ombre horizontal gradient: #fff7ad (cream yellow) -> #ffa9f9 (pink) -> #e9cee7 (lilac)
      const ombre = g.createLinearGradient(startX, 0, startX + blockWidth, 0);
      ombre.addColorStop(0.0, '#fff7ad');
      ombre.addColorStop(0.48, '#ffa9f9');
      ombre.addColorStop(1.0, '#e9cee7');

      g.fillStyle = ombre;

      // Render stacked uppercase words left-aligned to startX
      drawTracked(first, startX, y1, tracking1);
      drawTracked(last, startX, y2, tracking2);

      // Subtle framing registration ticks matching the tech-aesthetic
      g.fillStyle = 'rgba(233, 206, 231, 0.22)';
      const padX = 70;
      const xL = startX - padX;
      const xR = startX + blockWidth + padX;
      const yT = y1 - fontSize * 0.72 - 30;
      const yB = y2 + 50;

      [[xL, yT], [xR, yT], [xL, yB], [xR, yB]].forEach(([x, y]) => {
        g.fillRect(x - 14, y - 1, 28, 2);
        g.fillRect(x - 1, y - 14, 2, 28);
      });

      if (tex) tex.needsUpdate = true;
    };

    render();
    if (typeof document !== 'undefined' && document.fonts) {
      document.fonts.ready.then(() => {
        render();
      });
    }

    tex = new THREE.CanvasTexture(cv);
    tex.anisotropy = renderer.capabilities.getMaxAnisotropy();

    nameMat = new THREE.ShaderMaterial({
      vertexShader: NAME_VERT, fragmentShader: NAME_FRAG, transparent: true, depthWrite: false,
      blending: THREE.NormalBlending,
      uniforms: {
        uTex: { value: tex }, uTime: { value: 0 }, uRadius: { value: 3.2 },
        uAmbient: { value: 0 }, uBaseA: { value: 0.82 },
        uThemeT: { value: 0 },
        uLit: { value: colors.goldHi }, uBase: { value: colors.ink },
        uTrail: { value: Array.from({ length: TRAIL_N }, () => new THREE.Vector3(999, 999, 0)) },
        uTrailW: { value: new Array(TRAIL_N).fill(0) },
      },
    });
    const plane = new THREE.Mesh(new THREE.PlaneGeometry(NAME_W, NAME_H), nameMat);
    plane.frustumCulled = false;
    nameGroup = new THREE.Group();
    nameGroup.position.set(0, 0.4, NAME_Z);
    nameGroup.add(plane);
    scene.add(nameGroup);
  }
  buildName();

  // ── The full-stack pair: a database (left) and the prism (right) ─
  // Prismatic chromatic palette for SQL database matching the iridescent prism (subtle & elegant)
  const dbLine = (hex, op = 0.55) =>
    reg(new THREE.LineBasicMaterial({ color: new THREE.Color(hex), transparent: true, opacity: op, depthWrite: false, blending: THREE.AdditiveBlending }), blendMats, true);
  const dbBasic = (hex, op = 0.95) =>
    reg(new THREE.MeshBasicMaterial({ color: new THREE.Color(hex), transparent: true, opacity: op, depthWrite: false, blending: THREE.AdditiveBlending }), blendMats, true);

  const dbTiers = [
    {
      line: dbLine('#c582f2', 0.52), led: dbBasic('#d88ef8', 0.95),
      colDark: new THREE.Color('#c582f2'), colLight: new THREE.Color('#7835b0'),
      ledDark: new THREE.Color('#d88ef8'), ledLight: new THREE.Color('#5c1c8a')
    }, // bottom: soft amethyst / violet-rose
    {
      line: dbLine('#50dfd0', 0.56), led: dbBasic('#6ef2e2', 0.95),
      colDark: new THREE.Color('#50dfd0'), colLight: new THREE.Color('#0a8898'),
      ledDark: new THREE.Color('#6ef2e2'), ledLight: new THREE.Color('#076470')
    }, // middle: luminous turquoise / cyan
    {
      line: dbLine('#f6b872', 0.58), led: dbBasic('#ffd088', 0.95),
      colDark: new THREE.Color('#f6b872'), colLight: new THREE.Color('#b86810'),
      ledDark: new THREE.Color('#ffd088'), ledLight: new THREE.Color('#964f02')
    }, // top: warm sun-gold amber
  ];
  const orbitMat = dbLine('#5ec8ec', 0.44);
  const orbitDotMat = dbBasic('#ffd482', 0.95);
  const orbitColDark = new THREE.Color('#5ec8ec');
  const orbitColLight = new THREE.Color('#096375');
  const orbitDotDark = new THREE.Color('#ffd482');
  const orbitDotLight = new THREE.Color('#965b05');

  const db = new THREE.Group();
  for (let k = 0; k < 3; k++) {
    const tier = dbTiers[k];
    const e = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.CylinderGeometry(1.0, 1.0, 0.62, 40, 1, false), 25), tier.line);
    e.position.y = (k - 1) * 0.98;
    db.add(e);
    const led = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), tier.led);
    led.position.set(0.62, (k - 1) * 0.98 - 0.02, 0.78);
    db.add(led);
  }
  const orbit = new THREE.Mesh(new THREE.TorusGeometry(1.7, 0.006, 6, 96), orbitMat);
  orbit.rotation.x = Math.PI / 2;
  const orbitDot = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), orbitDotMat);
  db.add(orbit, orbitDot);
  db.rotation.x = 0.2;

  // Click & hover raycast hit cylinder for Database
  const dbHit = new THREE.Mesh(
    new THREE.CylinderGeometry(1.6, 1.6, 3.4, 16),
    new THREE.MeshBasicMaterial({ visible: false, depthWrite: false })
  );
  dbHit.userData = { kind: 'database', title: 'Nova ↔ Zoho Sync Architecture' };
  db.add(dbHit);
  hitMeshes.push(dbHit);
  scene.add(db);

  // 3D Prism anchor & raycast hit container on the right
  const prismGroup = new THREE.Group();

  const prismHit = new THREE.Mesh(
    new THREE.BoxGeometry(3.6, 5.0, 3.0),
    new THREE.MeshBasicMaterial({ visible: false, depthWrite: false })
  );
  prismHit.userData = { kind: 'prism', title: 'Frontend Architecture & Roles' };
  prismGroup.add(prismHit);
  hitMeshes.push(prismHit);
  scene.add(prismGroup);

  const dbBase = new THREE.Vector3();
  const brBase = new THREE.Vector3();
  let sideScale = 1;
  let brYaw = -0.4;
  let dbHover = 0, brHover = 0;

  // ── Leo Constellation ─────────────────────────────────────
  const leoGroup = new THREE.Group();
  leoGroup.position.set(9.5, 9.8, -54);
  leoGroup.scale.setScalar(1.05);

  const LEO_STARS = [
    { name: 'Regulus', x: 0, y: 0, z: 0, r: 0.13, mag: 1.0 },
    { name: 'Al Jabbah', x: -0.65, y: 1.35, z: -0.15, r: 0.08, mag: 0.7 },
    { name: 'Algieba', x: -1.35, y: 2.7, z: -0.25, r: 0.11, mag: 0.9 },
    { name: 'Adhafera', x: -1.75, y: 4.15, z: -0.1, r: 0.085, mag: 0.75 },
    { name: 'Rasalas', x: -2.85, y: 4.95, z: 0.18, r: 0.095, mag: 0.8 },
    { name: 'Alterf', x: -3.95, y: 4.35, z: 0.08, r: 0.075, mag: 0.65 },
    { name: 'Zosma', x: 3.85, y: 2.85, z: 0.35, r: 0.095, mag: 0.85 },
    { name: 'Chertan', x: 3.65, y: 0.55, z: 0.18, r: 0.085, mag: 0.75 },
    { name: 'Denebola', x: 7.45, y: 1.25, z: 0.45, r: 0.12, mag: 0.95 },
  ];

  const LEO_LINES = [
    [0, 1], [1, 2], [2, 3], [3, 4], [4, 5],
    [2, 6], [6, 7], [7, 0],
    [6, 8], [7, 8],
  ];

  const starGeo = new THREE.SphereGeometry(1, 8, 8);
  const starMat = goldBasic(0.9);
  const leoLineMat = goldLine(0.32);

  const starMeshes = [];
  LEO_STARS.forEach((s) => {
    const m = new THREE.Mesh(starGeo, starMat);
    m.position.set(s.x, s.y, s.z);
    m.scale.setScalar(s.r);
    m.userData = { r0: s.r, mag: s.mag, seed: Math.random() * 10 };
    leoGroup.add(m);
    starMeshes.push(m);
  });

  const linePositions = [];
  LEO_LINES.forEach(([i, j]) => {
    const a = LEO_STARS[i], b = LEO_STARS[j];
    linePositions.push(a.x, a.y, a.z, b.x, b.y, b.z);
  });
  const leoLineGeo = new THREE.BufferGeometry();
  leoLineGeo.setAttribute('position', new THREE.Float32BufferAttribute(linePositions, 3));
  const leoLines = new THREE.LineSegments(leoLineGeo, leoLineMat);
  leoGroup.add(leoLines);
  scene.add(leoGroup);

  // ── Celestial Nebulae ─────────────────────────────────────
  const nebulaGroup = new THREE.Group();
  const NEBULA_CLOUDS = [
    { x: -16, y: 8, z: -46, color: '#f5c06a', scale: 16, opacity: 0.16 }, // Amber gold
    { x: 14, y: 11, z: -58, color: '#6845c4', scale: 20, opacity: 0.2 },   // Indigo violet
    { x: -8, y: -2, z: -36, color: '#4aaab8', scale: 13, opacity: 0.14 },  // Cosmic cyan
  ];

  const nebCanvas = document.createElement('canvas');
  nebCanvas.width = 256; nebCanvas.height = 256;
  const ng = nebCanvas.getContext('2d');
  const ngrad = ng.createRadialGradient(128, 128, 0, 128, 128, 128);
  ngrad.addColorStop(0, 'rgba(255,255,255,1)');
  ngrad.addColorStop(0.3, 'rgba(255,255,255,0.65)');
  ngrad.addColorStop(0.7, 'rgba(255,255,255,0.18)');
  ngrad.addColorStop(1, 'rgba(255,255,255,0)');
  ng.fillStyle = ngrad;
  ng.fillRect(0, 0, 256, 256);
  const nebTex = new THREE.CanvasTexture(nebCanvas);
  nebTex.colorSpace = THREE.SRGBColorSpace;

  const nebPlanes = [];
  NEBULA_CLOUDS.forEach((c) => {
    const mat = new THREE.MeshBasicMaterial({
      map: nebTex,
      color: new THREE.Color(c.color),
      transparent: true,
      opacity: c.opacity,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    blendMats.push(mat);
    const plane = new THREE.Mesh(new THREE.PlaneGeometry(c.scale, c.scale), mat);
    plane.position.set(c.x, c.y, c.z);
    nebulaGroup.add(plane);
    nebPlanes.push({ plane, mat, baseOp: c.opacity });
  });
  scene.add(nebulaGroup);

  // ── Asteroids ─────────────────────────────────────────────
  const asteroidGroup = new THREE.Group();
  const ASTEROID_DATA = [
    { pos: [-7.5, -1.9, -15], scale: 0.36, rotSpeed: [0.14, 0.18, 0.07] },
    { pos: [9.2, 4.0, -24], scale: 0.42, rotSpeed: [-0.08, 0.13, 0.1] },
    { pos: [-12.5, 6.2, -34], scale: 0.5, rotSpeed: [0.11, -0.09, 0.06] },
    { pos: [5.8, -2.6, -18], scale: 0.3, rotSpeed: [0.06, 0.22, -0.1] },
  ];

  const astMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#221e2e'),
    roughness: 0.8,
    metalness: 0.2,
    flatShading: true,
  });
  metalMats.push(astMat);

  const asteroids = [];
  ASTEROID_DATA.forEach((cfg) => {
    const geo = new THREE.DodecahedronGeometry(1, 1);
    const posAttr = geo.attributes.position;
    for (let k = 0; k < posAttr.count; k++) {
      const v = new THREE.Vector3().fromBufferAttribute(posAttr, k);
      v.multiplyScalar(0.85 + Math.sin(k * 7.7) * 0.22);
      posAttr.setXYZ(k, v.x, v.y, v.z);
    }
    geo.computeVertexNormals();

    const mesh = new THREE.Mesh(geo, astMat);
    mesh.position.set(...cfg.pos);
    mesh.scale.setScalar(cfg.scale);
    asteroidGroup.add(mesh);
    asteroids.push({ mesh, rotSpeed: cfg.rotSpeed });
  });
  scene.add(asteroidGroup);

  // ── Magical Celestial Flank Elements (First Scroll: Z = -16 to -50) ───
  const flankGroup = new THREE.Group();
  scene.add(flankGroup);

  // 1. Bioluminescent Lantern Spirits (Gentle drifting celestial wisps)
  const dreamWisps = [];
  const WISP_COORDS = [
    { x: -8.8, y: 2.2, z: -18, seed: 0.5, col: '#ffd875' },
    { x: 9.4, y: 3.5, z: -25, seed: 1.8, col: '#84e6f4' },
    { x: -11.2, y: 4.2, z: -32, seed: 3.1, col: '#e8b0ff' },
    { x: 8.2, y: -0.6, z: -38, seed: 4.4, col: '#ffc862' },
    { x: -9.5, y: -1.2, z: -44, seed: 2.3, col: '#7fe0e8' },
  ];

  WISP_COORDS.forEach((cfg) => {
    const wg = new THREE.Group();
    wg.position.set(cfg.x, cfg.y, cfg.z);

    // Glowing wisp spirit core
    const wispCoreMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(cfg.col),
      emissive: new THREE.Color(cfg.col),
      emissiveIntensity: 1.4,
      roughness: 0.1,
    });
    const wispCore = new THREE.Mesh(new THREE.SphereGeometry(0.14, 16, 16), wispCoreMat);

    // Delicate fairy orbit ring
    const ringMat = goldLine(0.65);
    const wispRing = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.008, 6, 64), ringMat);
    wispRing.rotation.x = Math.PI / 3;

    // Small firefly halo motes
    const moteCount = 6;
    const motePos = new Float32Array(moteCount * 3);
    for (let k = 0; k < moteCount; k++) {
      const a = (k / moteCount) * Math.PI * 2;
      const r = 0.5 + Math.random() * 0.35;
      motePos[k * 3] = Math.cos(a) * r;
      motePos[k * 3 + 1] = (Math.random() - 0.5) * 0.4;
      motePos[k * 3 + 2] = Math.sin(a) * r;
    }
    const motesGeo = new THREE.BufferGeometry();
    motesGeo.setAttribute('position', new THREE.BufferAttribute(motePos, 3));
    const motesMat = new THREE.PointsMaterial({
      size: 0.07,
      color: new THREE.Color(cfg.col),
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    blendMats.push(motesMat);
    const motes = new THREE.Points(motesGeo, motesMat);

    wg.add(wispCore, wispRing, motes);
    flankGroup.add(wg);
    dreamWisps.push({ g: wg, core: wispCore, ring: wispRing, motes, ...cfg });
  });

  // 3. Miniature Nautilus Star Spirals (Floating micro-galaxies)
  const starSpirals = [];
  [-1, 1].forEach((dir, sIdx) => {
    const spiralPts = [];
    const count = 55;
    for (let k = 0; k < count; k++) {
      const theta = (k / count) * Math.PI * 4.5;
      const rad = 0.18 * Math.exp(0.35 * theta);
      spiralPts.push(Math.cos(theta * dir) * rad, Math.sin(theta * dir) * rad, (Math.random() - 0.5) * 0.15);
    }
    const sGeo = new THREE.BufferGeometry();
    sGeo.setAttribute('position', new THREE.Float32BufferAttribute(spiralPts, 3));
    const sMat = new THREE.PointsMaterial({
      size: 0.08,
      color: colors.goldHi,
      transparent: true,
      opacity: 0.75,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    blendMats.push(sMat);
    const spiralMesh = new THREE.Points(sGeo, sMat);
    const sg = new THREE.Group();
    sg.position.set(dir * 12.8, sIdx === 0 ? 3.4 : -1.8, -28 - sIdx * 12);
    sg.rotation.x = Math.PI / 4;
    sg.add(spiralMesh);
    flankGroup.add(sg);
    starSpirals.push({ g: sg, mesh: spiralMesh, dir });
  });

  // ── Shooting Star System ──────────────────────────────────
  const meteorMat = new THREE.LineBasicMaterial({
    color: colors.goldHi,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
  });
  blendMats.push(meteorMat);

  const meteorGeo = new THREE.BufferGeometry();
  meteorGeo.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, 0, 0, 0], 3));
  const meteorLine = new THREE.Line(meteorGeo, meteorMat);
  scene.add(meteorLine);

  const meteor = {
    active: false,
    nextAt: 6.5,
    pos: new THREE.Vector3(),
    dir: new THREE.Vector3(-1.6, -0.9, 0.3).normalize(),
    t: 0,
    duration: 1.0,
    speed: 52,
    len: 6.0,
  };

  // ── Data Packet Arc Flight (between Database and Prism) ───
  const packetFlyMat = goldBasic(0.98);
  const packetMesh = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 10), packetFlyMat);
  packetMesh.visible = false;
  scene.add(packetMesh);

  let packetActive = false;
  let packetFrom = new THREE.Vector3();
  let packetTo = new THREE.Vector3();
  let packetMid = new THREE.Vector3();
  let packetProgress = 0;
  let packetCallback = null;

  function launchPacket(fromDbToPrism, onArrival) {
    if (packetActive) return;
    packetActive = true;
    packetProgress = 0;
    packetCallback = onArrival;
    if (fromDbToPrism) {
      packetFrom.copy(db.position);
      packetTo.copy(prismGroup.position);
    } else {
      packetFrom.copy(prismGroup.position);
      packetTo.copy(db.position);
    }
    // High parabolic arc across the top of the name
    packetMid.lerpVectors(packetFrom, packetTo, 0.5);
    packetMid.y += 2.2;
    packetMesh.position.copy(packetFrom);
    packetMesh.visible = true;
  }

  function fitName() {
    const fov = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    const aspect = camera.aspect;
    const wide = aspect >= 1.1;
    // name
    const d1 = PATH[0][2] - NAME_Z;
    const visW1 = 2 * d1 * fov * aspect;
    const s = clamp((visW1 * (wide ? 0.45 : 0.82)) / NAME_W, 0.25, 1.85);
    nameGroup.scale.setScalar(s);
    nameMat.uniforms.uRadius.value = 3.4 * s;
    // flanking objects
    const d2 = PATH[0][2] - SIDE_Z;
    const visH2 = 2 * d2 * fov;
    const visW2 = visH2 * aspect;
    sideScale = clamp(Math.min(visW2 * 0.10, visH2 * 0.20) / 3.4, 0.25, 1.15);
    db.scale.setScalar(sideScale);
    prismGroup.scale.setScalar(sideScale);
    if (wide) {
      dbBase.set(-visW2 * 0.33, visH2 * 0.12, SIDE_Z);
      brBase.set(visW2 * 0.33, visH2 * 0.13, SIDE_Z);
      brYaw = -0.4;
    } else {
      dbBase.set(-visW2 * 0.22, visH2 * 0.3, SIDE_Z);
      brBase.set(visW2 * 0.22, -visH2 * 0.3, SIDE_Z);
      brYaw = 0;
    }
    db.position.copy(dbBase);
    prismGroup.position.copy(brBase);
  }

  // ── Floor: a sparse hairline grid ─────────────────────────
  const gridMat = new THREE.ShaderMaterial({
    vertexShader: GRID_VERT, fragmentShader: GRID_FRAG, transparent: true, depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: { uColor: { value: colors.gold }, uOpacity: { value: 0.3 }, uCell: { value: 14 } },
  });
  blendMats.push(gridMat);
  const grid = new THREE.Mesh(new THREE.PlaneGeometry(520, 520).rotateX(-Math.PI / 2), gridMat);
  grid.position.set(0, -3.2, -110);
  grid.frustumCulled = false;
  scene.add(grid);

  // ── Camera path & gates ───────────────────────────────────
  const curve = new THREE.CatmullRomCurve3(PATH.map((p) => new THREE.Vector3(...p)), false, 'catmullrom', 0.5);
  const gates = GATES.map((u) => {
    const g = new THREE.Group();
    [[4.8, 0.03, 0.95], [4.35, 0.012, 0.4], [3.6, 0.008, 0.25]].forEach(([r, tube, op]) => {
      g.add(new THREE.Mesh(new THREE.TorusGeometry(r, tube, 8, 192), goldBasic(op)));
    });
    const tickPts = [];
    for (let i = 0; i < 72; i++) {
      const a = (i / 72) * Math.PI * 2;
      const r0 = 4.95, r1 = i % 6 === 0 ? 5.35 : 5.12;
      tickPts.push(Math.cos(a) * r0, Math.sin(a) * r0, 0, Math.cos(a) * r1, Math.sin(a) * r1, 0);
    }
    const tg = new THREE.BufferGeometry();
    tg.setAttribute('position', new THREE.Float32BufferAttribute(tickPts, 3));
    g.add(new THREE.LineSegments(tg, goldLine(0.5)));
    curve.getPointAt(u, g.position);
    const tan = curve.getTangentAt(u);
    g.lookAt(g.position.clone().add(tan));
    scene.add(g);
    return { g, u };
  });

  // ── Interactive registry ──────────────────────────────────
  const ripples = [];
  function addRipple(pos) {
    const m = new THREE.Mesh(new THREE.TorusGeometry(1, 0.012, 6, 96), goldBasic(0.9));
    m.rotation.x = Math.PI / 2;
    m.position.copy(pos);
    m.userData.age = 0;
    scene.add(m);
    ripples.push(m);
  }

  // ── Index: skill monoliths ────────────────────────────────
  const obelisks = [];
  const skillCount = content.skills.length;
  content.skills.forEach((s, i) => {
    const h = 5 + ((i * 37) % 7) * 0.9;
    const side = i % 2 ? 1 : -1;
    const x = side * (2.9 + ((i * 53) % 5) * 0.55);
    const z = -46 - i * (50 / Math.max(1, skillCount - 1));
    const g = new THREE.Group();
    g.position.set(x, -3.2, z);

    const bodyMat = new THREE.MeshStandardMaterial({ color: colors.metal, metalness: 0.35, roughness: 0.5, emissive: colors.gold, emissiveIntensity: 0 });
    metalMats.push(bodyMat);
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.46, h, 0.46), bodyMat);
    body.position.y = h / 2;
    const eMat = goldLine(0.35);
    const edges = new THREE.LineSegments(new THREE.EdgesGeometry(body.geometry), eMat);
    edges.position.y = h / 2;
    const capMat = new THREE.MeshStandardMaterial({ color: colors.gold, metalness: 0.6, roughness: 0.3, emissive: colors.gold, emissiveIntensity: 0.5 });
    goldHiMats.push(capMat);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(0.33, 0.7, 4), capMat);
    cap.position.y = h + 0.35;
    cap.rotation.y = Math.PI / 4;
    const baseMat = goldBasic(0.15);
    const base = new THREE.Mesh(new THREE.TorusGeometry(0.85, 0.01, 6, 64), baseMat);
    base.rotation.x = Math.PI / 2;
    base.position.y = 0.06;
    g.add(body, edges, cap, base);
    scene.add(g);

    body.userData = { kind: 'skill', index: i, data: s };
    hitMeshes.push(body);
    obelisks.push({ g, body, bodyMat, eMat, capMat, baseMat, hover: 0, y0: -3.2, h });
  });

  // ── Works: project portals ────────────────────────────────
  const portals = [];
  const labelTex = (txt, idx) => {
    const c = document.createElement('canvas');
    c.width = c.height = 512;
    const g = c.getContext('2d');
    g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = '500 26px "JetBrains Mono", monospace';
    try { g.letterSpacing = '6px'; } catch (e) { /* noop */ }
    g.fillText(String(idx + 1).padStart(2, '0'), 256, 170);
    g.font = 'italic 300 64px Fraunces, Georgia, serif';
    try { g.letterSpacing = '0px'; } catch (e) { /* noop */ }
    const words = txt.split(' ');
    const lines = [];
    let cur = '';
    words.forEach((w) => {
      if ((cur + ' ' + w).trim().length > 11 && cur) { lines.push(cur); cur = w; } else cur = (cur + ' ' + w).trim();
    });
    lines.push(cur);
    lines.forEach((l, k) => g.fillText(l, 256, 256 + k * 70 - (lines.length - 1) * 30));
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  };
  const projectCount = content.projects.length;
  content.projects.forEach((pr_, i) => {
    const side = i % 2 ? 1 : -1;
    const g = new THREE.Group();
    const z = -110 - i * (38 / Math.max(1, projectCount - 1));
    g.position.set(side * 4.4, 1.7, z);
    g.rotation.y = -side * 0.5;
    const ring = new THREE.Mesh(new THREE.TorusGeometry(2, 0.025, 10, 160), goldBasic(0.95));
    const ring2 = new THREE.Mesh(new THREE.TorusGeometry(2.3, 0.01, 6, 160), goldBasic(0.4));
    const ring3 = new THREE.Mesh(new THREE.TorusGeometry(1.75, 0.006, 6, 160), goldBasic(0.3));
    const colB = new THREE.Color().setHSL(pr_.hue ?? 0.6, 0.55, 0.4);
    const discMat = new THREE.ShaderMaterial({
      vertexShader: DISC_VERT, fragmentShader: DISC_FRAG, transparent: true, depthWrite: false, side: THREE.DoubleSide,
      uniforms: {
        uTime: { value: 0 }, uHover: { value: 0 }, uFade: { value: 0 },
        uColA: { value: colors.gold }, uColB: { value: colB },
        uText: { value: colors.text }, uTex: { value: labelTex(pr_.title, i) },
      },
    });
    const disc = new THREE.Mesh(new THREE.CircleGeometry(1.95, 72), discMat);
    disc.userData = { kind: 'project', index: i, data: pr_ };
    g.add(disc, ring, ring2, ring3);
    scene.add(g);
    hitMeshes.push(disc);
    portals.push({ g, disc, discMat, ring, ring2, ring3, hover: 0, side });
  });

  // ── Tide: sea, moon, timeline buoys ───────────────────────
  const seaGeo = new THREE.PlaneGeometry(150, 150, 150, 150);
  seaGeo.rotateX(-Math.PI / 2);
  const moonPos = new THREE.Vector3(0, 14, -270);
  const seaMat = new THREE.ShaderMaterial({
    vertexShader: SEA_VERT, fragmentShader: SEA_FRAG, transparent: true, depthWrite: false,
    uniforms: {
      uTime: { value: 0 }, uDeep: { value: colors.deep }, uShallow: { value: colors.shallow },
      uGold: { value: colors.goldHi }, uFog: { value: scene.fog.color }, uFogD: { value: PAL.dark.fog },
      uMoon: { value: moonPos },
    },
  });
  const sea = new THREE.Mesh(seaGeo, seaMat);
  sea.position.set(0, -1.2, -215);
  sea.frustumCulled = false;
  scene.add(sea);

  const moonMat = new THREE.MeshBasicMaterial({ color: colors.moon, fog: false, transparent: true, opacity: 0 });
  const moon = new THREE.Mesh(new THREE.SphereGeometry(7, 48, 32), moonMat);
  moon.position.copy(moonPos);
  scene.add(moon);
  const glowMat = new THREE.ShaderMaterial({
    vertexShader: GLOW_VERT, fragmentShader: GLOW_FRAG, transparent: true, depthWrite: false, fog: false,
    blending: THREE.AdditiveBlending, uniforms: { uColor: { value: colors.moon }, uAlpha: { value: 0.55 } },
  });
  blendMats.push(glowMat);
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), glowMat);
  glow.position.copy(moonPos).add(new THREE.Vector3(0, 0, 2));
  scene.add(glow);

  const buoys = [];
  const tl = content.timeline;
  tl.forEach((e, i) => {
    const side = i % 2 ? 1 : -1;
    const g = new THREE.Group();
    g.position.set(side * (2.7 + (i % 3) * 0.5), -1.0, -170 - i * (34 / Math.max(1, tl.length - 1)));
    const coreMat = new THREE.MeshStandardMaterial({ color: colors.gold, emissive: colors.gold, emissiveIntensity: 0.8, roughness: 0.3 });
    goldHiMats.push(coreMat);
    const core = new THREE.Mesh(new THREE.SphereGeometry(0.26, 24, 16), coreMat);
    const ringM = goldBasic(0.35);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.7, 0.008, 6, 64), ringM);
    ring.rotation.x = Math.PI / 2;
    const beamM = goldBasic(0.18);
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 9, 6, 1, true), beamM);
    beam.position.y = 4.5;
    const hit = new THREE.Mesh(new THREE.SphereGeometry(1.15, 8, 6), new THREE.MeshBasicMaterial({ visible: false }));
    hit.userData = { kind: 'buoy', index: i, data: e };
    g.add(core, ring, beam, hit);
    scene.add(g);
    hitMeshes.push(hit);
    buoys.push({ g, core, coreMat, ring, ringM, beamM, hover: 0, i });
  });

  // ── Gate: the tunnel of rings and the light at the end ────
  const tunnel = [];
  for (let i = 0; i < 6; i++) {
    const m = new THREE.Mesh(new THREE.TorusGeometry(3.6 - i * 0.42, 0.018, 8, 128), goldBasic(0.35 + i * 0.1));
    m.position.set(0, 0.75, -222 - i * 3);
    scene.add(m);
    tunnel.push(m);
  }
  const endMat = new THREE.ShaderMaterial({
    vertexShader: GLOW_VERT, fragmentShader: GLOW_FRAG, transparent: true, depthWrite: false, fog: false,
    blending: THREE.AdditiveBlending, uniforms: { uColor: { value: colors.goldHi }, uAlpha: { value: 1.0 } },
  });
  blendMats.push(endMat);
  const end = new THREE.Mesh(new THREE.PlaneGeometry(9, 9), endMat);
  end.position.set(0, 0.75, -246);
  scene.add(end);

  // ── Frame update helpers ──────────────────────────────────
  const tmpV = new THREE.Vector3();
  const tan = new THREE.Vector3(0, 0, -1);
  const dir = new THREE.Vector3(0, 0, -1);
  const lookAt = new THREE.Vector3();
  const plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), -NAME_Z);
  const hitPoint = new THREE.Vector3();
  const lightPt = new THREE.Vector2(0, 0);
  let trailClock = 0;
  let last = performance.now() / 1000;
  let hover = null;
  let hoverKey = '';
  let moonVis = 0;
  let endVis = 0;

  function applyPalette() {
    sampleStops(PAL.dark.stops, state.p, tA);
    sampleStops(PAL.light.stops, state.p, tB);
    colors.bg.copy(tA).lerp(tB, state.themeT);
    for (const k of ['gold', 'goldHi', 'metal', 'deep', 'shallow', 'moon', 'ink', 'text']) {
      colors[k].copy(PAL.dark[k]).lerp(PAL.light[k], state.themeT);
    }
    scene.fog.color.copy(colors.bg);
    const fogD = lerp(PAL.dark.fog, PAL.light.fog, state.themeT);
    scene.fog.density = fogD;
    seaMat.uniforms.uFogD.value = fogD;
    ambient.intensity = lerp(PAL.dark.ambient, PAL.light.ambient, state.themeT);
    dirLight.intensity = lerp(PAL.dark.dir, PAL.light.dir, state.themeT);
    camLight.intensity = lerp(PAL.dark.point, PAL.light.point, state.themeT);
    camLight.color.copy(colors.gold).lerp(tmpWhite, 0.35);
    const b = lerp(PAL.dark.bloom, PAL.light.bloom, state.themeT) * (1 + state.pulse * 1.4);
    bloom.strength = b;
    bloom.enabled = b > 0.02;
    boost = lerp(1, 2.3, state.themeT);
    goldMats.forEach((m) => {
      m.color.copy(colors.gold);
      if (m.userData.base !== undefined) m.opacity = Math.min(1, m.userData.base * boost);
    });
    gridMat.uniforms.uOpacity.value = lerp(0.35, 0.92, state.themeT);
    nameMat.uniforms.uBaseA.value = lerp(0.84, 1.0, state.themeT);
    nameMat.uniforms.uThemeT.value = state.themeT;
    goldHiMats.forEach((m) => { m.color.copy(colors.gold); m.emissive.copy(colors.goldHi); });
    metalMats.forEach((m) => m.color.copy(colors.metal));
    moonMat.color.copy(colors.moon);
    // the moon/sun and the light at the end are un-fogged, so they only
    // exist once you are close enough to the environments that hold them
    moonVis = smoothstep(0.6, 0.78, state.p);
    endVis = smoothstep(0.84, 0.93, state.p);
    moonMat.opacity = moonVis;
    moon.visible = moonVis > 0.001;
    glow.visible = moonVis > 0.001;
    end.visible = endVis > 0.001;
    glowMat.uniforms.uAlpha.value = (normalBlend ? 0.65 : 0.28) * moonVis;
    endMat.uniforms.uAlpha.value = (normalBlend ? 0.75 : 0.42) * endVis;
    const wantNormal = state.themeT > 0.5;
    if (wantNormal !== normalBlend) {
      normalBlend = wantNormal;
      blendMats.forEach((m) => {
        m.blending = normalBlend ? THREE.NormalBlending : THREE.AdditiveBlending;
        m.needsUpdate = true;
      });
    }
  }
  const tmpWhite = new THREE.Color('#ffffff');

  function pickAt(cx, cy) {
    ndc.set((cx / innerWidth) * 2 - 1, -(cy / innerHeight) * 2 + 1);
    raycaster.setFromCamera(ndc, camera);
    const near = hitMeshes.filter((m) => {
      m.getWorldPosition(tmpV);
      return tmpV.distanceTo(camera.position) < 48 && tmpV.z < camera.position.z + 4;
    });
    const hits = raycaster.intersectObjects(near, false);
    return hits.length ? hits[0].object.userData : null;
  }

  function update(time) {
    const dt = Math.min(0.05, time - last);
    last = time;
    state.p = damp(state.p, state.target, 12, dt);
    state.themeT = damp(state.themeT, themeGoal, 3.5, dt);
    state.pulse = damp(state.pulse, 0, 3, dt);
    applyPalette();

    // camera along the path
    const u = clamp(state.p, 0, 1);
    curve.getPointAt(u, camera.position);
    curve.getTangentAt(u, tan);
    dir.lerp(tan, 1 - Math.exp(-4 * dt)).normalize();
    par.x = damp(par.x, pointer.x, 2.5, dt);
    par.y = damp(par.y, pointer.y, 2.5, dt);
    camera.position.x += par.x * 0.35;
    camera.position.y += par.y * 0.22;
    lookAt.copy(camera.position).addScaledVector(dir, 10);
    lookAt.x += par.x * 1.6;
    lookAt.y += par.y * 0.9;
    camera.lookAt(lookAt);
    camLight.position.copy(camera.position);

    // gates pulse as we cross them
    gates.forEach((gt) => {
      const d = Math.abs(state.p - gt.u);
      const pulse = Math.exp(-Math.pow(d / 0.012, 2));
      gt.g.visible = d < 0.09;
      gt.g.scale.setScalar(1 + pulse * 0.12);
      if (pulse > state.pulse) state.pulse = pulse;
    });

    // uniforms
    const t = time;
    dustMat.uniforms.uTime.value = t;
    seaMat.uniforms.uTime.value = t;
    nameMat.uniforms.uTime.value = t;

    // name light: responds strictly to user pointer hover (no autonomous idle sweep)
    const isHoverActive = pointer.real && (t - pointer.moved < 2.5);
    if (state.p < 0.14 && isHoverActive) {
      lightPt.x = damp(lightPt.x, pointer.x, 10, dt);
      lightPt.y = damp(lightPt.y, pointer.y, 10, dt);
      ndc.set(lightPt.x, lightPt.y);
      raycaster.setFromCamera(ndc, camera);
      if (raycaster.ray.intersectPlane(plane, hitPoint)) {
        trailClock += dt;
        if (trailClock > 0.08) {
          trailClock = 0;
          trail.unshift({ x: hitPoint.x, y: hitPoint.y, t });
          trail.length = TRAIL_N;
        }
        trail[0] = { x: hitPoint.x, y: hitPoint.y, t: trail[0].t };
      }
    } else {
      lightPt.set(999, 999);
    }
    const U = nameMat.uniforms;
    for (let i = 0; i < TRAIL_N; i++) {
      const e = trail[i];
      const w = clamp(1 - (t - e.t) / 1.4);
      U.uTrail.value[i].set(e.x, e.y, 0);
      U.uTrailW.value[i] = isHoverActive ? w * w * (i === 0 ? 1 : 0.85) : 0;
    }

    // database + prism: lean toward the pointer, wake up when it is near
    const proj = (o) => {
      tmpV.copy(o.position).project(camera);
      if (!pointer.real) return 0;
      const d = Math.hypot((tmpV.x - pointer.x) * camera.aspect, tmpV.y - pointer.y);
      return 1 - smoothstep(0.08, 0.6, d);
    };
    dbHover = damp(dbHover, proj(db), 6, dt);
    brHover = damp(brHover, proj(prismGroup), 6, dt);
    const pulse2 = 0.5 + 0.5 * Math.sin(t * 0.8);
    db.position.set(dbBase.x, dbBase.y + Math.sin(t * 0.6) * 0.14, dbBase.z);
    prismGroup.position.set(brBase.x, brBase.y + Math.sin(t * 0.55 + 1.7) * 0.14, brBase.z);
    db.rotation.y += dt * (0.22 + dbHover * 1.3);
    prismGroup.rotation.y = brYaw + Math.sin(t * 0.4) * 0.1 + par.x * 0.35 + brHover * 0.25;
    prismGroup.rotation.x = -par.y * 0.2;
    db.scale.setScalar(sideScale * (1 + dbHover * 0.07));
    prismGroup.scale.setScalar(sideScale * (1 + brHover * 0.07));
    dbTiers.forEach((tier, idx) => {
      tier.line.color.copy(tier.colDark).lerp(tier.colLight, state.themeT);
      tier.led.color.copy(tier.ledDark).lerp(tier.ledLight, state.themeT);
      tier.line.opacity = B(lerp(0.48, 0.9, state.themeT) + dbHover * 0.48 + pulse2 * 0.06);
      tier.led.opacity = B(0.92 + Math.sin(t * 1.8 + idx * 1.4) * 0.08);
    });
    orbitMat.color.copy(orbitColDark).lerp(orbitColLight, state.themeT);
    orbitDotMat.color.copy(orbitDotDark).lerp(orbitDotLight, state.themeT);
    orbitMat.opacity = B(lerp(0.38, 0.8, state.themeT) + dbHover * 0.38 + pulse2 * 0.05);
    orbitDotMat.opacity = B(lerp(0.95, 1.0, state.themeT));
    orbitDot.position.set(Math.cos(t * 0.9) * 1.7, 0, Math.sin(t * 0.9) * 1.7);

    // Fade threshold celestial objects smoothly on scroll
    const openingFade = clamp(1 - state.p / 0.12, 0, 1);

    // Leo Constellation update
    leoGroup.visible = openingFade > 0.005;
    if (leoGroup.visible) {
      starMeshes.forEach((m) => {
        const pulse = Math.sin(t * 2.2 + m.userData.seed) * 0.18 + 0.95;
        m.scale.setScalar(m.userData.r0 * pulse * lerp(1.0, 1.6, state.themeT));
      });
      leoLineMat.opacity = B(lerp(0.32, 0.8, state.themeT) * openingFade);
      starMat.opacity = B(lerp(0.85, 1.0, state.themeT) * openingFade);
    }

    // Nebulae update
    nebulaGroup.visible = openingFade > 0.005;
    if (nebulaGroup.visible) {
      nebPlanes.forEach((np, i) => {
        np.plane.rotation.z = t * 0.015 * (i % 2 ? 1 : -1);
        np.mat.opacity = np.baseOp * openingFade * lerp(1.0, 2.0, state.themeT) * (0.85 + Math.sin(t * 0.4 + i) * 0.15);
      });
    }

    // Asteroids update (tumbling and slow vertical bob)
    asteroidGroup.visible = state.p < 0.25;
    if (asteroidGroup.visible) {
      asteroids.forEach((a) => {
        a.mesh.rotation.x += dt * a.rotSpeed[0];
        a.mesh.rotation.y += dt * a.rotSpeed[1];
        a.mesh.rotation.z += dt * a.rotSpeed[2];
      });
    }

    // Ethereal Flank Elements update (First scroll: p ~ 0.04 to 0.45)
    const flankFade = smoothstep(0.04, 0.12, state.p) * (1 - smoothstep(0.38, 0.46, state.p));
    flankGroup.visible = flankFade > 0.005;
    if (flankGroup.visible) {
      // 1. Bioluminescent Lantern Spirits (Gentle drifting celestial wisps)
      dreamWisps.forEach((w) => {
        w.g.position.y = w.y + Math.sin(t * 1.5 + w.seed) * 0.32;
        w.g.position.x = w.x + Math.cos(t * 0.85 + w.seed * 2) * 0.22;
        w.ring.rotation.z = t * 1.2 + w.seed;
        w.ring.rotation.y = t * 0.75;
        const pulse = 0.88 + 0.22 * Math.sin(t * 3.2 + w.seed * 3);
        w.core.scale.setScalar(pulse);
        w.motes.rotation.y = t * 0.45 + w.seed;
      });

      // 2. Miniature Nautilus Star Spirals (Micro-galaxies spinning)
      starSpirals.forEach((s) => {
        s.mesh.rotation.z = t * 0.16 * s.dir;
      });
    }

    // Shooting Star / Meteor animation
    if (state.p < 0.14) {
      if (!meteor.active && t > meteor.nextAt) {
        meteor.active = true;
        meteor.t = 0;
        // Spawn randomly across upper celestial field
        const sx = 14 + Math.random() * 12;
        const sy = 14 + Math.random() * 8;
        const sz = -40 - Math.random() * 25;
        meteor.pos.set(sx, sy, sz);
        meteorMat.opacity = 0;
      }
      if (meteor.active) {
        meteor.t += dt;
        meteor.pos.addScaledVector(meteor.dir, dt * meteor.speed);
        const head = meteor.pos;
        const tail = meteor.pos.clone().addScaledVector(meteor.dir, -meteor.len);
        const posAttr = meteorGeo.attributes.position;
        posAttr.setXYZ(0, head.x, head.y, head.z);
        posAttr.setXYZ(1, tail.x, tail.y, tail.z);
        posAttr.needsUpdate = true;
        // Fade in rapidly, then fade out
        const prog = meteor.t / meteor.duration;
        const alpha = Math.sin(prog * Math.PI);
        meteorMat.opacity = B(Math.max(0, alpha) * 0.9 * openingFade);
        if (meteor.t >= meteor.duration) {
          meteor.active = false;
          meteorMat.opacity = 0;
          meteor.nextAt = t + 8.0 + Math.random() * 9.0;
        }
      }
    } else if (meteor.active) {
      meteor.active = false;
      meteorMat.opacity = 0;
    }

    // Data packet arc flight animation between database and prism
    if (packetActive) {
      packetProgress += dt / 1.25; // ~1.25 seconds journey
      if (packetProgress >= 1.0) {
        packetProgress = 1.0;
        packetActive = false;
        packetMesh.visible = false;
        addRipple(packetTo.clone().setY(packetTo.y - 0.5));
        const cb = packetCallback;
        packetCallback = null;
        cb?.();
      } else {
        // Quadratic Bezier interpolation for majestic curved arc
        const q0 = 1 - packetProgress;
        const q1 = packetProgress;
        packetMesh.position.set(
          q0 * q0 * packetFrom.x + 2 * q0 * q1 * packetMid.x + q1 * q1 * packetTo.x,
          q0 * q0 * packetFrom.y + 2 * q0 * q1 * packetMid.y + q1 * q1 * packetTo.y,
          q0 * q0 * packetFrom.z + 2 * q0 * q1 * packetMid.z + q1 * q1 * packetTo.z
        );
        const packetScale = 1.0 + Math.sin(packetProgress * Math.PI) * 0.45;
        packetMesh.scale.setScalar(packetScale);
      }
    }

    // monoliths
    obelisks.forEach((o, i) => {
      const isHover = hover && hover.kind === 'skill' && hover.index === i;
      o.hover = damp(o.hover, isHover ? 1 : 0, 7, dt);
      o.g.position.y = o.y0 + o.hover * 0.35;
      o.bodyMat.emissiveIntensity = o.hover * 0.16;
      o.eMat.opacity = B(0.32 + o.hover * 0.68);
      o.baseMat.opacity = B(0.12 + o.hover * 0.8);
      o.capMat.emissiveIntensity = 0.35 + o.hover * 0.9;
      o.g.rotation.y = Math.sin(t * 0.2 + i) * 0.03 + o.hover * 0.25;
    });

    // portals
    portals.forEach((po, i) => {
      const isHover = hover && hover.kind === 'project' && hover.index === i;
      po.hover = damp(po.hover, isHover ? 1 : 0, 6, dt);
      po.discMat.uniforms.uTime.value = t + i * 3;
      po.discMat.uniforms.uHover.value = po.hover;
      po.discMat.uniforms.uFade.value = 1 - smoothstep(38, 74, camera.position.distanceTo(po.g.position));
      po.ring2.rotation.z = t * 0.12 * (i % 2 ? 1 : -1);
      po.ring3.rotation.z = -t * 0.2 * (i % 2 ? 1 : -1);
      po.g.scale.setScalar(1 + po.hover * 0.06);
      po.g.position.y = 1.7 + Math.sin(t * 0.5 + i * 1.7) * 0.12;
    });

    // buoys
    buoys.forEach((b, i) => {
      const isHover = hover && hover.kind === 'buoy' && hover.index === i;
      b.hover = damp(b.hover, isHover ? 1 : 0, 6, dt);
      b.g.position.y = -0.95 + Math.sin(t * 0.8 + i * 1.3) * 0.12 + b.hover * 0.4;
      b.coreMat.emissiveIntensity = 0.7 + b.hover * 1.6;
      b.ringM.opacity = B(0.3 + b.hover * 0.7);
      b.beamM.opacity = B(0.14 + b.hover * 0.5);
      b.ring.scale.setScalar(1 + b.hover * 0.5 + Math.sin(t * 1.2 + i) * 0.04);
    });

    // end light grows as we approach
    const near = smoothstep(0.9, 1, state.p);
    end.scale.setScalar(1 + near * 0.7);
    tunnel.forEach((m, i) => { m.rotation.z = t * 0.05 * (i % 2 ? 1 : -1); });

    // ripples
    for (let i = ripples.length - 1; i >= 0; i--) {
      const r = ripples[i];
      r.userData.age += dt;
      const a = r.userData.age;
      r.scale.setScalar(1 + a * 4);
      r.material.opacity = Math.max(0, 0.9 - a * 1.0);
      if (a > 0.95) {
        scene.remove(r);
        r.geometry.dispose();
        goldMats.splice(goldMats.indexOf(r.material), 1);
        blendMats.splice(blendMats.indexOf(r.material), 1);
        r.material.dispose();
        ripples.splice(i, 1);
      }
    }

    // hover raycast (fine pointers only; touch uses tap)
    if (!interactive) {
      hover = null;
    } else if (!coarse && pointer.real) {
      hover = pickAt((pointer.x * 0.5 + 0.5) * innerWidth, (-pointer.y * 0.5 + 0.5) * innerHeight);
    } // on touch devices the tapped object stays "hovered" until clearHover()
    const key = hover ? `${hover.kind}:${hover.index}` : '';
    if (key !== hoverKey) {
      hoverKey = key;
      if (hover && hover.kind === 'skill') {
        state.discovered.add(hover.index);
        if (state.discovered.size === skillCount) callbacks.onAllDiscovered?.();
      }
      callbacks.onHover?.(hover);
    }

    if (!paused) composer.render();
    return hover;
  }
  function smoothstep(a, b, x) { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); }

  function resize() {
    renderer.setSize(innerWidth, innerHeight, false);
    composer.setSize(innerWidth, innerHeight);
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
    fitName();
  }
  camera.position.set(...PATH[0]);
  fitName();

  return {
    state,
    update,
    resize,
    setScroll: (p) => { state.target = clamp(p); },
    snapScroll: (p) => { state.target = state.p = clamp(p); },
    setPointer: (cx, cy) => {
      pointer.x = (cx / innerWidth) * 2 - 1;
      pointer.y = -((cy / innerHeight) * 2 - 1);
      pointer.real = true;
      pointer.moved = last;
    },
    setTheme: (name, instant = false) => {
      themeGoal = name === 'light' ? 1 : 0;
      if (instant) state.themeT = themeGoal;
    },
    setPaused: (v) => { paused = v; },
    setInteractive: (v) => { interactive = v; },
    // used for taps and clicks
    pick: (cx, cy) => {
      const hit = pickAt(cx, cy);
      if (hit) {
        hover = hit;
        if (hit.kind === 'skill') {
          const o = obelisks[hit.index];
          addRipple(o.g.position.clone().setY(-3.1));
        }
        if (hit.kind === 'buoy') addRipple(buoys[hit.index].g.position.clone().setY(-1.15));
        if (hit.kind === 'database') addRipple(db.position.clone().setY(-1.8));
        if (hit.kind === 'prism') addRipple(prismGroup.position.clone().setY(-1.8));
      }
      return hit;
    },
    clearHover: () => { hover = null; },
    launchPacket: (fromDbToPrism, cb) => launchPacket(fromDbToPrism, cb),
    getPrismAnchor: () => {
      tmpV.copy(prismGroup.position).project(camera);
      return {
        x: (tmpV.x * 0.5 + 0.5) * innerWidth,
        y: (-tmpV.y * 0.5 + 0.5) * innerHeight,
        scale: sideScale,
        visible: tmpV.z < 1.0,
      };
    },
    isCoarse: coarse,
  };
}
