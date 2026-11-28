export interface Highlight {
  /** Short scannable tag shown beside the line, e.g. "Testing" */
  label: string
  text: string
}

export interface Experience {
  company: string
  title: string
  team?: string
  dates: string
  highlights: Highlight[]
}

export const profile = {
  name: 'Varun Gangadharan',
  title: 'Software Engineer',
  tagline: 'Backend systems, secrets infrastructure, and AI integrations — most recently building zero-to-one platform tooling at GEICO.',
  email: 'varun.gangadharan.63@gmail.com',
  phone: '+1 301 250 8286',
  phoneHref: 'tel:+13012508286',
  github: 'https://github.com/varun-gangadharan',
  linkedin: 'https://www.linkedin.com/in/varung63/',
  resumePdf: '/assets/varun_gangadharan_resume.pdf?v=20261115',
  experience: [
    {
      company: 'GEICO',
      title: 'Software Engineer',
      team: 'Secrets Platform',
      dates: '2024 — Present',
      highlights: [
        {
          label: 'Platform',
          text: 'Built SecretShare, a Go service on Kubernetes for ephemeral credential handoffs — now used company-wide by 4,000+ engineers.',
        },
        {
          label: 'API',
          text: 'Extended it into a JWT-secured REST API (OAuth2, Microsoft Entra, JWKS validation) that delivers keys programmatically to an internal LLM gateway.',
        },
        {
          label: 'Testing',
          text: 'Built the service’s first test coverage solo: an 8‑spec Playwright E2E suite with automated Entra MFA login, running in CI.',
        },
        {
          label: 'Observability',
          text: 'Added Prometheus metrics and Grafana dashboards, taking the service from zero monitoring to full production visibility.',
        },
        {
          label: 'Security',
          text: 'Designed the security model — 128‑bit IDs, single-use tokens, 5‑minute TTLs — that cleared security review without adding friction to one-click retrieval.',
        },
      ],
    },
  ] as Experience[],
  skills: [
    {
      group: 'Languages',
      items: ['Go', 'TypeScript', 'Python', 'C++', 'Java', 'SQL'],
    },
    {
      group: 'Infrastructure',
      items: ['Kubernetes', 'Docker', 'Terraform', 'HashiCorp Vault', 'PostgreSQL', 'Supabase', 'Prometheus', 'Grafana'],
    },
    {
      group: 'AI / Agents',
      items: ['MCP', 'LLM Tooling', 'RAG', 'OpenAI API', 'Anthropic API', 'LlamaIndex'],
    },
    {
      group: 'Web',
      items: ['React', 'Next.js', 'Node.js', 'Django', 'Tailwind'],
    },
  ],
}
