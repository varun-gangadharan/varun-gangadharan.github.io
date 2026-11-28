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
        'Extended it into a JWT-secured API for programmatic key delivery to LLM pipelines, deployed via Terraform with Vault Agent sidecars on AKS.',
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
