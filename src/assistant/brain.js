// The assistant is retrieval only, in the spirit of Rith's from-scratch RAG
// project: notes are turned into TF-IDF vectors and the question is matched by
// cosine similarity. No language model, no server, no API key.

import { GITHUB, EMAIL, repo } from '../data/content.js'

export const notes = [
  {
    q: 'who is rith about him introduce yourself soeun sovannarith name background bio person tell me',
    a: 'Soeun Sovannarith, who goes by Rith, is a developer in Phnom Penh, Cambodia. He builds resilient microservice backends with Spring and integrates local LLMs with RAG. He majors in English and Information Technology, which is why he cares about clarity.',
  },
  {
    q: 'skills stack technologies tools languages what does he use know specialise specialty tech good at',
    a: 'Four areas. Local LLMs (Ollama, llama.cpp, GGUF, Hugging Face, PyTorch). RAG (chunking, embeddings, ChromaDB, hand-written cosine search). Agents and harnesses (tool calling, safety checks, FastAPI). Spring microservices (Spring Boot, Spring Cloud, Keycloak, RabbitMQ, Kafka, PostgreSQL, Docker, Kubernetes).',
  },
  {
    q: 'ai artificial intelligence llm local model ollama machine learning fine tune gguf llama hugging face pytorch training',
    a: 'Rith runs open models on his own hardware with Ollama and llama.cpp, talks to them over plain REST, streams tokens, and writes prompts that decline when the context is thin. He has also wired Spring AI to Groq and trained an IoT intrusion classifier on the RT-IoT2022 dataset.',
    link: ['Model_Training on GitHub', repo('Model_Training')],
  },
  {
    q: 'rag retrieval augmented generation embeddings vector store database chroma chunking cosine similarity search documents',
    a: 'He has built RAG twice. Once from scratch in pure Python: his own splitter, a JSON vector store and hand-written cosine similarity on Ollama. And once with ChromaDB and nomic-embed-text: paragraph-aware chunking, top-3 retrieval, streamed answers, and a refusal when the documents do not cover the question.',
    link: ['RAG_Implementation on GitHub', repo('RAG_Implementation')],
  },
  {
    q: 'agent agents tool calling tools function harness guardrails safety autonomous library',
    a: 'His library agent runs on a local model and finds, loans and returns books in PostgreSQL through typed tools, with a safety check on every action. For WebBlock he built a generation harness where each change is routed, validated, versioned, deployed and verified, and the LLM never makes the final decision.',
    link: ['The agent on GitHub', repo('18_SOEUN_SOVANNARITH_AI_AGENT_HOMEWORK')],
  },
  {
    q: 'spring boot backend microservices java server api architecture keycloak kafka rabbitmq docker kubernetes services cloud gateway eureka',
    a: 'On the backend he designs Spring Boot microservices: one database per service, a reactive gateway, Eureka and a config server, Keycloak with the JWT checked in every service, RabbitMQ events with a transactional outbox, OpenFeign with Resilience4j, and a Kubernetes baseline with Prometheus and OpenTelemetry.',
    link: ['E-commerce_Microservices on GitHub', repo('E-commerce_Microservices')],
  },
  {
    q: 'webblock main project biggest flagship team platform best work lead featured',
    a: 'WebBlock is a website builder for small businesses: pick a template, add your details and publish in minutes. His team runs it as nine services behind one gateway, covering users, AI code generation, projects, provisioning, payments and notifications, with discovery and config alongside. It runs on Spring Boot and FastAPI with Keycloak, RabbitMQ and one PostgreSQL database per service. Rith owns the AI code-generation service, written in Python on FastAPI.',
    link: ['webblock-backend on GitHub', repo('webblock-backend')],
  },
  {
    q: 'projects portfolio work built made list examples other repositories show',
    a: 'Beyond WebBlock: two RAG assistants, a safe library agent, commerce microservices on Spring Boot, the Cambo MarketPlace with real-time chat, a Bakong payment gateway and a peer-to-peer blockchain in Java. The Work section has each one with its repository.',
  },
  {
    q: 'blockchain p2p peer crypto ecdsa merkle proof of work consensus gossip wallet',
    a: 'A group project in Java 21: a multi-node peer-to-peer blockchain over TCP sockets, with ECDSA wallets, Merkle trees, proof-of-work, a gossip protocol and longest-chain consensus. It rejects forged signatures and double spends.',
    link: ['BlockChain_Final_Project on GitHub', repo('BlockChain_Final_Project')],
  },
  {
    q: 'marketplace cambo chat websocket real time stomp buyer seller messaging',
    a: 'Cambo MarketPlace is a Spring Boot marketplace where buyer and seller get a chat room per product. Messages travel in real time over WebSocket with STOMP, and history is kept in PostgreSQL.',
    link: ['Cambo_MarketPlace on GitHub', repo('Cambo_MarketPlace')],
  },
  {
    q: 'payment bakong gateway bank cambodia khqr money orders ventro',
    a: 'He built a Spring Boot gateway for Bakong, the payment system run by the National Bank of Cambodia. It handles orders, payments and tokens behind a documented REST API.',
    link: ['Ventro-bakong-payment-gateway on GitHub', repo('Ventro-bakong-payment-gateway')],
  },
  {
    q: 'contact hire email reach available freelance job work with collaborate message open opportunity recruit',
    a: `Rith is open to collaborating on AI features and backend services. The fastest way to reach him is email: ${EMAIL}.`,
    link: ['Write to Rith', `mailto:${EMAIL}`],
  },
  {
    q: 'where location based country city live from cambodia phnom penh timezone',
    a: 'He is based in Phnom Penh, Cambodia.',
  },
  {
    q: 'github repositories repos how many open source code profile account commits',
    a: 'His GitHub account, Soeun-Sovannarith, has 94 public repositories since February 2023, 92 of them his own. Java leads with 23, then HTML, JavaScript, Python and TypeScript.',
    link: ['Open his GitHub', GITHUB],
  },
  {
    q: 'education study university degree major school student english information technology',
    a: 'He majors in English and Information Technology. Much of his GitHub is coursework that grew into full projects: Spring homework into microservices, and AI homework into working RAG systems and agents.',
  },
  {
    q: 'how do you work are you real ai model chatgpt llm assistant what are you built made this site website cat',
    a: 'I am a cat, and not a language model. I am a small retrieval engine that runs in your browser: your question becomes a TF-IDF vector and I return the closest note about Rith by cosine similarity, the same idea as his from-scratch RAG project. The site itself is React and three.js.',
  },
]

const STOP = new Set(
  'a an the is are was were be been do does did of to in on for with and or but at by from as it its this that these those i you he she we they me my your his her what which who whom how why when where can could would should will tell about please rith him has have had'.split(
    ' ',
  ),
)

const tokens = (text) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9+#. ]/g, ' ')
    .split(/\s+/)
    .map((w) => w.replace(/\.$/, '').replace(/(ies)$/, 'y').replace(/([^s])s$/, '$1'))
    .filter((w) => w.length > 1 && !STOP.has(w))

const docs = notes.map((n) => [...tokens(n.q), ...tokens(n.q), ...tokens(n.a)])
const df = new Map()
for (const d of docs) for (const w of new Set(d)) df.set(w, (df.get(w) || 0) + 1)
const idf = (w) => Math.log(1 + notes.length / (df.get(w) || notes.length * 4))

function vector(words) {
  const v = new Map()
  for (const w of words) v.set(w, (v.get(w) || 0) + idf(w))
  let norm = 0
  for (const x of v.values()) norm += x * x
  return { v, norm: Math.sqrt(norm) || 1 }
}
const docVectors = docs.map(vector)

export function ask(question) {
  const words = tokens(question)
  // "Who is Rith?" is all stop words: answer with the introduction
  if (!words.length && /\b(who|rith|him|he|about)\b/i.test(question)) return { ...notes[0], score: 1 }
  const q = vector(words)
  let best = -1
  let score = 0
  docVectors.forEach((d, i) => {
    let dot = 0
    for (const [w, x] of q.v) dot += x * (d.v.get(w) || 0)
    const c = dot / (q.norm * d.norm)
    if (c > score) {
      score = c
      best = i
    }
  })
  if (best < 0 || score < 0.13) {
    return {
      a: 'I do not have a note on that. I can tell you about WebBlock, his AI, RAG, agent or Spring work, or how to reach him.',
      score: 0,
    }
  }
  return { ...notes[best], score }
}

export const suggestions = ['Who is Rith?', 'What RAG has he built?', 'What is WebBlock?', 'How do I reach him?']
