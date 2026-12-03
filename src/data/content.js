export const PROFILE = {
  name: 'Feroz Khan',
  role: 'Software Engineer',
  location: 'Udupi, India',
  email: 'feroz.codes@gmail.com',
  phone: '+91 81237 22610',
  github: 'https://github.com/ferozcodez',
  linkedin: 'https://www.linkedin.com/in/ferozcodez',
  resume: '/FEROZ_KHAN_Resume.pdf'
}

// `repo` matches a name in activity.json, so each card shows its real commit history.
// Ordered so the camera visits each planet and its moons together, starting with current work.
export const PROJECTS = [
  {
    id: 'estimator',
    repo: 'Estimator Tool',
    name: 'Estimator Tool',
    org: 'Barkley OKRP',
    period: 'Nov 2026 – now',
    summary:
      'Builds client estimates from workstreams, roles and hours, compares scenarios side by side and calculates Direct Margin with Finance-only rate cards and approval by margin tier.',
    points: [
      'Monorepo: Next.js screens, NestJS API, a pure calculation package and shared Zod contracts',
      'Publish and withdraw jobs to the integration service, with retries and sync status on screen',
      'Estimates from HubSpot deals, workbook import and the Accountability export',
      'Google sign-in, tenant guards, edit locks, snapshots and OpenTelemetry tracing'
    ],
    stack: ['Next.js', 'NestJS', 'PostgreSQL', 'Zod', 'Playwright', 'Railway']
  },
  {
    id: 'mission-control',
    repo: 'BOKRP Mission Control',
    name: 'BOKRP Mission Control',
    org: 'Barkley OKRP',
    period: 'Apr – Aug 2026',
    summary:
      'The multi-agent AI platform behind Barkley OKRP. I built Domain D: conversations, orchestration and the security of the backend.',
    points: [
      'Agent orchestration with tool-use loops, intent-aware decomposition and SSE streaming to the UI',
      'Auth hardening: role versions, per-device revocation and token-anomaly scoring',
      'Row-level tenant isolation, GDPR export and purge, idempotency keys on writes',
      'Four-layer prompt-injection defence against the OWASP LLM Top 10'
    ],
    stack: ['NestJS', 'TypeScript', 'PostgreSQL', 'RLS', 'SSE', 'LLM agents']
  },
  {
    id: 'latch',
    repo: 'Latch',
    name: 'Latch',
    org: 'ZentelAI identity service',
    period: 'Sep – Nov 2026',
    summary:
      'The single sign-in for every ZentelAI app. An OpenID Connect provider that holds the organizations, decides who may open which app and issues short-lived signed tokens. I wrote most of it.',
    points: [
      'Company sign-in through the customer’s own OIDC login, with SCIM and Google directory sync for joiners and leavers',
      'Refresh-token rotation, back-channel sign-out, TOTP two-step and DPoP-bound tokens',
      'Agent access: a consent screen and scoped tokens so AI assistants can act for a person',
      'Admin console for people, organizations, invitations and app deployments, behind CSRF guards'
    ],
    stack: ['Next.js', 'TypeScript', 'Prisma', 'PostgreSQL', 'OIDC', 'SCIM']
  },
  {
    id: 'commons',
    repo: 'Commons Desktop',
    name: 'Commons Desktop',
    org: 'ZentelAI',
    period: 'Oct – Nov 2026',
    summary:
      'A desktop and Android work assistant that knows who is asking. I built its AI assistant: an agent loop that reaches every company app the person can open.',
    points: [
      'Agent loop with a tool search index, so one assistant scales to many connected apps',
      'Claude or OpenAI chosen in Settings, with per-provider monthly limits and an activity log',
      'Apps connected through Latch, with clear errors when one is down',
      'Log and review Tasker time straight from the command bar'
    ],
    stack: ['Tauri 2', 'React 19', 'TypeScript', 'Claude API', 'OpenAI']
  },
  {
    id: 'giftease',
    repo: 'GiftEase Web',
    name: 'GiftEase Web',
    org: 'AI gift management platform',
    period: 'Sep 2025 – Sep 2026',
    summary:
      'Where most of my commits live. I took GiftEase from onboarding to launch: recommendations, a global calendar, AI reminders and the security work that came with going live.',
    points: [
      'Multi-step onboarding with validation that cut duplicate sign-ups',
      'Global calendar with time zones and public holidays, feeding email and SMS reminders',
      'OpenAI parsing of SMS replies, and Field Service APIs to the Zentellium agent platform',
      'Snyk remediation, DOM XSS fixes and email delivery logging surfaced in the admin UI'
    ],
    stack: ['Next.js', 'TypeScript', 'Prisma', 'MySQL', 'AWS SES', 'Twilio']
  },
  {
    id: 'field',
    repo: 'Zentellium Field',
    name: 'Zentellium Field',
    org: 'AI agent platform',
    period: 'Feb – Apr 2026',
    summary:
      'The platform that puts AI agents on WhatsApp, SMS and email. I built the channels and the GiftEase agent that lets people manage gifts by text.',
    points: [
      'WhatsApp, SMS and Microsoft Graph email channels behind HMAC-verified Twilio webhooks',
      'Per-sender concurrency, message chunking and identity resolution across channels',
      'Per-tenant LLM keys with token usage tracking, and tenant switching by JWT re-issue',
      'GiftEase agent: name-based recipient lookup, occasion-first recommendations'
    ],
    stack: ['Node.js', 'TypeScript', 'Twilio', 'MS Graph', 'OpenAI', 'Docker']
  }
]

export const MORE_PROJECTS = [
  {
    id: 'tasker',
    repo: 'Tasker',
    name: 'Tasker timesheets',
    org: 'ZentelAI',
    period: 'Sep – Nov 2026',
    summary:
      'Time entries, project and team timesheets and a scheduled report email, plus ten MCP tools so people can log time by chat.',
    stack: ['Next.js', 'Prisma', 'MCP']
  },
  {
    id: 'flows',
    repo: 'GiftEase Node-RED flows',
    name: 'Reminder flows',
    org: 'GiftEase',
    period: 'Oct 2025 – Mar 2026',
    summary:
      'Time-zone-aware email and SMS reminders built in Node-RED on AWS SES and Twilio.',
    stack: ['Node-RED', 'AWS SES', 'Twilio']
  }
]

export const EXPERIENCE = {
  role: 'Software Engineer',
  company: 'Zentelligence Tech India (ZentelAI)',
  period: 'Oct 2025 – now',
  location: 'Chennai',
  points: [
    'Built Latch, ZentelAI’s identity and single sign-on service, and connected Tasker and Commons to it',
    'Building Barkley’s Estimator Tool on Next.js, NestJS and PostgreSQL',
    'Built Domain D of BOKRP Mission Control, Barkley’s multi-agent AI platform',
    'Fixed 22 security vulnerabilities, 5 of them critical (IDOR, SSRF, auth bypass), and added rate limits across 65+ APIs',
    'Shipped WhatsApp, SMS and email AI assistants on Twilio and Microsoft Graph'
  ]
}

export const SKILLS = [
  { group: 'Languages', items: ['TypeScript', 'JavaScript', 'SQL'] },
  { group: 'Frontend', items: ['React 19', 'Next.js', 'Tailwind CSS', 'Tauri', 'Three.js'] },
  { group: 'Backend', items: ['Node.js', 'NestJS', 'Prisma', 'Node-RED', 'REST', 'SSE'] },
  { group: 'Data', items: ['PostgreSQL', 'MySQL', 'Row-level security', 'Migrations'] },
  { group: 'Identity and security', items: ['OAuth 2', 'OpenID Connect', 'SCIM', 'JWT and DPoP', 'OWASP Top 10'] },
  { group: 'AI', items: ['Claude API', 'OpenAI', 'MCP servers', 'Agent loops', 'Prompt-injection defence'] },
  { group: 'Integrations', items: ['Twilio', 'AWS SES and S3', 'Microsoft Graph', 'HubSpot', 'Auth0'] },
  { group: 'Delivery', items: ['Docker', 'Railway', 'GitHub Actions', 'OpenTelemetry', 'Vitest', 'Playwright'] }
]
