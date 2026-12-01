import { useEffect, useRef } from 'react'
import Tech from './Tech.jsx'

// Four motion diagrams in the style of the cards on Rith's GitHub profile:
// how the RAG pipeline, a local model, an agent and the Spring services run.

const W = 130
const H = 60

function Node({ x, y, title, sub, w = W, delay = 0, dashed }) {
  return (
    <g transform={`translate(${x} ${y})`} className="node" style={{ animationDelay: `${delay}s` }}>
      <rect width={w} height={H} rx="14" strokeDasharray={dashed ? '5 5' : undefined} />
      <text x={w / 2} y={sub ? 26 : 35} className="t">
        {title}
      </text>
      {sub && (
        <text x={w / 2} y="44" className="s">
          {sub}
        </text>
      )}
    </g>
  )
}

const Wire = ({ d }) => <path d={d} className="wire" />

function Packet({ d, dur, begin = 0, r = 5 }) {
  return (
    <circle r={r} className="packet">
      <animateMotion path={d} dur={`${dur}s`} begin={`${-begin}s`} repeatCount="indefinite" calcMode="linear" />
    </circle>
  )
}

function Rag() {
  const top = 'M95 80 H645'
  const bottom = 'M95 220 H435 L645 80 L645 220 H855'
  return (
    <svg viewBox="0 0 960 300" role="img" aria-label="RAG pipeline: documents are split, embedded and stored; a question is embedded, matched by cosine similarity, and answered by a local model.">
      <text x="30" y="34" className="lane">Ingest</text>
      <text x="30" y="174" className="lane">Ask</text>
      <Wire d="M160 80 H200 M330 80 H370 M500 80 H580" />
      <Wire d="M160 220 H200 M330 220 H370 M500 220 H580 M710 220 H790" />
      <Wire d="M600 110 L490 190" />
      <text x="556" y="162" className="note">top chunks</text>
      <Packet d={top} dur={4} />
      <Packet d={top} dur={4} begin={2} />
      <Packet d={bottom} dur={6} begin={1} />
      <Node x={30} y={50} title="Documents" sub="PDF, CSV, TXT, MD" delay={0} />
      <Node x={200} y={50} title="Splitter" sub="800 chars, 150 overlap" delay={0.7} />
      <Node x={370} y={50} title="Embeddings" sub="mxbai-embed-large" delay={1.4} />
      <Node x={580} y={50} title="Vector store" sub="JSON or ChromaDB" delay={2.1} />
      <Node x={30} y={190} title="Question" delay={1} />
      <Node x={200} y={190} title="Embed" sub="same model" delay={1.8} />
      <Node x={370} y={190} title="Cosine search" sub="A·B / |A||B|" delay={2.6} />
      <Node x={580} y={190} title="Local LLM" sub="llama3.2 on Ollama" delay={4.4} />
      <Node x={790} y={190} title="Answer" sub="streamed, or refused" delay={5.4} />
    </svg>
  )
}

function Local() {
  const path = 'M125 150 H685'
  return (
    <svg viewBox="0 0 960 300" role="img" aria-label="Local AI: a prompt goes to Ollama, which runs GGUF model weights on your own machine and streams tokens back. No cloud call is made.">
      <rect x="30" y="56" width="760" height="200" rx="22" className="boundary" />
      <text x="54" y="88" className="lane">Your machine</text>
      <Wire d="M190 150 H250 M380 150 H440 M570 150 H620" />
      <Packet d={path} dur={3.6} />
      <Packet d={path} dur={3.6} begin={1.8} />
      <Node x={60} y={120} title="Prompt" delay={0} />
      <Node x={250} y={120} title="Ollama" sub="REST /api/chat" delay={1} />
      <Node x={440} y={120} title="Model weights" sub="GGUF, llama.cpp" delay={2} />
      <g className="tokens">
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
          <rect key={i} x={626 + (i % 4) * 36} y={128 + Math.floor(i / 4) * 26} width="28" height="18" rx="5" style={{ animationDelay: `${i * 0.22}s` }} />
        ))}
      </g>
      <text x="696" y="200" className="note" textAnchor="middle">tokens stream out</text>
      <g className="cloud">
        <path d="M852 168h54a17 17 0 0 0 2-34 24 24 0 0 0-46-5 20 20 0 0 0-10 39Z" />
        <path d="M800 150 H826" className="wire" />
        <path d="M838 122 l64 58" className="block" />
      </g>
      <text x="876" y="206" className="note" textAnchor="middle">no cloud call</text>
    </svg>
  )
}

function Agent() {
  // request -> model -> tool call -> safety check -> database -> back to the model -> answer
  const loop = 'M95 120 H265 H435 H605 H775 V230 H265 V120 L265 46 H775'
  return (
    <svg viewBox="0 0 960 300" role="img" aria-label="Agent loop: a request goes to a local model, which proposes a tool call; the call is checked against a schema and safety rules, runs against PostgreSQL, and the result returns to the model until it can answer.">
      <Wire d="M160 120 H200 M330 120 H370 M500 120 H540 M670 120 H710" />
      <Wire d="M775 150 V230 H265 V150" />
      <Wire d="M265 90 V46 H710" />
      <text x="520" y="250" className="note">result goes back to the model</text>
      <text x="486" y="36" className="note">when it has enough, it answers</text>
      <Packet d={loop} dur={8} />
      <Packet d={loop} dur={8} begin={4} />
      <Node x={30} y={90} title="Request" sub="plain language" delay={0} />
      <Node x={200} y={90} title="Local LLM" sub="decides the next step" delay={1} />
      <Node x={370} y={90} title="Tool call" sub="typed arguments" delay={2} />
      <Node x={540} y={90} title="Safety check" sub="schema and rules" delay={3} dashed />
      <Node x={710} y={90} title="PostgreSQL" sub="search, loan, return" delay={4} />
      <Node x={710} y={16} title="Answer" delay={7.2} />
    </svg>
  )
}

function Services() {
  const req = (y) => `M95 150 H255 L465 ${y} H637`
  return (
    <svg viewBox="0 0 960 300" role="img" aria-label="Microservices: a client calls the API gateway, which checks the Keycloak token and routes to user, product and order services, each with its own database. Orders publish events through RabbitMQ to notifications.">
      <Wire d="M160 150 H190 M320 150 L400 70 M320 150 H400 M320 150 L400 230" />
      <Wire d="M530 70 H610 M530 150 H610 M530 230 H610" />
      <Wire d="M255 90 V120" />
      <Wire d="M664 230 H700 M830 230 H850" />
      <Packet d={req(70)} dur={3.3} />
      <Packet d={req(150)} dur={3.3} begin={1.1} />
      <Packet d={req(230)} dur={3.3} begin={2.2} />
      <Packet d="M637 230 H900" dur={2.6} begin={2.8} r={4} />
      <Node x={30} y={120} title="Client" sub="web, mobile" delay={0} />
      <Node x={190} y={120} title="API gateway" sub="routes, filters" delay={0.8} />
      <Node x={190} y={30} title="Keycloak" sub="OIDC, JWT" delay={0.8} dashed />
      <Node x={400} y={40} title="User service" delay={1.7} />
      <Node x={400} y={120} title="Product service" delay={2.2} />
      <Node x={400} y={200} title="Order service" sub="outbox" delay={2.7} />
      {[70, 150, 230].map((y) => (
        <g key={y} className="db">
          <path d={`M610 ${y - 14}v28a27 9 0 0 0 54 0v-28`} />
          <ellipse cx="637" cy={y - 14} rx="27" ry="9" />
        </g>
      ))}
      <text x="637" y="282" className="note" textAnchor="middle">one database each</text>
      <Node x={700} y={200} title="RabbitMQ" sub="events" delay={3.4} />
      <g transform="translate(850 200)" className="node" style={{ animationDelay: '4s' }}>
        <rect width="92" height={H} rx="14" />
        <text x="46" y="35" className="t">Notify</text>
      </g>
      <text x="820" y="62" className="note" textAnchor="middle">Eureka discovery</text>
      <text x="820" y="82" className="note" textAnchor="middle">Config server</text>
    </svg>
  )
}

const flows = [
  {
    key: 'local',
    title: 'Local AI',
    sub: 'Local LLMs on your own machine',
    pills: ['Ollama', 'llama.cpp', 'GGUF', 'Hugging Face', 'PyTorch'],
    Diagram: Local,
    icon: <path d="M7 7h10v10H7zM10 3v4M14 3v4M10 17v4M14 17v4M3 10h4M3 14h4M17 10h4M17 14h4" />,
  },
  {
    key: 'rag',
    title: 'RAG',
    sub: 'Retrieval that answers from your documents, or says it cannot',
    pills: ['Pure Python', 'ChromaDB', 'Ollama REST', 'Cosine similarity', 'JSON vector store'],
    Diagram: Rag,
    icon: <path d="M5 4h9l5 5v11H5zM14 4v5h5M8 13h8M8 16.5h5" />,
  },
  {
    key: 'agent',
    title: 'Agents',
    sub: 'A model that acts, inside checks it cannot skip',
    pills: ['Python', 'Ollama', 'FastAPI', 'PostgreSQL'],
    Diagram: Agent,
    icon: <path d="M12 3v3M6 9h12v9H6zM9.5 13v1.5M14.5 13v1.5M3 12v3M21 12v3M9 21h6" />,
  },
  {
    key: 'services',
    title: 'Spring microservices',
    sub: 'Services that deploy on their own',
    pills: ['Spring Boot', 'Spring Cloud', 'Keycloak', 'RabbitMQ', 'PostgreSQL', 'Docker', 'Kubernetes'],
    Diagram: Services,
    icon: <path d="M12 3l7.8 4.5v9L12 21l-7.8-4.5v-9zM12 12l7.8-4.5M12 12v9M12 12L4.2 7.5" />,
  },
]

export default function Flows() {
  const root = useRef(null)
  useEffect(() => {
    const still =
      window.matchMedia('(prefers-reduced-motion: reduce)').matches || new URLSearchParams(location.search).has('still')
    const svgs = [...root.current.querySelectorAll('.flow-stage svg')]
    if (still) {
      // hold each diagram on a frame where the packets are mid-route
      svgs.forEach((s) => {
        s.setCurrentTime(3.2)
        s.pauseAnimations()
      })
      return
    }
    // only run the diagrams that are on screen
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.isIntersecting) e.target.unpauseAnimations()
        else e.target.pauseAnimations()
        e.target.closest('.flow').classList.toggle('is-live', e.isIntersecting)
      }
    })
    svgs.forEach((s) => io.observe(s))
    return () => io.disconnect()
  }, [])

  return (
    <div className="flows" ref={root}>
      <h2 id="flows">How the pieces run</h2>
      {flows.map(({ key, title, sub, pills, Diagram, icon }) => (
        <article className={`flow ${key}`} id={`flow-${key}`} key={key}>
          <header>
            <span className="flow-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="24" height="24">
                {icon}
              </svg>
            </span>
            <div>
              <h3>{title}</h3>
              <p>{sub}</p>
            </div>
          </header>
          <div className="flow-stage" tabIndex={0} role="group" aria-label={`${title} diagram`}>
            <Diagram />
          </div>
          <Tech items={pills} className="tinted" />
        </article>
      ))}
    </div>
  )
}
