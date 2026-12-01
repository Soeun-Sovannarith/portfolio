import { useEffect, useRef, useState } from 'react'
import { createDev } from './stage/dev3d.js'

// Hero: a 3D developer typing at his desk (see stage/dev3d.js), with the code
// he writes appearing in the editor floating beside him. Two real-shaped snippets alternate: a RAG answer
// function in Python and a Spring controller in Java.

const K = 'k' // keyword
const F = 'f' // function or type
const S = 's' // string
const C = 'c' // comment
const N = '' // plain

const files = [
  {
    name: 'rag.py',
    lines: [
      [[C, '# answer from my own documents, offline']],
      [[K, 'def '], [F, 'answer'], [N, '(question):']],
      [[N, '    q = '], [F, 'embed'], [N, '(question)']],
      [[N, '    chunks = store.'], [F, 'search'], [N, '(q, top_k='], [S, '3'], [N, ')']],
      [[N, '    prompt = '], [F, 'build'], [N, '(question, chunks)']],
      [[K, '    return '], [N, 'ollama.'], [F, 'chat'], [N, '('], [S, '"llama3.2"'], [N, ', prompt)']],
    ],
  },
  {
    name: 'OrderController.java',
    lines: [
      [[F, '@RestController']],
      [[K, 'class '], [F, 'OrderController'], [N, ' {']],
      [[N, '  '], [F, '@PostMapping'], [N, '('], [S, '"/orders"'], [N, ')']],
      [[N, '  '], [F, 'Order'], [N, ' create('], [F, '@RequestBody'], [N, ' NewOrder o) {']],
      [[K, '    return '], [N, 'orders.'], [F, 'place'], [N, '(o);']],
      [[N, '  }']],
      [[N, '}']],
    ],
  },
]

const lengths = files.map((f) => f.lines.reduce((n, l) => n + l.reduce((m, [, t]) => m + t.length, 0) + 1, 0))

function Editor() {
  const [file, setFile] = useState(0)
  const [typed, setTyped] = useState(0)

  useEffect(() => {
    const still =
      window.matchMedia('(prefers-reduced-motion: reduce)').matches || new URLSearchParams(location.search).has('still')
    if (still) return setTyped(lengths[0])
    let n = 0
    let f = 0
    let pause = 0
    const id = setInterval(() => {
      if (pause > 0) {
        pause -= 1
        if (pause === 0) {
          f = (f + 1) % files.length
          n = 0
          setFile(f)
          setTyped(0)
        }
        return
      }
      n += 1
      setTyped(n)
      if (n >= lengths[f]) pause = 40
    }, 55)
    return () => clearInterval(id)
  }, [])

  let left = typed
  const done = typed >= lengths[file]
  return (
    <div className="editor" aria-hidden="true">
      <div className="editor-bar">
        <i />
        <i />
        <i />
        <span>{files[file].name}</span>
      </div>
      <pre>
        {files[file].lines.map((line, li) => {
          if (left <= 0) return <div key={li}> </div>
          const out = []
          let last = false
          for (const [cls, text] of line) {
            if (left <= 0) break
            const shown = text.slice(0, left)
            left -= text.length
            out.push(
              <span key={out.length} className={cls}>
                {shown}
              </span>,
            )
          }
          if (left <= 0) last = true
          left -= 1
          return (
            <div key={li}>
              {out}
              {last && !done && <b className="cursor" />}
            </div>
          )
        })}
      </pre>
    </div>
  )
}

export default function Coder() {
  const canvas = useRef(null)
  useEffect(() => {
    const reduced =
      window.matchMedia('(prefers-reduced-motion: reduce)').matches || new URLSearchParams(location.search).has('still')
    return createDev(canvas.current, { reduced }) || undefined
  }, [])
  return (
    <div className="coder">
      <canvas
        ref={canvas}
        className="dev3d"
        role="img"
        tabIndex={0}
        aria-label="3D scene of a developer in headphones typing at a monitor and Mac mini, with a mug of coffee steaming beside him. Drag, or use the left and right arrow keys, to spin it."
      />
      <Editor />
      <span className="chip c1" aria-hidden="true">llama3.2 · local</span>
      <span className="chip c2" aria-hidden="true">201 Created</span>
      <span className="chip c3" aria-hidden="true">top_k = 3</span>
      <span className="spin-hint" aria-hidden="true">
        <svg viewBox="0 0 24 24" width="16" height="16">
          <path d="M4 12a8 8 0 0 1 14-5.3M20 4v4h-4M20 12a8 8 0 0 1-14 5.3M4 20v-4h4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        Drag to spin
      </span>
    </div>
  )
}
