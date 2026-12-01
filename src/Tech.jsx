import {
  siOllama, siHuggingface, siLangchain, siPytorch, siPython, siSpringboot, siSpring, siKeycloak, siApachekafka,
  siRabbitmq, siPostgresql, siDocker, siKubernetes, siJson, siFastapi, siFlask, siFlyway, siOpenapiinitiative,
  siPrometheus, siOpentelemetry,
} from 'simple-icons'

// Brand marks from Simple Icons (CC0). Tools without a mark show as text only.
const marks = {
  Ollama: siOllama,
  'Ollama REST': siOllama,
  'Hugging Face': siHuggingface,
  LangChain: siLangchain,
  PyTorch: siPytorch,
  Python: siPython,
  'Pure Python': siPython,
  FastAPI: siFastapi,
  Flask: siFlask,
  'Spring Boot': siSpringboot,
  'Spring Cloud': siSpring,
  'Spring AI': siSpring,
  Keycloak: siKeycloak,
  Kafka: siApachekafka,
  RabbitMQ: siRabbitmq,
  PostgreSQL: siPostgresql,
  Flyway: siFlyway,
  OpenAPI: siOpenapiinitiative,
  Docker: siDocker,
  Kubernetes: siKubernetes,
  Prometheus: siPrometheus,
  OpenTelemetry: siOpentelemetry,
  'JSON vector store': siJson,
}

// dark brand colours would vanish on the dark page, so those marks take the text colour
function tint(hex) {
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16))
  return 0.299 * r + 0.587 * g + 0.114 * b < 95 ? 'currentColor' : `#${hex}`
}

export default function Tech({ items, className = '' }) {
  return (
    <ul className={`tech ${className}`} aria-label="Tools">
      {items.map((name) => {
        const m = marks[name]
        return (
          <li key={name}>
            {m && (
              <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
                <path d={m.path} fill={tint(m.hex)} />
              </svg>
            )}
            {name}
          </li>
        )
      })}
    </ul>
  )
}
