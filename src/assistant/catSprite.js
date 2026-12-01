// An original pixel-art cat, drawn in code: each pose is rasterised onto a
// 32x24 grid from a few shapes, then outlined, like a hand-made sprite sheet.

export const SW = 32
export const SH = 24

const FUR = 1
const SHADE = 2
const WHITE = 3
const EYE = 4
const PINK = 5
const LINE = 6
const RED = 7
const COLORS = [
  null,
  [244, 164, 84],
  [205, 116, 48],
  [255, 247, 236],
  [38, 24, 30],
  [248, 150, 176],
  [58, 32, 22],
  [214, 48, 84],
]

function sprite(draw) {
  const g = new Uint8Array(SW * SH)
  const px = (x, y, c) => {
    x = Math.round(x)
    y = Math.round(y)
    if (x >= 1 && x < SW - 1 && y >= 1 && y < SH) g[y * SW + x] = c
  }
  const api = {
    px,
    rect(x, y, w, h, c) {
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c)
    },
    ellipse(cx, cy, rx, ry, c) {
      for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
        for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++)
          if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c)
    },
    line(pts, c, t = 2) {
      for (let k = 0; k < pts.length - 1; k++) {
        const [x0, y0] = pts[k]
        const [x1, y1] = pts[k + 1]
        const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 2 || 1
        for (let i = 0; i <= n; i++) {
          const x = x0 + ((x1 - x0) * i) / n
          const y = y0 + ((y1 - y0) * i) / n
          for (let a = 0; a < t; a++) for (let b = 0; b < t; b++) px(x + a, y + b, c)
        }
      }
    },
    tri(a, b, d, c) {
      const minX = Math.min(a[0], b[0], d[0])
      const maxX = Math.max(a[0], b[0], d[0])
      const minY = Math.min(a[1], b[1], d[1])
      const maxY = Math.max(a[1], b[1], d[1])
      const e = (p, q, x, y) => (q[0] - p[0]) * (y - p[1]) - (q[1] - p[1]) * (x - p[0])
      for (let y = minY; y <= maxY; y++)
        for (let x = minX; x <= maxX; x++) {
          const w0 = e(a, b, x, y)
          const w1 = e(b, d, x, y)
          const w2 = e(d, a, x, y)
          if ((w0 >= 0 && w1 >= 0 && w2 >= 0) || (w0 <= 0 && w1 <= 0 && w2 <= 0)) px(x, y, c)
        }
    },
  }
  draw(api)
  // outline: any empty pixel touching the cat becomes line colour
  const out = new Uint8Array(g)
  for (let y = 0; y < SH; y++)
    for (let x = 0; x < SW; x++) {
      if (g[y * SW + x]) continue
      const near = (x > 0 && g[y * SW + x - 1]) || (x < SW - 1 && g[y * SW + x + 1]) || (y > 0 && g[(y - 1) * SW + x]) || (y < SH - 1 && g[(y + 1) * SW + x])
      if (near && near !== LINE) out[y * SW + x] = LINE
    }
  const img = new ImageData(SW, SH)
  for (let i = 0; i < out.length; i++) {
    const c = COLORS[out[i]]
    if (!c) continue
    img.data.set([c[0], c[1], c[2], 255], i * 4)
  }
  return img
}

// side-on head, facing right
function head(s, x, y, { blink, open } = {}) {
  s.tri([x - 4, y - 3], [x - 3, y - 8], [x, y - 4], FUR)
  s.tri([x + 1, y - 4], [x + 4, y - 8], [x + 5, y - 3], FUR)
  s.ellipse(x, y, 5.4, 4.6, FUR)
  s.px(x - 3, y - 5, PINK)
  s.px(x + 3, y - 5, PINK)
  s.rect(x - 1, y + 2, 4, 2, WHITE)
  s.rect(x, y + 4, 2, 1, WHITE)
  if (blink) {
    s.rect(x - 2, y, 2, 1, EYE)
    s.rect(x + 3, y, 2, 1, EYE)
  } else {
    s.rect(x - 1, y - 1, 1, 2, EYE)
    s.rect(x + 3, y - 1, 1, 2, EYE)
  }
  s.px(x + 1, y + 2, PINK)
  if (open) s.rect(x + 1, y + 3, 1, 2, RED)
}

function standing(s, { bob = 0, legs, tail = 0, stretch = 0, paw }) {
  const y = bob
  s.line([[7, 13 + y], [4, 10 + y], [3 + tail, 5 + y]], FUR)
  // far legs
  for (const l of legs.far) s.line(l, SHADE)
  s.ellipse(14, 14 + y, 8.4 + stretch, 4.4, FUR)
  s.rect(10, 10 + y, 1, 3, SHADE)
  s.rect(13, 10 + y, 1, 3, SHADE)
  s.rect(16, 10 + y, 1, 3, SHADE)
  s.ellipse(20, 16 + y, 2, 2, WHITE)
  for (const l of legs.near) s.line(l, FUR)
  if (paw) s.line(paw, FUR)
  for (const l of [...legs.near, ...(paw ? [paw] : [])]) {
    const [fx, fy] = l[l.length - 1]
    s.rect(fx, fy, 2, 2, WHITE)
  }
  head(s, 24 + stretch, 9 + y)
}

const leg = (x, dx, lift = 0) => [[x, 17], [x + dx, 21 - lift]]

const walk = [0, 1, 2, 3].map((f) => {
  const dx = [2, 0, -2, 0][f]
  const lift = f % 2
  return sprite((s) =>
    standing(s, {
      bob: f % 2 ? -1 : 0,
      tail: f < 2 ? 0 : 1,
      legs: {
        far: [leg(7, dx, f === 3 ? 1 : 0), leg(17, -dx, f === 1 ? 1 : 0)],
        near: [leg(10, -dx, f === 1 ? lift : 0), leg(20, dx, f === 3 ? lift : 0)],
      },
    }),
  )
})

const run = [
  // stretched out
  sprite((s) =>
    standing(s, {
      bob: -1,
      stretch: 1,
      tail: -1,
      legs: { far: [[[8, 16], [4, 19]], [[19, 16], [24, 20]]], near: [[[10, 16], [6, 20]], [[21, 16], [26, 19]]] },
    }),
  ),
  // gathered under
  sprite((s) =>
    standing(s, {
      bob: -2,
      tail: 1,
      legs: { far: [[[9, 16], [13, 20]], [[18, 16], [15, 20]]], near: [[[11, 16], [15, 21]], [[20, 16], [17, 21]]] },
    }),
  ),
]

const swipe = [0, 1].map((f) =>
  sprite((s) =>
    standing(s, {
      legs: { far: [leg(7, 0), leg(17, 0)], near: [leg(10, 0)] },
      paw: f ? [[21, 16], [27, 15]] : [[21, 16], [26, 19]],
    }),
  ),
)

function sitting({ blink, open, tail = 0 }) {
  return sprite((s) => {
    s.line([[10, 21], [6, 21], [4, 19 - tail], [5, 16 - tail]], FUR)
    s.ellipse(15, 17, 6, 6, FUR)
    s.rect(9, 12, 1, 1, 0)
    s.rect(10, 15, 2, 1, SHADE)
    s.rect(10, 18, 2, 1, SHADE)
    s.ellipse(15.5, 17, 2.4, 3.6, WHITE)
    s.rect(13, 20, 2, 3, WHITE)
    s.rect(16, 20, 2, 3, WHITE)
    s.px(15, 21, LINE)
    s.px(15, 22, LINE)
    head(s, 15, 8, { blink, open })
  })
}
const sit = [sitting({}), sitting({ tail: 1 })]
const sitBlink = sitting({ blink: true })
const meow = [sitting({ open: true, tail: 1 }), sitting({ blink: true })]

const sleep = [0, 1].map((f) =>
  sprite((s) => {
    s.ellipse(15, 19 - f * 0.5, 10, 3.6 + f * 0.6, FUR)
    s.rect(11, 15 - f, 1, 3, SHADE)
    s.rect(14, 15 - f, 1, 3, SHADE)
    s.rect(17, 15 - f, 1, 3, SHADE)
    s.line([[5, 20], [7, 22], [15, 22]], SHADE)
    s.tri([20, 16], [21, 13], [23, 15], FUR)
    s.tri([24, 15], [26, 13], [27, 16], FUR)
    s.ellipse(23.5, 19, 4.4, 3.6, FUR)
    s.rect(21, 19, 2, 1, EYE)
    s.rect(25, 19, 2, 1, EYE)
    s.px(24, 20, PINK)
    s.rect(23, 21, 3, 1, WHITE)
  }),
)

export const frames = { walk, run, swipe, sit, sitBlink, meow, sleep }
