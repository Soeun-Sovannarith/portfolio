import * as THREE from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

// The hero scene: a 3D developer at his desk, typing on a keyboard in front of
// a monitor and a Mac mini, coffee steaming beside him. Built from primitives so there is no model to load.

const Y = new THREE.Vector3(0, 1, 0)
const v = (x, y, z) => new THREE.Vector3(x, y, z)

export function createDev(canvas, { reduced }) {
  let renderer
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' })
  } catch {
    return null
  }
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.15
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFSoftShadowMap

  const scene = new THREE.Scene()
  // soft studio reflections so the aluminium reads as metal
  const pmrem = new THREE.PMREMGenerator(renderer)
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
  scene.environmentIntensity = 0.45
  pmrem.dispose()
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 30)
  const target = v(0, 0.78, 0.42)

  const mat = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.62, metalness: 0.05, ...o })
  const M = {
    skin: mat(0xd9a273, { roughness: 0.7 }),
    hair: mat(0x17121f, { roughness: 0.9 }),
    hoodie: mat(0x7c3aed),
    hood: mat(0x5b21b6),
    pants: mat(0x232a4d),
    shoe: mat(0xf4f1ff),
    desk: mat(0x3a3470, { roughness: 0.45 }),
    leg: mat(0x1c1a36, { metalness: 0.4, roughness: 0.4 }),
    chair: mat(0x24223f),
    laptop: mat(0xc9c6dd, { metalness: 0.7, roughness: 0.3 }),
    keys: mat(0x2a2848),
    mug: mat(0xec4899, { roughness: 0.35 }),
    coffee: mat(0x3b2012, { roughness: 0.3 }),
    pot: mat(0xf4f1ff),
    leaf: mat(0x34d399),
    dark: mat(0x17121f),
    cyan: new THREE.MeshStandardMaterial({ color: 0x22d3ee, emissive: 0x22d3ee, emissiveIntensity: 0.6, roughness: 0.4 }),
  }

  const root = new THREE.Group()
  scene.add(root)
  const add = (geo, material, pos, parent = root) => {
    const m = new THREE.Mesh(geo, material)
    if (pos) m.position.copy(pos)
    parent.add(m)
    return m
  }
  // a capsule from a to b, hung from a pivot at a so it can swing
  function limb(a, b, r, material, parent = root) {
    const pivot = new THREE.Group()
    pivot.position.copy(a)
    const dir = b.clone().sub(a)
    const len = dir.length()
    pivot.quaternion.setFromUnitVectors(Y, dir.normalize())
    const inner = new THREE.Group()
    pivot.add(inner)
    const m = new THREE.Mesh(new THREE.CapsuleGeometry(r, len, 6, 16), material)
    m.position.y = len / 2
    inner.add(m)
    parent.add(pivot)
    return { pivot, inner, len }
  }

  /* ---- floor: only a soft shadow and a glowing ring ---- */
  const ground = add(new THREE.CircleGeometry(2.4, 48), new THREE.ShadowMaterial({ opacity: 0.32 }), v(0, 0, 0.2))
  ground.rotation.x = -Math.PI / 2
  ground.receiveShadow = true
  const ring = add(
    new THREE.RingGeometry(1.05, 1.08, 96),
    new THREE.MeshBasicMaterial({ color: 0x8b5cf6, transparent: true, opacity: 0.55, side: THREE.DoubleSide }),
    v(0, 0.004, 0.25),
  )
  ring.rotation.x = -Math.PI / 2

  /* ---- desk ---- */
  add(new THREE.BoxGeometry(1.7, 0.05, 0.82), M.desk, v(0, 0.755, 0.62))
  for (const [x, z] of [[-0.78, 0.27], [0.78, 0.27], [-0.78, 0.97], [0.78, 0.97]])
    add(new THREE.CylinderGeometry(0.022, 0.022, 0.73, 12), M.leg, v(x, 0.365, z))

  /* ---- chair ---- */
  add(new THREE.BoxGeometry(0.5, 0.07, 0.48), M.chair, v(0, 0.47, -0.02))
  const back = add(new THREE.BoxGeometry(0.46, 0.56, 0.06), M.chair, v(0, 0.86, -0.3))
  back.rotation.x = -0.1
  add(new THREE.CylinderGeometry(0.03, 0.03, 0.4, 12), M.leg, v(0, 0.25, -0.02))
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2
    const foot = add(new THREE.BoxGeometry(0.3, 0.03, 0.05), M.leg, v(Math.cos(a) * 0.15, 0.04, -0.02 + Math.sin(a) * 0.15))
    foot.rotation.y = -a
  }

  /* ---- the developer ---- */
  const body = new THREE.Group()
  root.add(body)
  for (const x of [-0.11, 0.11]) {
    limb(v(x, 0.57, -0.02), v(x, 0.57, 0.34), 0.085, M.pants, body) // thigh
    limb(v(x, 0.55, 0.36), v(x, 0.12, 0.4), 0.07, M.pants, body) // shin
    add(new THREE.BoxGeometry(0.12, 0.08, 0.24), M.shoe, v(x, 0.05, 0.45), body)
  }
  const torso = new THREE.Group()
  torso.position.set(0, 0.56, -0.04)
  torso.rotation.x = 0.13
  body.add(torso)
  const chest = add(new THREE.CapsuleGeometry(0.185, 0.27, 8, 20), M.hoodie, v(0, 0.33, 0), torso)
  chest.scale.set(1.08, 1, 0.86)
  const hood = add(new THREE.TorusGeometry(0.115, 0.052, 12, 24), M.hood, v(0, 0.59, -0.05), torso)
  hood.rotation.x = Math.PI / 2 - 0.35
  add(new THREE.CylinderGeometry(0.052, 0.058, 0.09, 14), M.skin, v(0, 0.62, 0.0), torso)
  // hoodie strings
  for (const x of [-0.035, 0.035]) add(new THREE.CylinderGeometry(0.006, 0.006, 0.12, 6), M.shoe, v(x, 0.47, 0.15), torso)

  // head: nods a little, looks at the screen
  const head = new THREE.Group()
  head.position.set(0, 0.69, 0.01)
  torso.add(head)
  const skull = add(new THREE.SphereGeometry(0.15, 32, 24), M.skin, v(0, 0.11, 0), head)
  skull.scale.set(1, 1.08, 1)
  const cap = add(new THREE.SphereGeometry(0.158, 32, 20, 0, Math.PI * 2, 0, Math.PI * 0.45), M.hair, v(0, 0.125, -0.012), head)
  cap.rotation.x = -0.5
  // curls over the forehead
  for (let i = 0; i < 9; i++) {
    const a = -0.9 + (i / 8) * 1.8
    add(new THREE.SphereGeometry(0.042 + (i % 3) * 0.006, 12, 10), M.hair, v(Math.sin(a) * 0.12, 0.225 + Math.cos(a * 1.7) * 0.012, 0.075 + Math.cos(a) * 0.03), head)
  }
  for (const x of [-0.152, 0.152]) add(new THREE.SphereGeometry(0.026, 12, 10), M.skin, v(x, 0.1, 0), head) // ears
  const eyes = []
  for (const x of [-0.052, 0.052]) {
    const e = add(new THREE.SphereGeometry(0.017, 12, 10), M.dark, v(x, 0.118, 0.137), head)
    eyes.push(e)
    const brow = add(new THREE.BoxGeometry(0.045, 0.009, 0.01), M.hair, v(x, 0.158, 0.137), head)
    brow.rotation.z = x < 0 ? 0.12 : -0.12
  }
  add(new THREE.SphereGeometry(0.016, 10, 8), M.skin, v(0, 0.085, 0.152), head)
  const smile = add(new THREE.TorusGeometry(0.034, 0.006, 8, 16, Math.PI), M.dark, v(0, 0.06, 0.138), head)
  smile.rotation.set(0.15, 0, Math.PI)
  // headphones
  const band = add(new THREE.TorusGeometry(0.168, 0.013, 10, 32, Math.PI), M.cyan, v(0, 0.12, 0), head)
  band.rotation.z = 0
  for (const x of [-0.165, 0.165]) {
    const cup = add(new THREE.CylinderGeometry(0.052, 0.052, 0.045, 20), M.cyan, v(x, 0.1, 0), head)
    cup.rotation.z = Math.PI / 2
  }

  // arms reach forward to the keyboard
  const arms = [-1, 1].map((s) => {
    limb(v(s * 0.2, 1.02, -0.02), v(s * 0.27, 0.84, 0.14), 0.062, M.hoodie, body)
    const fore = limb(v(s * 0.27, 0.84, 0.14), v(s * 0.1, 0.815, 0.47), 0.052, M.hoodie, body)
    const hand = add(new THREE.SphereGeometry(0.047, 14, 12), M.skin, v(0, fore.len + 0.03, 0), fore.inner)
    hand.scale.set(1, 1.15, 0.7)
    return fore
  })

  /* ---- the setup: monitor, Mac mini, keyboard, mouse ---- */
  // the monitor shows code being typed, drawn to a canvas texture
  const codeCanvas = document.createElement('canvas')
  codeCanvas.width = 640
  codeCanvas.height = 384
  const cg = codeCanvas.getContext('2d')
  const codeTex = new THREE.CanvasTexture(codeCanvas)
  codeTex.colorSpace = THREE.SRGBColorSpace
  codeTex.anisotropy = 8
  const code = [
    ['#8b93b8', '# answer from my own documents'],
    ['#f9a8d4', 'def answer(question):'],
    ['#e9e6ff', '    q = embed(question)'],
    ['#67e8f9', '    chunks = store.search(q, top_k=3)'],
    ['#e9e6ff', '    prompt = build(question, chunks)'],
    ['#f5b942', '    return ollama.chat("llama3.2", prompt)'],
    ['#e9e6ff', ''],
    ['#f9a8d4', '@PostMapping("/orders")'],
    ['#67e8f9', 'Order create(@RequestBody NewOrder o) {'],
    ['#e9e6ff', '    return orders.place(o);'],
    ['#e9e6ff', '}'],
  ]
  const codeTotal = code.reduce((n, l) => n + l[1].length + 1, 0)
  let codeShown = -1
  function paintCode(chars) {
    if (chars === codeShown) return
    codeShown = chars
    cg.fillStyle = '#0d0d1c'
    cg.fillRect(0, 0, 640, 384)
    cg.fillStyle = '#1a1a33'
    cg.fillRect(0, 0, 640, 34)
    for (const [i, c] of ['#ec4899', '#f5b942', '#34d399'].entries()) {
      cg.fillStyle = c
      cg.beginPath()
      cg.arc(22 + i * 22, 17, 6, 0, Math.PI * 2)
      cg.fill()
    }
    cg.font = '600 22px ui-monospace, Menlo, monospace'
    cg.textBaseline = 'top'
    let left = chars
    code.forEach(([color, text], i) => {
      if (left <= 0) return
      const part = text.slice(0, left)
      cg.fillStyle = color
      cg.fillText(part, 20, 52 + i * 29)
      if (left <= text.length) {
        cg.fillStyle = '#22d3ee'
        cg.fillRect(22 + cg.measureText(part).width, 52 + i * 29, 12, 22)
      }
      left -= text.length + 1
    })
    codeTex.needsUpdate = true
  }

  const monitor = new THREE.Group()
  monitor.position.set(-0.22, 0.78, 0.86)
  monitor.rotation.y = Math.PI - 0.78 // angled toward him and a little toward us
  root.add(monitor)
  add(new RoundedBoxGeometry(0.72, 0.43, 0.03, 4, 0.012), M.dark, v(0, 0.36, 0), monitor)
  const screen = add(new THREE.PlaneGeometry(0.68, 0.39), new THREE.MeshBasicMaterial({ map: codeTex, toneMapped: false }), v(0, 0.36, 0.016), monitor)
  add(new THREE.BoxGeometry(0.05, 0.16, 0.03), M.laptop, v(0, 0.09, -0.03), monitor)
  add(new RoundedBoxGeometry(0.24, 0.014, 0.16, 3, 0.006), M.laptop, v(0, 0.007, -0.02), monitor)

  // Mac mini (M4 shape): a 12.7 cm rounded square of aluminium, 5 cm tall, sitting
  // on a round black foot. Two USB-C ports, a headphone jack and a status light
  // on the front, the black port panel on the back, the logo set into the top.
  const mini = new THREE.Group()
  mini.position.set(0.36, 0.78, 0.9)
  mini.rotation.y = -0.95 // front turned toward the camera side
  root.add(mini)
  const S = 0.15
  const R = 0.036
  const outline = new THREE.Shape()
  outline.moveTo(-S / 2 + R, -S / 2)
  outline.lineTo(S / 2 - R, -S / 2)
  outline.absarc(S / 2 - R, -S / 2 + R, R, -Math.PI / 2, 0)
  outline.lineTo(S / 2, S / 2 - R)
  outline.absarc(S / 2 - R, S / 2 - R, R, 0, Math.PI / 2)
  outline.lineTo(-S / 2 + R, S / 2)
  outline.absarc(-S / 2 + R, S / 2 - R, R, Math.PI / 2, Math.PI)
  outline.lineTo(-S / 2, -S / 2 + R)
  outline.absarc(-S / 2 + R, -S / 2 + R, R, Math.PI, Math.PI * 1.5)
  const shell = new THREE.ExtrudeGeometry(outline, {
    depth: 0.05,
    bevelEnabled: true,
    bevelThickness: 0.004,
    bevelSize: 0.004,
    bevelSegments: 5,
    curveSegments: 28,
  })
  shell.rotateX(-Math.PI / 2)
  const alu = new THREE.MeshStandardMaterial({ color: 0xdfe1e6, metalness: 0.9, roughness: 0.28 })
  const black = new THREE.MeshStandardMaterial({ color: 0x0c0c10, roughness: 0.35, metalness: 0.3 })
  add(shell, alu, v(0, 0.012, 0), mini)
  add(new THREE.CylinderGeometry(0.052, 0.05, 0.01, 40), black, v(0, 0.005, 0), mini) // the foot it floats on
  // logo, set into the top
  const logoCanvas = document.createElement('canvas')
  logoCanvas.width = logoCanvas.height = 128
  const lg = logoCanvas.getContext('2d')
  lg.fillStyle = '#fff'
  lg.beginPath()
  lg.moveTo(64, 42)
  lg.bezierCurveTo(48, 28, 18, 38, 20, 70)
  lg.bezierCurveTo(22, 98, 44, 118, 64, 108)
  lg.bezierCurveTo(84, 118, 106, 98, 108, 70)
  lg.bezierCurveTo(110, 38, 80, 28, 64, 42)
  lg.fill()
  lg.globalCompositeOperation = 'destination-out'
  lg.beginPath()
  lg.arc(114, 62, 20, 0, Math.PI * 2)
  lg.fill()
  lg.globalCompositeOperation = 'source-over'
  lg.beginPath()
  lg.ellipse(74, 22, 7, 15, 0.7, 0, Math.PI * 2)
  lg.fill()
  const logo = add(
    new THREE.PlaneGeometry(0.046, 0.046),
    new THREE.MeshStandardMaterial({ color: 0x3a3d45, metalness: 0.6, roughness: 0.25, alphaMap: new THREE.CanvasTexture(logoCanvas), transparent: true }),
    v(0, 0.0705, 0),
    mini,
  )
  logo.rotation.set(-Math.PI / 2, 0, Math.PI)
  // front (toward -z): two USB-C ports, headphone jack, status light
  const fz = -S / 2 - 0.0042
  for (const x of [-0.03, -0.012]) {
    const port = add(new THREE.CapsuleGeometry(0.0021, 0.0075, 4, 10), black, v(x, 0.03, fz), mini)
    port.rotation.z = Math.PI / 2
    port.scale.z = 0.3
  }
  const jack = add(new THREE.CylinderGeometry(0.0028, 0.0028, 0.002, 16), black, v(0.008, 0.03, fz), mini)
  jack.rotation.x = Math.PI / 2
  const power = add(new THREE.SphereGeometry(0.0018, 8, 8), new THREE.MeshBasicMaterial({ color: 0xffffff }), v(0.048, 0.03, fz), mini)
  // back: the black port panel
  const panel = add(new RoundedBoxGeometry(0.104, 0.026, 0.003, 3, 0.008), black, v(0, 0.034, S / 2 + 0.0035), mini)
  panel.castShadow = false

  // the cable: out of the Mac mini's back panel, along the desk, up into the monitor
  mini.updateMatrixWorld(true)
  monitor.updateMatrixWorld(true)
  const out = (g, x, y, z) => g.localToWorld(v(x, y, z))
  const deskY = 0.787
  const a0 = out(mini, 0.02, 0.034, S / 2 + 0.006)
  const a1 = out(mini, 0.02, 0.03, S / 2 + 0.05)
  const a2 = out(mini, 0.0, 0, S / 2 + 0.1).setY(deskY)
  const b2 = out(monitor, 0.16, 0, -0.14).setY(deskY)
  const b1 = out(monitor, 0.06, 0.06, -0.07)
  const b0 = out(monitor, 0.05, 0.22, -0.02)
  const mid = a2.clone().lerp(b2, 0.5).add(v(0.03, 0, 0.05)).setY(deskY)
  const cable = add(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3([a0, a1, a2, mid, b2, b1, b0], false, 'catmullrom', 0.4), 64, 0.0055, 8),
    new THREE.MeshStandardMaterial({ color: 0xf2f2f5, roughness: 0.6 }),
  )
  cable.castShadow = true

  // keyboard and mouse under his hands
  add(new RoundedBoxGeometry(0.4, 0.016, 0.13, 3, 0.006), M.laptop, v(0, 0.788, 0.48))
  add(new THREE.BoxGeometry(0.37, 0.004, 0.1), M.pot, v(0, 0.797, 0.48))
  const mouseObj = add(new THREE.SphereGeometry(0.035, 16, 12), M.pot, v(0.3, 0.79, 0.5))
  mouseObj.scale.set(0.8, 0.42, 1.25)

  const screenLight = new THREE.PointLight(0x7de3ff, 1.3, 1.8, 2)
  screenLight.position.set(-0.02, 1.1, 0.7)
  root.add(screenLight)

  /* ---- coffee ---- */
  const mug = new THREE.Group()
  mug.position.set(0.6, 0.78, 0.56)
  root.add(mug)
  add(new THREE.CylinderGeometry(0.05, 0.045, 0.11, 24), M.mug, v(0, 0.055, 0), mug)
  add(new THREE.CylinderGeometry(0.043, 0.043, 0.004, 24), M.coffee, v(0, 0.109, 0), mug)
  const handle = add(new THREE.TorusGeometry(0.03, 0.009, 8, 16, Math.PI), M.mug, v(0.05, 0.055, 0), mug)
  handle.rotation.z = -Math.PI / 2
  const steamMat = () => new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false })
  const steam = [0, 1, 2, 3].map((i) => {
    const s = add(new THREE.SphereGeometry(0.02, 10, 8), steamMat(), v(0, 0.12, 0), mug)
    s.userData.o = i / 4
    return s
  })

  /* ---- plant ---- */
  const plant = new THREE.Group()
  plant.position.set(-0.66, 0.78, 0.62)
  root.add(plant)
  add(new THREE.CylinderGeometry(0.06, 0.045, 0.1, 18), M.pot, v(0, 0.05, 0), plant)
  const leaves = [0, 1, 2, 3, 4].map((i) => {
    const leaf = add(new THREE.SphereGeometry(0.05, 12, 10), M.leaf, v(0, 0.1, 0), plant)
    leaf.scale.set(0.45, 1.9, 0.18)
    leaf.rotation.set(0.5 * Math.cos(i * 1.26), i * 1.26, 0.55 * Math.sin(i * 1.26 + 1))
    leaf.position.set(Math.sin(i * 1.26) * 0.03, 0.17, Math.cos(i * 1.26) * 0.03)
    return leaf
  })

  /* ---- code rising off the laptop ---- */
  const glyphs = ['{ }', '</>', 'def', '=>', '@Bean', 'RAG', 'embed()', 'top_k', '200', 'llama']
  const tints = ['#22d3ee', '#a78bfa', '#f472b6']
  const sprites = glyphs.map((text, i) => {
    const c = document.createElement('canvas')
    c.width = 256
    c.height = 96
    const g = c.getContext('2d')
    g.font = '600 52px ui-monospace, Menlo, monospace'
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.fillStyle = tints[i % 3]
    g.fillText(text, 128, 50)
    const tex = new THREE.CanvasTexture(c)
    tex.colorSpace = THREE.SRGBColorSpace
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, opacity: 0, depthWrite: false }))
    s.scale.set(0.3, 0.1125, 1)
    s.userData = { o: i / glyphs.length, x: -0.9 + Math.random() * 0.5, z: 0.6 + Math.random() * 0.7, sp: 0.1 + Math.random() * 0.05 }
    root.add(s)
    return s
  })

  root.traverse((o) => {
    if (o.isMesh && o !== ground && o !== ring && !o.material.transparent && o !== screen) {
      o.castShadow = true
      o.receiveShadow = true
    }
  })

  /* ---- light ---- */
  scene.add(new THREE.HemisphereLight(0xe4dcff, 0x3a2470, 1.7))
  const key = new THREE.DirectionalLight(0xfff1e0, 2.3)
  key.position.set(2.6, 3.4, 0.4)
  key.castShadow = true
  key.shadow.mapSize.set(1024, 1024)
  key.shadow.camera.left = key.shadow.camera.bottom = -2
  key.shadow.camera.right = key.shadow.camera.top = 2
  key.shadow.bias = -0.0006
  key.shadow.radius = 5
  scene.add(key)
  const rimA = new THREE.PointLight(0x8b5cf6, 14, 6)
  rimA.position.set(-2.2, 1.8, 1.6)
  scene.add(rimA)
  const rimB = new THREE.PointLight(0xec4899, 7, 5)
  rimB.position.set(-0.5, 0.8, -2)
  scene.add(rimB)

  /* ---- loop ---- */
  const mouse = { x: 0, y: 0, tx: 0, ty: 0 }
  let W = 1
  let H = 1
  let raf = 0
  let visible = true
  const t0 = performance.now()
  let last = t0

  function resize() {
    const r = canvas.getBoundingClientRect()
    W = Math.max(1, r.width)
    H = Math.max(1, r.height)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    renderer.setSize(W, H, false)
    camera.aspect = W / H
    camera.updateProjectionMatrix()
  }
  const onPointer = (e) => {
    mouse.tx = (e.clientX / window.innerWidth) * 2 - 1
    mouse.ty = (e.clientY / window.innerHeight) * 2 - 1
  }

  // drag (or arrow keys) to spin the whole scene a full 360 degrees; it coasts after you let go
  // ?spin=<radians> starts from another side (used for screenshots)
  const spin = { angle: parseFloat(new URLSearchParams(location.search).get('spin')) || 0, vel: 0, tilt: 0, dragging: false, x: 0, y: 0, idle: 0 }
  const redraw = () => reduced && draw(2.4, 1)
  function onDown(e) {
    spin.dragging = true
    spin.x = e.clientX
    spin.y = e.clientY
    spin.vel = 0
    canvas.setPointerCapture(e.pointerId)
    canvas.classList.add('is-grabbing')
  }
  function onDrag(e) {
    if (!spin.dragging) return
    const dx = e.clientX - spin.x
    const dy = e.clientY - spin.y
    spin.x = e.clientX
    spin.y = e.clientY
    spin.angle -= dx * 0.009
    spin.vel = -dx * 0.009 * 60
    spin.tilt = Math.min(0.5, Math.max(-0.28, spin.tilt + dy * 0.004))
    redraw()
  }
  function onUp(e) {
    spin.dragging = false
    spin.idle = 0
    canvas.classList.remove('is-grabbing')
    if (canvas.hasPointerCapture(e.pointerId)) canvas.releasePointerCapture(e.pointerId)
  }
  function onKey(e) {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return
    e.preventDefault()
    spin.angle += e.key === 'ArrowLeft' ? -0.26 : 0.26
    spin.idle = 0
    redraw()
  }

  function draw(t, dt) {
    mouse.x += (mouse.tx - mouse.x) * (1 - Math.pow(0.003, dt))
    mouse.y += (mouse.ty - mouse.y) * (1 - Math.pow(0.003, dt))
    if (!spin.dragging) {
      spin.angle += spin.vel * dt
      spin.vel *= Math.pow(0.04, dt)
      spin.idle += dt
    }
    const az = 1.58 + Math.sin(t * 0.25) * 0.1 + mouse.x * 0.22 + spin.angle
    const el = 0.4 - mouse.y * 0.08 + spin.tilt
    const d = 3.95
    camera.position.set(target.x + d * Math.sin(az) * Math.cos(el), target.y + d * Math.sin(el), target.z + d * Math.cos(az) * Math.cos(el))
    camera.lookAt(target)

    // typing: the two forearms tap out of step with each other
    arms[0].inner.rotation.x = Math.sin(t * 19) * 0.035 + Math.sin(t * 7.3) * 0.02
    arms[1].inner.rotation.x = Math.sin(t * 23 + 1) * 0.035 + Math.sin(t * 5.9) * 0.02
    arms[0].inner.rotation.z = Math.sin(t * 2.1) * 0.06
    arms[1].inner.rotation.z = Math.sin(t * 1.7 + 2) * 0.06
    // nodding along to whatever is in the headphones
    head.rotation.set(0.06 + Math.sin(t * 4.2) * 0.03, 0.22 + Math.sin(t * 0.6) * 0.08, Math.sin(t * 2.1) * 0.03)
    torso.scale.y = 1 + Math.sin(t * 1.6) * 0.008
    const blink = t % 3.8 < 0.12 ? 0.1 : 1
    for (const e of eyes) e.scale.y = blink
    paintCode(reduced ? codeTotal : Math.floor((t * 16) % (codeTotal + 50)))
    screenLight.intensity = 1.2 + Math.sin(t * 9) * 0.08 + Math.sin(t * 2.3) * 0.12
    ring.material.opacity = 0.4 + Math.sin(t * 1.4) * 0.15
    leaves.forEach((l, i) => (l.rotation.z = 0.55 * Math.sin(i * 1.26 + 1) + Math.sin(t * 0.9 + i) * 0.04))

    for (const s of steam) {
      const f = (t * 0.32 + s.userData.o) % 1
      s.position.set(Math.sin(f * 6 + s.userData.o * 9) * 0.02, 0.12 + f * 0.3, 0)
      s.scale.setScalar(0.5 + f * 1.1)
      s.material.opacity = Math.sin(f * Math.PI) * 0.16
    }
    for (const s of sprites) {
      const u = s.userData
      const f = (t * u.sp + u.o) % 1
      s.position.set(u.x + Math.sin(f * 5 + u.o * 20) * 0.06, 1.42 + f * 0.8, u.z)
      s.material.opacity = Math.sin(f * Math.PI) * 0.95
      s.scale.setScalar(1)
      s.scale.set(0.3 * (0.7 + f * 0.5), 0.1125 * (0.7 + f * 0.5), 1)
    }
    renderer.render(scene, camera)
  }

  function frame(now) {
    raf = requestAnimationFrame(frame)
    const dt = Math.min(0.05, (now - last) / 1000)
    last = now
    if (visible) draw((now - t0) / 1000, dt)
  }

  resize()
  const ro = new ResizeObserver(() => {
    resize()
    if (reduced) draw(2.4, 1)
  })
  ro.observe(canvas)
  const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting))
  io.observe(canvas)
  canvas.addEventListener('pointerdown', onDown)
  canvas.addEventListener('pointermove', onDrag)
  canvas.addEventListener('pointerup', onUp)
  canvas.addEventListener('pointercancel', onUp)
  canvas.addEventListener('keydown', onKey)
  if (reduced) draw(2.4, 1)
  else {
    window.addEventListener('pointermove', onPointer, { passive: true })
    raf = requestAnimationFrame(frame)
  }

  return () => {
    cancelAnimationFrame(raf)
    ro.disconnect()
    io.disconnect()
    window.removeEventListener('pointermove', onPointer)
    canvas.removeEventListener('pointerdown', onDown)
    canvas.removeEventListener('pointermove', onDrag)
    canvas.removeEventListener('pointerup', onUp)
    canvas.removeEventListener('pointercancel', onUp)
    canvas.removeEventListener('keydown', onKey)
    scene.traverse((o) => {
      o.geometry?.dispose()
      if (o.material) {
        o.material.map?.dispose()
        o.material.dispose()
      }
    })
    renderer.dispose()
  }
}
