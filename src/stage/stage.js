import * as THREE from 'three'

// A layered neural network in 3D. Six layers, one for each link in Rith's
// chain; light pulses run along the connections from the first layer to the
// last, and the nodes fire in a wave as the signal passes.

export const CHAIN = ['Documents', 'Embeddings', 'Vector DB', 'Local LLM', 'Spring Boot', 'SwiftUI']

// the layered network was retired; the scene now only carries the ambient backdrop and dust
const SIZES = []
const GAP = 0.8
const layerX = (i) => (i - (SIZES.length - 1) / 2) * GAP
const layerRadius = (n) => 0.42 + n * 0.055

const glsl = /* glsl */ `
vec2 push(vec4 clip, vec2 mouse, float aspect, out float m) {
  vec2 dm = (clip.xy / clip.w - mouse) * vec2(aspect, 1.0);
  m = exp(-dot(dm, dm) / 0.03);
  return normalize(dm + 1e-5) * m * 0.035 * clip.w / vec2(aspect, 1.0);
}
vec3 palette(float h) {
  vec3 cyan = vec3(0.13, 0.83, 0.93), violet = vec3(0.55, 0.36, 0.96), pink = vec3(0.93, 0.28, 0.60);
  return h < 0.5 ? mix(cyan, violet, h * 2.0) : mix(violet, pink, h * 2.0 - 1.0);
}
`

const nodeVert = /* glsl */ `
attribute vec4 aux; // layer 0..1, seed, size, kind (1 node, 0 dust)
uniform float uTime, uPulse, uPx, uAspect, uDim;
uniform vec2 uMouse;
varying vec3 vColor; varying float vAlpha; varying float vKind;
${glsl}
void main() {
  vec3 p = position;
  if (aux.w < 0.5) p += 0.12 * vec3(sin(uTime * 0.3 + aux.y * 40.0), cos(uTime * 0.25 + aux.y * 71.0), sin(uTime * 0.2 + aux.y * 13.0));
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  vec4 clip = projectionMatrix * mv;
  float m;
  clip.xy += push(clip, uMouse, uAspect, m);
  gl_Position = clip;
  // the forward pass: each layer fires a moment after the one before it
  float speed = 1.6 + uPulse * 4.0;
  float fire = pow(0.5 + 0.5 * sin(uTime * speed - aux.x * 5.5 + aux.y * 1.5), 3.0);
  float on = aux.w > 0.5 ? 0.45 + 0.75 * fire : 0.35 + 0.3 * sin(uTime + aux.y * 30.0);
  gl_PointSize = aux.z * uPx * (1.0 + m * 0.8 + fire * 0.35 * aux.w) / -mv.z;
  vAlpha = on * uDim * (1.0 + m);
  vColor = palette(aux.x);
  vKind = aux.w;
}
`
const nodeFrag = /* glsl */ `
precision highp float;
uniform float uInk;
varying vec3 vColor; varying float vAlpha; varying float vKind;
void main() {
  float d = length(gl_PointCoord - 0.5) * 2.0;
  // a node is a bright core inside a soft halo with a thin ring
  float core = smoothstep(0.42, 0.18, d);
  float ring = smoothstep(0.08, 0.0, abs(d - 0.62)) * 0.55;
  float halo = smoothstep(1.0, 0.0, d);
  float shape = vKind > 0.5 ? core + ring + halo * halo * 0.35 : halo * halo;
  float glow = shape * vAlpha;
  float ink = min(1.0, (vKind > 0.5 ? core + ring : halo) * min(1.0, vAlpha * 1.2));
  vec3 lit = mix(vColor, vec3(1.0), core * 0.55 * vKind);
  gl_FragColor = mix(vec4(lit * glow, 0.0), vec4(vColor * vColor * 0.8 * ink, ink), uInk);
}
`
const edgeVert = /* glsl */ `
attribute vec3 aLine; // t along the edge, seed, layer 0..1
uniform float uAspect;
uniform vec2 uMouse;
varying vec3 vLine;
${glsl}
void main() {
  vLine = aLine;
  vec4 clip = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  float m;
  clip.xy += push(clip, uMouse, uAspect, m);
  gl_Position = clip;
}
`
const edgeFrag = /* glsl */ `
precision highp float;
uniform float uTime, uPulse, uInk, uDim;
varying vec3 vLine;
${glsl}
void main() {
  float speed = 0.28 + vLine.y * 0.22 + uPulse * 1.2;
  float head = fract(uTime * speed + vLine.y * 9.0);
  float d = vLine.x - head;
  // a pulse with a short tail behind it
  float pulse = smoothstep(0.0, 0.02, -d) * smoothstep(0.34, 0.0, -d) + smoothstep(0.04, 0.0, abs(d));
  vec3 c = palette(vLine.z);
  float k = (0.10 + pulse * 0.9) * uDim;
  float ink = min(1.0, (0.16 + pulse * 0.8) * uDim);
  gl_FragColor = mix(vec4(mix(c, vec3(1.0), pulse * 0.4) * k, 0.0), vec4(c * c * 0.75 * ink, ink), uInk);
}
`
const bgFrag = /* glsl */ `
precision highp float;
uniform vec2 uRes; uniform float uTime, uInk;
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
void main() {
  vec2 uv = gl_FragCoord.xy / uRes;
  vec2 q = uv * vec2(uRes.x / uRes.y, 1.0);
  float n = noise(q * 1.4 + uTime * 0.03) * 0.6 + noise(q * 3.1 - uTime * 0.02) * 0.4;
  vec3 base = vec3(0.024, 0.024, 0.043);
  vec3 col = base + vec3(0.20, 0.10, 0.42) * pow(n, 3.0) * 0.55 + vec3(0.02, 0.20, 0.26) * pow(1.0 - n, 4.0) * 0.35;
  col *= 0.75 + 0.25 * smoothstep(1.2, 0.2, length(uv - 0.5));
  vec3 day = vec3(0.961, 0.957, 0.984) - vec3(0.10, 0.16, 0.02) * pow(n, 3.0) * 0.6 - vec3(0.16, 0.04, 0.03) * pow(1.0 - n, 4.0) * 0.4;
  col = mix(col, day, uInk);
  col += (hash(gl_FragCoord.xy + uTime) - 0.5) * 0.012;
  gl_FragColor = vec4(col, 1.0);
}
`

function buildNetwork() {
  const golden = 2.399963
  const layers = SIZES.map((n, i) =>
    Array.from({ length: n }, (_, k) => {
      const r = layerRadius(n) * Math.sqrt((k + 0.5) / n)
      const th = k * golden + i * 0.7
      return [layerX(i), Math.cos(th) * r * 1.25, Math.sin(th) * r]
    }),
  )
  const L = SIZES.length - 1
  const pos = []
  const aux = []
  layers.forEach((nodes, i) => nodes.forEach((p) => (pos.push(...p), aux.push(i / L, Math.random(), 0.2, 1))))
  // drifting dust for depth
  for (let i = 0; i < 520; i++) {
    pos.push((Math.random() - 0.5) * 6.4, (Math.random() - 0.5) * 3.4, (Math.random() - 0.5) * 3)
    aux.push(Math.random(), Math.random(), 0.016 + Math.random() * 0.02, 0)
  }
  // every node feeds its three nearest neighbours in the next layer
  const lp = []
  const la = []
  for (let i = 0; i < L; i++)
    for (const a of layers[i]) {
      const near = layers[i + 1]
        .map((b) => [Math.hypot(a[1] - b[1], a[2] - b[2]), b])
        .sort((p, q) => p[0] - q[0])
        .slice(0, 3)
      for (const [, b] of near) {
        const seed = Math.random()
        lp.push(...a, ...b)
        la.push(0, seed, i / L, 1, seed, (i + 1) / L)
      }
    }
  return { pos: new Float32Array(pos), aux: new Float32Array(aux), lp: new Float32Array(lp), la: new Float32Array(la) }
}

// where the network sits for each section: [x, y, scale, brightness]
const WIDE = [[0, 0, 1.7, 0.8], [0, 0, 1.7, 0.8]]
const NARROW = [[0, 0, 1.2, 0.7], [0, 0, 1.2, 0.7]]

const clamp01 = (t) => Math.min(1, Math.max(0, t))

export function createStage(canvas, { reduced, labels }) {
  let renderer
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' })
  } catch {
    return null
  }
  if (!renderer.capabilities.isWebGL2) return null

  const net = buildNetwork()
  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 50)
  camera.position.z = 6

  const u = {
    uTime: { value: 0 },
    uPulse: { value: 0 },
    uPx: { value: 1 },
    uAspect: { value: 1 },
    uDim: { value: 0 },
    uMouse: { value: new THREE.Vector2(9, 9) },
    uRes: { value: new THREE.Vector2(1, 1) },
    uInk: { value: document.documentElement.dataset.theme === 'light' ? 1 : 0 },
  }
  const flat = { depthTest: false, depthWrite: false }
  // one blend mode for both themes: alpha 0 adds light, alpha 1 lays ink over
  const blend = {
    transparent: true,
    blending: THREE.CustomBlending,
    blendSrc: THREE.OneFactor,
    blendDst: THREE.OneMinusSrcAlphaFactor,
    ...flat,
  }

  const bg = new THREE.Mesh(
    new THREE.PlaneGeometry(2, 2),
    new THREE.ShaderMaterial({
      vertexShader: 'void main(){gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader: bgFrag,
      uniforms: u,
      ...flat,
    }),
  )
  bg.frustumCulled = false
  bg.renderOrder = 0
  scene.add(bg)

  const group = new THREE.Group()
  scene.add(group)

  const egeo = new THREE.BufferGeometry()
  egeo.setAttribute('position', new THREE.BufferAttribute(net.lp, 3))
  egeo.setAttribute('aLine', new THREE.BufferAttribute(net.la, 3))
  const edges = new THREE.LineSegments(
    egeo,
    new THREE.ShaderMaterial({ vertexShader: edgeVert, fragmentShader: edgeFrag, uniforms: u, ...blend }),
  )
  edges.frustumCulled = false
  edges.renderOrder = 1
  group.add(edges)

  const ngeo = new THREE.BufferGeometry()
  ngeo.setAttribute('position', new THREE.BufferAttribute(net.pos, 3))
  ngeo.setAttribute('aux', new THREE.BufferAttribute(net.aux, 4))
  const nodes = new THREE.Points(
    ngeo,
    new THREE.ShaderMaterial({ vertexShader: nodeVert, fragmentShader: nodeFrag, uniforms: u, ...blend }),
  )
  nodes.frustumCulled = false
  nodes.renderOrder = 2
  group.add(nodes)

  let W = 1
  let H = 1
  let narrow = false
  const stageEls = [...document.querySelectorAll('[data-stage]')].sort((a, b) => a.dataset.stage - b.dataset.stage)
  const dimEls = [...document.querySelectorAll('[data-dim]')]
  const chainEls = labels ? [...labels.querySelectorAll('[data-chain]')] : []
  const mouse = { x: 0, y: 0, tx: 0, ty: 0, on: false }
  const place = [...WIDE[0]]
  let s = 0
  let pulse = 0
  let pulseTarget = 0
  let inkTarget = u.uInk.value
  let intro = reduced ? 1 : 0
  let raf = 0
  const t0 = performance.now()
  let last = t0
  const v = new THREE.Vector3()

  function resize() {
    W = window.innerWidth
    H = window.innerHeight
    narrow = W < 900
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    renderer.setPixelRatio(dpr)
    renderer.setSize(W, H, false)
    camera.aspect = W / H
    camera.updateProjectionMatrix()
    u.uAspect.value = W / H
    u.uRes.value.set(W * dpr, H * dpr)
    u.uPx.value = (H * dpr) / (2 * Math.tan((camera.fov * Math.PI) / 360))
  }

  function onPointer(e) {
    mouse.on = e.pointerType === 'mouse'
    mouse.tx = (e.clientX / W) * 2 - 1
    mouse.ty = 1 - (e.clientY / H) * 2
  }
  const onLeave = () => (mouse.on = false)
  const onPulse = (e) => (pulseTarget = e.detail ? 1 : 0)
  const onTheme = (e) => {
    inkTarget = e.detail.light ? 1 : 0
    if (e.detail.instant) u.uInk.value = inkTarget
  }

  function frame(now) {
    raf = requestAnimationFrame(frame)
    const t = (now - t0) / 1000
    const dt = Math.min(0.05, (now - last) / 1000)
    last = now
    u.uTime.value = reduced ? 2.2 : t

    // which section is in view: each one takes over as its top edge rises through the viewport
    let target = 0
    for (let i = 1; i < stageEls.length; i++) {
      target += clamp01((H * 0.8 - stageEls[i].getBoundingClientRect().top) / (H * 0.62))
    }
    s = reduced ? target : s + (target - s) * (1 - Math.pow(0.0008, dt))

    const table = narrow ? NARROW : WIDE
    const i0 = Math.min(table.length - 2, Math.floor(s))
    const f = clamp01(s - i0)
    const ff = f * f * (3 - 2 * f)
    const spread = narrow ? 1 : Math.min(1.12, Math.max(0.62, W / H / 1.6))
    for (let k = 0; k < 4; k++) place[k] = table[i0][k] + (table[i0 + 1][k] - table[i0][k]) * ff

    let dim = place[3]
    for (const el of dimEls) {
      const r = el.getBoundingClientRect()
      dim *= 1 - 0.75 * clamp01((H * 0.72 - r.top) / (H * 0.3)) * clamp01((r.bottom - H * 0.25) / (H * 0.3))
    }
    intro = Math.min(1, intro + dt / 2)
    const io = 1 - Math.pow(1 - intro, 3)
    u.uDim.value += (dim * io - u.uDim.value) * (reduced ? 1 : 1 - Math.pow(0.002, dt))

    u.uInk.value += (inkTarget - u.uInk.value) * (1 - Math.pow(0.002, dt))
    pulse += (pulseTarget - pulse) * (1 - Math.pow(0.01, dt))
    u.uPulse.value = reduced ? 0 : pulse

    mouse.x += (mouse.tx - mouse.x) * (1 - Math.pow(0.002, dt))
    mouse.y += (mouse.ty - mouse.y) * (1 - Math.pow(0.002, dt))
    u.uMouse.value.set(mouse.on && !reduced ? mouse.x : 9, mouse.on ? mouse.y : 9)

    group.position.set(place[0] * spread, place[1], 0)
    group.scale.setScalar(place[2] * (0.8 + 0.2 * io))
    // a slow swing so the depth of the layers reads; it turns side-on with each section
    const swing = reduced ? 0 : Math.sin(t * 0.22) * 0.22
    group.rotation.set(-mouse.y * 0.06, swing * 0.5 + mouse.x * 0.1, 0)
    group.updateMatrixWorld()

    if (labels) {
      const show = narrow ? 0 : clamp01(1 - Math.abs(s - 1) * 2.6)
      chainEls.forEach((el, i) => {
        v.set(layerX(i), -layerRadius(SIZES[i]) * 1.25 - 0.22, 0).applyMatrix4(group.matrixWorld).project(camera)
        el.style.opacity = show.toFixed(3)
        el.style.transform = `translate(${((v.x + 1) / 2) * W}px, ${((1 - v.y) / 2) * H}px)`
      })
    }

    renderer.render(scene, camera)
  }

  function onVisibility() {
    cancelAnimationFrame(raf)
    if (!document.hidden) {
      last = performance.now()
      raf = requestAnimationFrame(frame)
    }
  }

  resize()
  window.addEventListener('resize', resize)
  window.addEventListener('pointermove', onPointer, { passive: true })
  document.documentElement.addEventListener('pointerleave', onLeave)
  window.addEventListener('assistant-thinking', onPulse)
  window.addEventListener('theme-change', onTheme)
  document.addEventListener('visibilitychange', onVisibility)
  raf = requestAnimationFrame(frame)

  return () => {
    cancelAnimationFrame(raf)
    window.removeEventListener('resize', resize)
    window.removeEventListener('pointermove', onPointer)
    document.documentElement.removeEventListener('pointerleave', onLeave)
    window.removeEventListener('assistant-thinking', onPulse)
    window.removeEventListener('theme-change', onTheme)
    document.removeEventListener('visibilitychange', onVisibility)
    egeo.dispose()
    ngeo.dispose()
    renderer.dispose()
  }
}
