export interface Experience {
  company: string
  title: string
  dates: string
  highlights: string[]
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
      title: 'Software Engineer — Secrets Platform',
      dates: '2024 — Present',
      highlights: [
        'Built SecretShare, a Go service on Kubernetes for ephemeral credential handoffs — used company-wide by 4,000+ engineers.',
        'Extended it into a JWT-secured REST API (OAuth2, Microsoft Entra, JWKS validation) for programmatic key delivery to an internal LLM gateway.',
        'Solo-built an 8-spec Playwright E2E suite with automated Entra MFA login — the service’s first test coverage, running in CI to catch UI regressions before they ship.',
        'Instrumented Prometheus metrics and built Grafana dashboards for full production observability, unprompted, after shipping with zero monitoring in place.',
        'Resolved a cyber security risk exception with a first-principles design argument — 128-bit IDs, single-use tokens, 5-minute TTLs — preserving frictionless one-click retrieval.',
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
