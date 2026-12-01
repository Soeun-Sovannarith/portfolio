import { useEffect, useRef, useState } from 'react'
import { ask, suggestions } from './brain.js'
import { frames, SW, SH } from './catSprite.js'

// Bit: the assistant as a cat that lives along the bottom edge of the page.
// It walks, runs, sits, meows, sleeps, chases a ball of yarn, and now and then
// climbs a wall and backflips off it. Click it and
// it sits down and takes a question.

const WIDTH = 96
const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
const thinking = (on) => window.dispatchEvent(new CustomEvent('assistant-thinking', { detail: on }))

// a short, quiet synthesized meow; only ever played on a click
let audio
function meowSound() {
  try {
    audio ||= new (window.AudioContext || window.webkitAudioContext)()
    const t = audio.currentTime
    const osc = audio.createOscillator()
    const filter = audio.createBiquadFilter()
    const gain = audio.createGain()
    osc.type = 'sawtooth'
    osc.frequency.setValueAtTime(620, t)
    osc.frequency.linearRampToValueAtTime(980, t + 0.12)
    osc.frequency.exponentialRampToValueAtTime(520, t + 0.48)
    filter.type = 'bandpass'
    filter.frequency.setValueAtTime(1100, t)
    filter.frequency.linearRampToValueAtTime(1900, t + 0.15)
    filter.frequency.linearRampToValueAtTime(900, t + 0.48)
    filter.Q.value = 3
    gain.gain.setValueAtTime(0.0001, t)
    gain.gain.exponentialRampToValueAtTime(0.07, t + 0.05)
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.5)
    osc.connect(filter).connect(gain).connect(audio.destination)
    osc.start(t)
    osc.stop(t + 0.52)
  } catch {}
}

export default function Pet() {
  const root = useRef(null)
  const yarn = useRef(null)
  const sprite = useRef(null)
  const button = useRef(null)
  const input = useRef(null)
  const timer = useRef(0)
  const sim = useRef({ x: 0, tx: 0, state: 'sit', t: 2, hold: false, hop: 0, bx: 0, btx: 0, kicks: 0, last: '', swipe: 0, wall: 1, phase: '', cy: 0, h0: 0, u: 0, x0: 0, rot: 0 })
  const [open, setOpen] = useState(false)
  const [place, setPlace] = useState({ dx: 0, max: 400, width: 352 })
  const [value, setValue] = useState('')
  const [busy, setBusy] = useState(false)
  const [reply, setReply] = useState(null)
  const [greeted, setGreeted] = useState(false)

  useEffect(() => {
    const s = sim.current
    const el = root.current
    const ball = yarn.current
    const ctx = sprite.current.getContext('2d')
    let clock = 0
    const still = reducedMotion() || new URLSearchParams(location.search).has('still')
    const forced = new URLSearchParams(location.search).get('cat')
    let W = window.innerWidth
    const maxX = () => W - WIDTH - 8
    const anywhere = () => 8 + Math.random() * (maxX() - 8)
    s.x = maxX() - 16
    el.dataset.state = 'sit'

    function enter(state) {
      s.state = state
      if (state === 'walk' || state === 'run') s.tx = anywhere()
      if (state === 'sit') s.t = 3 + Math.random() * 4
      if (state === 'meow') s.t = 1.7
      if (state === 'sleep') s.t = 9 + Math.random() * 7
      if (state === 'climb') {
        // head for whichever wall is nearer, climb it, then backflip off
        s.wall = s.x + WIDTH / 2 > W / 2 ? 1 : -1
        s.phase = 'approach'
        s.cy = 0
        s.h0 = Math.min(window.innerHeight * 0.5, 380)
      }
      if (state === 'play') {
        s.kicks = 0
        s.bx = s.x + WIDTH / 2
        s.btx = anywhere() + WIDTH / 2
      }
    }
    function next() {
      // what a cat does next; it never naps twice in a row
      const menu = [
        ['walk', 34],
        ['run', 14],
        ['sit', 18],
        ['meow', 10],
        ['play', 14],
        ['climb', s.last === 'climb' ? 0 : 13],
        ['sleep', s.last === 'sleep' ? 0 : 10],
      ]
      let r = Math.random() * menu.reduce((a, m) => a + m[1], 0)
      const pick = menu.find((m) => (r -= m[1]) < 0) || menu[0]
      s.last = s.state
      enter(pick[0])
    }
    function go(target, speed, dt) {
      const d = target - s.x
      if (Math.abs(d) < 3) return true
      el.style.setProperty('--face', d < 0 ? -1 : 1)
      s.x += Math.sign(d) * Math.min(Math.abs(d), speed * dt)
      return false
    }

    let raf = 0
    let last = performance.now()
    const frame = (now) => {
      raf = requestAnimationFrame(frame)
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      let shown = s.state
      // ?still&cat=<state> holds one pose (used for screenshots)
      const onWall = s.state === 'climb' && s.phase !== 'approach'
      if (still && forced === 'climb') {
        s.wall = 1
        s.cy = 220
        s.rot = -90
        shown = 'walk'
      } else if (s.hold || still) shown = onWall ? 'walk' : (still && forced) || 'sit'
      else if (s.state === 'climb') {
        if (s.phase === 'approach') {
          shown = 'run'
          if (go(s.wall > 0 ? maxX() : 8, 230, dt)) {
            s.phase = 'up'
            el.style.setProperty('--face', s.wall)
          }
        } else if (s.phase === 'up') {
          // paws on the wall, head up
          shown = 'walk'
          s.rot = s.wall * -90
          s.cy += 95 * dt
          if (s.cy >= s.h0) {
            s.phase = 'flip'
            s.u = 0
            s.x0 = s.x
          }
        } else {
          // push off and turn over backwards, landing on all fours
          shown = 'flip'
          s.u += dt / 0.95
          const u = Math.min(1, s.u)
          s.x = s.x0 - s.wall * 230 * u
          s.cy = s.h0 * (1 - u * u) + 70 * Math.sin(Math.PI * u)
          s.rot = s.wall * (-90 - 270 * u)
          if (s.u >= 1) {
            s.cy = 0
            s.rot = 0
            s.hop = 0.5
            s.last = 'climb'
            enter('meow')
            shown = 'meow'
          }
        }
      }
      else if (s.state === 'walk') go(s.tx, 55, dt) && next()
      else if (s.state === 'run') go(s.tx, 210, dt) && next()
      else if (s.state === 'play') {
        // the yarn rolls to a new spot; the cat chases and bats it
        s.bx += (s.btx - s.bx) * (1 - Math.pow(0.02, dt))
        if (go(s.bx - WIDTH / 2, 230, dt) && Math.abs(s.btx - s.bx) < 40) {
          s.kicks += 1
          s.hop = 1
          s.swipe = 0.45
          if (s.kicks >= 4) next()
          else s.btx = anywhere() + WIDTH / 2
        }
      } else {
        s.t -= dt
        if (s.t <= 0) next()
      }
      s.x = Math.min(maxX(), Math.max(8, s.x))
      s.hop = Math.max(0, s.hop - dt * 2.6)
      el.dataset.state = shown === 'play' || shown === 'flip' ? 'run' : shown

      // pick the sprite frame for this moment
      clock += dt
      s.swipe = Math.max(0, s.swipe - dt)
      let set = frames.sit
      let fps = 1.6
      if (shown === 'walk') [set, fps] = [frames.walk, 8]
      else if (shown === 'run') [set, fps] = [frames.run, 9]
      else if (shown === 'flip') [set, fps] = [[frames.run[1]], 1]
      else if (shown === 'play') [set, fps] = s.swipe > 0 ? [frames.swipe, 8] : [frames.run, 9]
      else if (shown === 'meow') [set, fps] = [frames.meow, 2.4]
      else if (shown === 'sleep') [set, fps] = [frames.sleep, 0.8]
      let img = set[Math.floor(clock * fps) % set.length]
      if (shown === 'sit' && clock % 3.4 < 0.16) img = frames.sitBlink
      if (el.classList.contains('is-thinking')) img = frames.meow[Math.floor(clock * 5) % 2]
      ctx.putImageData(img, 0, 0)
      // on the wall the sprite is turned on its side, so nudge it until its paws touch the edge
      const side = Math.abs(Math.sin((s.rot * Math.PI) / 180))
      const lift = Math.sin(s.hop * Math.PI) * 22 + s.cy + side * 12
      el.style.transform = `translate(${s.x + s.wall * 18 * side * (s.phase === 'up' ? 1 : 0)}px, ${-lift}px)`
      el.style.setProperty('--rot', `${s.rot}deg`)
      const playing = s.state === 'play' && !s.hold && !still
      ball.style.opacity = playing ? 1 : 0
      ball.style.transform = `translateX(${s.bx - 11}px) rotate(${s.bx * 4}deg)`
    }
    const onResize = () => {
      W = window.innerWidth
      s.tx = Math.min(s.tx, maxX())
    }
    raf = requestAnimationFrame(frame)
    window.addEventListener('resize', onResize)
    const hello = setTimeout(() => setGreeted(true), 9000)
    return () => {
      cancelAnimationFrame(raf)
      clearTimeout(hello)
      clearInterval(timer.current)
      window.removeEventListener('resize', onResize)
    }
  }, [])

  function show() {
    const s = sim.current
    const W = window.innerWidth
    const width = Math.min(352, W - 24)
    setPlace({
      width,
      dx: Math.min(W - 12 - width - s.x, Math.max(12 - s.x, WIDTH / 2 - width / 2)),
      max: Math.max(220, window.innerHeight - 130),
    })
    // if it was up the wall, it drops back to the floor to listen
    if (s.state === 'climb') {
      s.state = 'sit'
      s.t = 3
    }
    s.cy = 0
    s.rot = 0
    s.hold = true
    setGreeted(true)
    setOpen(true)
  }
  function hide(refocus) {
    setOpen(false)
    sim.current.hold = false
    if (refocus) button.current?.focus()
  }

  useEffect(() => {
    if (open) input.current?.focus()
  }, [open])

  // the hero button calls the cat over
  useEffect(() => {
    const call = () => show()
    window.addEventListener('pet-open', call)
    // ?pet=open shows the bubble straight away (used for screenshots)
    if (new URLSearchParams(location.search).get('pet') === 'open') setTimeout(call, 50)
    return () => window.removeEventListener('pet-open', call)
  }, [])

  // click anywhere else to let it go
  useEffect(() => {
    if (!open) return
    const away = (e) => {
      if (!root.current.contains(e.target) && !e.target.closest('[data-calls-pet]')) hide(false)
    }
    document.addEventListener('pointerdown', away)
    return () => document.removeEventListener('pointerdown', away)
  }, [open])

  function send(text) {
    const question = text.trim()
    if (!question || busy) return
    const r = ask(question)
    setValue('')
    setBusy(true)
    thinking(true)
    const words = r.a.split(' ')
    const finish = () => {
      clearInterval(timer.current)
      setReply({ q: question, text: r.a, link: r.link, done: true })
      setBusy(false)
      thinking(false)
    }
    if (reducedMotion()) return finish()
    let n = 0
    setReply({ q: question, text: '', done: false })
    timer.current = setInterval(() => {
      n += 1
      if (n >= words.length) return finish()
      setReply({ q: question, text: words.slice(0, n).join(' '), done: false })
    }, 34)
  }

  return (
    <>
      <span ref={yarn} className="yarn" aria-hidden="true" />
      <div
        ref={root}
        className={`pet ${open ? 'is-open' : ''} ${busy ? 'is-thinking' : ''}`}
        onPointerEnter={() => (sim.current.hold = true)}
        onPointerLeave={() => !open && (sim.current.hold = false)}
        onFocus={() => (sim.current.hold = true)}
        onBlur={(e) => !open && !root.current.contains(e.relatedTarget) && (sim.current.hold = false)}
        onKeyDown={(e) => e.key === 'Escape' && open && hide(true)}
      >
        <button
          type="button"
          ref={button}
          className="creature"
          aria-label="Bit, Rith’s cat. Ask a question."
          aria-expanded={open}
          onClick={() => {
            if (open) return hide(false)
            meowSound()
            show()
          }}
        >
          <canvas ref={sprite} className="sprite" width={SW} height={SH} aria-hidden="true" />
          <span className="zzz" aria-hidden="true">
            <i>z</i>
            <i>z</i>
            <i>z</i>
          </span>
          <span className="meow" aria-hidden="true">
            Meow!
          </span>
          {!greeted && !open && <span className="greet">Meow. Click me and ask about Rith.</span>}
        </button>

        <div
          className="bubble above"
          role="dialog"
          aria-label="Ask Bit about Rith"
          inert={!open}
          style={{ width: place.width, left: place.dx, maxHeight: place.max }}
        >
          <div className="said" aria-live="polite">
            {reply ? (
              <>
                <p className="asked">{reply.q}</p>
                <p>
                  {reply.text}
                  {!reply.done && <span className="caret" aria-hidden="true" />}
                </p>
                {reply.done && reply.link && <a href={reply.link[1]}>{reply.link[0]}</a>}
              </>
            ) : (
              <p>
                Meow. I’m Bit. Ask me about Rith: his projects, his stack, or how to reach him. I match your question
                to notes from his GitHub. I’m not a language model.
              </p>
            )}
          </div>
          <div className="chips">
            {suggestions.map((q) => (
              <button type="button" key={q} onClick={() => send(q)} disabled={busy}>
                {q}
              </button>
            ))}
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault()
              send(value)
            }}
          >
            <label className="sr" htmlFor="ask">
              Your question
            </label>
            <input
              id="ask"
              ref={input}
              value={value}
              onChange={(e) => setValue(e.target.value)}
              placeholder="Ask Bit a question"
              autoComplete="off"
              maxLength={200}
            />
            <button type="submit" disabled={busy || !value.trim()}>
              Ask
            </button>
          </form>
        </div>
      </div>
    </>
  )
}
