import { useEffect, useMemo, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { createStage } from './stage/stage.js'
import Pet from './assistant/Pet.jsx'
import Flows from './Flows.jsx'
import Tech from './Tech.jsx'
import Coder from './Coder.jsx'
import { skills, webblock, work, GITHUB, EMAIL, repo } from './data/content.js'
import repos from './data/repos.json'

function Stage() {
  const canvas = useRef(null)
  useEffect(() => {
    // ?still settles everything at once; ?still=<id> also jumps to that element (used for screenshots)
    const param = new URLSearchParams(location.search)
    const still = param.has('still')
    const reduced = still || window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (still) {
      document.documentElement.classList.add('still')
      const el = param.get('still') && document.getElementById(param.get('still'))
      if (el) document.body.style.marginTop = `${-el.offsetTop}px`
    }
    const dispose = createStage(canvas.current, { reduced })
    document.documentElement.classList.add(dispose ? 'gl' : 'no-gl')
    return () => {
      document.documentElement.classList.remove('gl', 'no-gl')
      dispose?.()
    }
  }, [])
  return <canvas ref={canvas} className="stage" aria-hidden="true" />
}

function ThemeToggle() {
  const [light, setLight] = useState(() => document.documentElement.dataset.theme === 'light')
  function toggle(e) {
    const next = !light
    const apply = (instant) => {
      document.documentElement.dataset.theme = next ? 'light' : 'dark'
      document.querySelector('meta[name="theme-color"]')?.setAttribute('content', next ? '#f5f4fb' : '#06060b')
      window.dispatchEvent(new CustomEvent('theme-change', { detail: { light: next, instant } }))
      setLight(next)
      try {
        localStorage.setItem('theme', next ? 'light' : 'dark')
      } catch {}
    }
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!document.startViewTransition || reduced) return apply(reduced)
    // the new theme opens as a circle from the button
    const r = e.currentTarget.getBoundingClientRect()
    const x = r.left + r.width / 2
    const y = r.top + r.height / 2
    const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))
    document.startViewTransition(() => flushSync(() => apply(true))).ready.then(() => {
      document.documentElement.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
        { duration: 900, easing: 'cubic-bezier(0.65, 0, 0.35, 1)', pseudoElement: '::view-transition-new(root)' },
      )
    })
  }
  return (
    <button type="button" className="theme" onClick={toggle} aria-label={light ? 'Switch to dark mode' : 'Switch to light mode'}>
      <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
        <mask id="moon-bite">
          <rect width="24" height="24" fill="#fff" />
          <circle className="mask-moon" cx="17" cy="7" r="5" fill="#000" />
        </mask>
        <circle className="core" cx="12" cy="12" r="4.5" fill="currentColor" mask="url(#moon-bite)" />
        <g className="rays" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
          <path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3 7 7M17 17l1.7 1.7M18.7 5.3 17 7M7 17l-1.7 1.7" />
        </g>
      </svg>
    </button>
  )
}

const Arrow = () => (
  <svg className="arrow" viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
    <path d="M4 12 12 4M5.5 4H12v6.5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

const Spark = () => (
  <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
    <path d="M8 1.5 9.6 6.4 14.5 8 9.6 9.6 8 14.5 6.4 9.6 1.5 8 6.4 6.4Z" fill="currentColor" />
  </svg>
)

function RepoIndex() {
  const groups = useMemo(() => {
    const m = new Map()
    for (const r of repos) {
      if (!m.has(r.l)) m.set(r.l, [])
      m.get(r.l).push(r)
    }
    const big = []
    const rest = []
    for (const [lang, list] of m) {
      if (lang !== 'Other' && list.length >= 3) big.push([lang, list])
      else rest.push(...list)
    }
    big.sort((a, b) => b[1].length - a[1].length)
    return [...big, ['Everything else', rest]]
  }, [])
  const [active, setActive] = useState(null)

  return (
    <div className="index">
      <dl className="langs">
        {groups.map(([lang, list]) => (
          <div key={lang}>
            <dt>{lang}</dt>
            <dd>
              <span className="count">{list.length}</span>
              <ul>
                {list.map((r) => (
                  <li key={r.n}>
                    <a
                      href={repo(r.n)}
                      aria-label={`${r.n.replace(/_/g, ' ')}, last pushed ${r.y}`}
                      onPointerEnter={() => setActive(r)}
                      onFocus={() => setActive(r)}
                    />
                  </li>
                ))}
              </ul>
            </dd>
          </div>
        ))}
      </dl>
      <p className="readout" aria-hidden="true">
        {active ? (
          <>
            <strong>{active.n}</strong>
            <span>
              {active.l === 'Other' ? 'No main language' : active.l}, last pushed {active.y}
            </span>
          </>
        ) : (
          <span>Each dot is a repository. Point at one to read it, click to open it.</span>
        )}
      </p>
    </div>
  )
}

export default function App() {
  const callPet = () => window.dispatchEvent(new Event('pet-open'))

  return (
    <>
      <Stage />
      <a className="skip" href="#main">
        Skip to content
      </a>
      <header className="top">
        <a className="mark" href="#top">
          Rith
        </a>
        <div className="right">
          <nav aria-label="Sections">
            <a href="#skills">Skills</a>
            <a href="#work">Work</a>
            <a href="#repos">Repositories</a>
            <a href="#contact">Contact</a>
          </nav>
          <ThemeToggle />
        </div>
      </header>

      <main id="main">
        <section className="hero" id="top">
          <div className="hero-copy">
            <div className="portrait-wrap">
              <span className="halo" aria-hidden="true" />
              <span className="ring dashed" aria-hidden="true" />
              <span className="ring arc" aria-hidden="true" />
              <span className="ring orbit" aria-hidden="true">
                <i />
                <i />
              </span>
              <img className="portrait" src={`${import.meta.env.BASE_URL}rith-portrait.jpg`} width="640" height="640" alt="Portrait of Soeun Sovannarith" />
              <span className="status">
                <i aria-hidden="true" /> Open to collaborate
              </span>
            </div>
            <h1>
              <span>Soeun</span> <span className="shine">Sovannarith</span>
            </h1>
            <p className="lede">
              I build resilient microservice backends and integrate local LLMs with RAG
            </p>
            <div className="actions">
              <button type="button" className="btn primary" data-calls-pet onClick={callPet}>
                <Spark /> Ask my cat
              </button>
              <a className="btn" href="#work">
                See the work
              </a>
              <a className="plain" href={GITHUB}>
                GitHub <Arrow />
              </a>
            </div>
            <p className="where">Phnom Penh, Cambodia</p>
          </div>
          <Coder />
        </section>

        <section className="skills" id="skills">
          <h2>AI and backend, in depth</h2>
          <p className="intro">
            Local language models, retrieval, agents, and the Spring services that put them in front of people. Every
            line below links to the repository where I used it.
          </p>
          {skills.map((g) => (
            <article className={`skill ${g.key}`} key={g.key} id={`skill-${g.key}`}>
              <div className="skill-head">
                <h3>{g.title}</h3>
                <p>{g.lead}</p>
                <Tech items={g.tools} />
              </div>
              <ul className="skill-list">
                {g.items.map(([name, body, r]) => (
                  <li key={name}>
                    <a href={repo(r)}>
                      <h4>{name}</h4>
                      <p>{body}</p>
                      <span className="src">
                        {r} <Arrow />
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </article>
          ))}
          <Flows />
        </section>

        <section className="work" id="work">
          <div className="feature">
            <div className="feature-copy">
              <h2>WebBlock</h2>
              <p className="intro">
                A website builder for small businesses: pick a template, add your details, publish in minutes. No
                agency needed.
              </p>
              <p>
                Behind that page my team runs nine services behind one gateway: users, AI code generation, projects,
                provisioning, payments and notifications, with discovery and config alongside. I own the AI
                code-generation service, written in Python on FastAPI, and built the harness that decides how each
                generated change is applied, checked and deployed.
              </p>
              <div className="actions">
                <a className="btn primary" href={webblock.live}>
                  Open the live site <Arrow />
                </a>
                {webblock.links.map(([label, name]) => (
                  <a className="plain" href={repo(name)} key={name}>
                    {label} <Arrow />
                  </a>
                ))}
              </div>
            </div>
            <a className="browser" href={webblock.live} aria-label="Open the WebBlock landing page">
              <span className="browser-bar" aria-hidden="true">
                <i />
                <i />
                <i />
                <span>webblock.roa-dev.digital</span>
              </span>
              <img
                src={`${import.meta.env.BASE_URL}webblock-landing.jpg`}
                width="1440"
                height="1180"
                loading="lazy"
                alt="The WebBlock landing page: “A professional website for your business, without the agency”, with a row of website templates and a restaurant site preview."
              />
            </a>
            <dl className="facts" id="facts">
              {webblock.facts.map(([k, v]) => (
                <div key={k}>
                  <dt>{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="more">
            <h2 id="also">More work</h2>
            <ol className="rows">
              {work.map((w) => (
                <li key={w.repo}>
                  <a href={repo(w.repo)}>
                    <h3>{w.name}</h3>
                    <p>{w.body}</p>
                    <span className="stack">{w.stack}</span>
                    <Arrow />
                  </a>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="repos" id="repos">
          <h2>92 repositories</h2>
          <p className="intro">
            Everything of my own on GitHub since February 2023. Coursework and experiments sit next to the finished
            things, because that is how the finished things got made.
          </p>
          <RepoIndex />
        </section>

        <section className="contact" id="contact">
          <h2>Bring something to build</h2>
          <p className="intro">
            I’m open to collaborating on AI features and backend services. I’d rather ship a real solution that
            delivers real value than a demo.
          </p>
          <div className="actions">
            <a className="btn primary" href={`mailto:${EMAIL}`}>
              {EMAIL}
            </a>
            <a className="plain" href={GITHUB}>
              github.com/Soeun-Sovannarith <Arrow />
            </a>
          </div>
        </section>
      </main>

      <footer className="foot">
        <code>while alive: grind()</code>
        <p>Built with React and three.js.</p>
      </footer>

      <Pet />
    </>
  )
}
