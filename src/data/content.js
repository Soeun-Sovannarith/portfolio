export const GITHUB = 'https://github.com/Soeun-Sovannarith'
export const EMAIL = 'soeunsovannarith64@gmail.com'
export const repo = (name) => `${GITHUB}/${name}`

// Every skill names the repository it was used in.
export const skills = [
  {
    key: 'llm',
    title: 'Local LLMs',
    lead: 'Open models running on my own hardware: private, fast and offline-first.',
    tools: ['Ollama', 'llama.cpp', 'GGUF', 'Hugging Face', 'PyTorch', 'Python', 'Spring AI', 'Flask'],
    items: [
      ['Running models locally', 'Ollama and llama.cpp serving GGUF weights, with llama3.2 as the everyday model.', 'RAG_Implementation'],
      ['Talking to the model directly', 'Plain HTTP against Ollama’s /api/chat and /api/embeddings, with no SDK in between.', 'RAG_Implementation'],
      ['Token streaming', 'Answers arrive token by token as the model generates them.', '18_SR_SOEUN_SOVANNARITH'],
      ['Prompt design and fallbacks', 'Strict system prompts that decline to answer when the context is not enough.', '18_SR_SOEUN_SOVANNARITH'],
      ['LLMs inside Spring', 'Spring AI wired to Groq-hosted models from a Spring Boot service.', 'Test_Spring_AI_GROQ'],
      ['Model training', 'An IoT intrusion classifier on the RT-IoT2022 dataset, from exploration to a Flask app serving predictions.', 'Model_Training'],
    ],
  },
  {
    key: 'rag',
    title: 'RAG',
    lead: 'Retrieval built twice: once with ChromaDB, once from scratch with no framework.',
    tools: ['ChromaDB', 'LangChain', 'Ollama', 'Pure Python', 'Cosine similarity'],
    items: [
      ['Ingestion', 'PDF, Markdown, CSV and text, with normalisation and metadata extraction.', '18_SR_SOEUN_SOVANNARITH'],
      ['Chunking', 'Paragraph-aware splitting with sliding overlap. I compared strategies and wrote up the results.', '18_SR_SOEUN_SOVANNARITH'],
      ['Embeddings', 'mxbai-embed-large and nomic-embed-text, generated through Ollama.', 'RAG_Implementation'],
      ['Vector stores', 'ChromaDB with cosine distance, and a JSON vector store I wrote myself.', 'RAG_Implementation'],
      ['Retrieval', 'Top-k cosine similarity, written by hand as well as through a vector database.', 'RAG_Implementation'],
      ['Grounding', 'Distance thresholds so the assistant refuses instead of inventing an answer.', '18_SR_SOEUN_SOVANNARITH'],
    ],
  },
  {
    key: 'agents',
    title: 'Agents and harnesses',
    lead: 'Models that take actions, inside rules that keep them safe.',
    tools: ['FastAPI', 'Python', 'PostgreSQL', 'Ollama'],
    items: [
      ['Tool-calling agents', 'A library assistant that searches, loans and returns books in PostgreSQL through typed tools.', '18_SOEUN_SOVANNARITH_AI_AGENT_HOMEWORK'],
      ['Safety checks', 'Every tool call is validated against a schema before it touches the database.', '18_SOEUN_SOVANNARITH_AI_AGENT_HOMEWORK'],
      ['Generation harness', 'WebBlock’s harness routes each change to a JSON patch or a validated source patch, then versions, deploys and verifies it. The LLM never makes the final decision.', 'webblock-harness-prototye'],
      ['AI as a service', 'FastAPI services that put models behind an API other services can call.', 'webblock-backend'],
    ],
  },
  {
    key: 'spring',
    title: 'Spring microservices',
    lead: 'Independently deployable services with clean boundaries, secure auth and automated delivery.',
    tools: ['Spring Boot', 'Spring Cloud', 'Keycloak', 'RabbitMQ', 'Kafka', 'PostgreSQL', 'Flyway', 'OpenAPI', 'Docker', 'Kubernetes', 'Prometheus', 'OpenTelemetry'],
    items: [
      ['Service design', 'Bounded contexts, one database each, with controller, DTO, mapper and entity layers kept apart.', 'E-commerce_Microservices'],
      ['Spring Cloud', 'A reactive gateway, Eureka discovery and a central config server.', 'E-commerce_Microservices'],
      ['Identity', 'Keycloak with OAuth2 and OIDC. The JWT is validated in every service, not only at the gateway.', 'webblock-backend'],
      ['Messaging', 'RabbitMQ events between services, with a transactional outbox so nothing is lost.', 'E-commerce_Microservices'],
      ['Resilience', 'OpenFeign clients wrapped in Resilience4j.', 'webblock-backend'],
      ['Contracts first', 'OpenAPI and event contracts are agreed before any code is written.', 'webblock-backend'],
      ['Real time', 'WebSocket chat over STOMP, with history kept in PostgreSQL.', 'Cambo_MarketPlace'],
      ['Payments', 'Bakong, the National Bank of Cambodia’s payment system, behind a REST API.', 'Ventro-bakong-payment-gateway'],
      ['Data', 'PostgreSQL with JPA, Flyway migrations and MapStruct mapping.', 'webblock-backend'],
      ['Delivery and observability', 'Docker Compose, a Kubernetes baseline, Prometheus and OpenTelemetry.', 'E-commerce_Microservices'],
    ],
  },
]

export const webblock = {
  live: 'https://webblock.roa-dev.digital/',
  facts: [
    ['Services', 'Nine, behind one gateway'],
    ['Languages', 'Java 21 with Spring Boot, Python 3.12 with FastAPI'],
    ['Identity', 'Keycloak, with the JWT checked in every service'],
    ['Messaging', 'RabbitMQ events, OpenFeign with Resilience4j'],
    ['Data', 'PostgreSQL, one database per service, Flyway'],
  ],
  links: [
    ['Backend monorepo', 'webblock-backend'],
    ['Generation harness', 'webblock-harness-prototye'],
    ['Web demo', 'WebBlock_demo'],
  ],
}

export const work = [
  {
    name: 'Local RAG, from scratch',
    repo: 'RAG_Implementation',
    body: 'A question-answering assistant in pure Python with no LangChain. Its own text splitter, a JSON vector store and hand-written cosine similarity, talking to Ollama over REST. Runs offline on llama3.2 and mxbai-embed-large.',
    stack: 'Python, Ollama',
  },
  {
    name: 'School-policy RAG',
    repo: '18_SR_SOEUN_SOVANNARITH',
    body: 'Answers questions over handbooks and regulations. Paragraph-aware chunking, ChromaDB with nomic-embed-text, top-3 retrieval, streamed answers, and a refusal when the documents do not cover the question.',
    stack: 'Python, ChromaDB, Ollama',
  },
  {
    name: 'Safe library agent',
    repo: '18_SOEUN_SOVANNARITH_AI_AGENT_HOMEWORK',
    body: 'An agent on a local model that finds, loans and returns books in PostgreSQL through typed tools, with a safety check on every action.',
    stack: 'Python, Ollama, PostgreSQL',
  },
  {
    name: 'Commerce microservices',
    repo: 'E-commerce_Microservices',
    body: 'User, product and order services with a transactional outbox, plus Eureka, a config server and a reactive gateway. Keycloak for OAuth2, a Kubernetes baseline, Prometheus and OpenTelemetry.',
    stack: 'Java 22, Spring Boot 4.1',
  },
  {
    name: 'Cambo MarketPlace',
    repo: 'Cambo_MarketPlace',
    body: 'A marketplace where buyer and seller get a chat room per product. Real-time messages over WebSocket with STOMP, personal notifications, and history kept in PostgreSQL.',
    stack: 'Java 21, Spring Boot 4',
  },
  {
    name: 'Bakong payment gateway',
    repo: 'Ventro-bakong-payment-gateway',
    body: 'Orders and payments through Bakong, the payment system run by the National Bank of Cambodia, with token handling and a documented REST API.',
    stack: 'Java, Spring Boot',
  },
  {
    name: 'Peer-to-peer blockchain',
    repo: 'BlockChain_Final_Project',
    body: 'A group project: a multi-node chain over TCP sockets with ECDSA wallets, Merkle trees, proof-of-work, a gossip protocol and longest-chain consensus.',
    stack: 'Java 21',
  },
]
