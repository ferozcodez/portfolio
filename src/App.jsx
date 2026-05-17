import { useEffect, useState } from 'react'
import { motion, useScroll, useSpring, AnimatePresence } from 'framer-motion'
import {
  Github, Linkedin, Mail, MapPin, Phone, ExternalLink,
  Code2, Database, Cloud, Wrench, Sparkles, Shield,
  Brain, Zap, ArrowUpRight, Download, Briefcase, GraduationCap,
  Menu, X
} from 'lucide-react'

const PROFILE = {
  name: 'Feroz Khan',
  title: 'Full-Stack Developer & Software Engineer',
  tagline: 'I build scalable APIs, AI-driven automation systems, and multi-channel communication platforms.',
  location: 'Udupi, India',
  email: 'feroz.codes@gmail.com',
  phone: '+91 81237 22610',
  github: 'https://github.com/ferozcodez',
  linkedin: 'https://www.linkedin.com/in/ferozcodez',
  resume: '/FEROZ_KHAN_Resume.pdf'
}

const STATS = [
  { value: '65+', label: 'APIs Built' },
  { value: '22', label: 'Vulns Fixed' },
  { value: '5', label: 'Critical CVEs' },
  { value: '1+', label: 'Years Experience' }
]

const EXPERIENCE = [
  {
    role: 'Software Engineer',
    company: 'Zentelligence Tech India Pvt. Ltd. (ZentelAI)',
    period: 'Oct 2025 – Present',
    location: 'Chennai',
    highlights: [
      'Engineered a multi-step onboarding flow with validation, reducing duplicate user entries and improving signup completion',
      'Developed an email/SMS reminder system using Node-RED, AWS SES, and Twilio, supporting automated notifications and timezone-aware scheduling',
      'Designed and implemented Field Service APIs enabling seamless integration between GiftEase and Zentellium AI platform (auth, identity resolution, gift history)',
      'Integrated WhatsApp and SMS AI assistant via Twilio webhooks with HMAC verification; built scalable channel management and messaging systems',
      'Remediated 22 security vulnerabilities (5 critical) including IDOR, SSRF, auth bypass, and implemented rate limiting across 65+ APIs'
    ]
  }
]

const PROJECTS = [
  {
    name: 'BOKRP Mission Control',
    org: 'BarkleyREI',
    period: 'Current',
    description:
      'AI Platform powering Barkley OKRP. Built Domain D backend: client-scoped conversation/projects APIs (NestJS), JWT iss/aud enforcement, audit_log SSE integration, RLS-based tenant isolation, GDPR atomicity & crypto-shred, Skills Architecture for reusable workflows.',
    tags: ['NestJS', 'TypeScript', 'PostgreSQL', 'RLS', 'SSE', 'Security'],
    accent: 'from-fuchsia-500 to-purple-600',
    icon: Brain,
    highlights: [
      '4-layer PromptInjectionDefense (OWASP LLM Top 10 — SR-ORC-003/004/023)',
      'Conversation search index migration + RLS isolation',
      'Skills architecture (FR-64, ADR-007) for reusable workflows',
      'Cross-tenant isolation tests + integration coverage'
    ]
  },
  {
    name: 'GiftEase Web',
    org: 'thegiftease',
    period: 'Oct 2025 – Present',
    description:
      'AI-Powered Gift Management Platform. Built onboarding, gift recommendation, global calendar with timezone & holiday support, Node-RED workflows for email/SMS reminders, OpenAI-based SMS parsing, and Field Service API integration.',
    tags: ['Next.js', 'TypeScript', 'Node.js', 'Prisma', 'MySQL', 'AWS SES'],
    accent: 'from-pink-500 to-rose-600',
    icon: Sparkles,
    highlights: [
      'Resolved intermittent approval & waitlist email delivery failures',
      'Replaced xlsx with exceljs to eliminate HIGH/MEDIUM CVEs',
      'Snyk vulnerability remediation across all dependencies',
      'sanitizeUrl + DOMXSS fix with Next.js Image domain allowlists'
    ]
  },
  {
    name: 'GiftEase Personal Assistant',
    org: 'Multi-Channel AI Agent',
    period: 'Feb 2026 – Present',
    description:
      'WhatsApp/SMS AI assistant integrated via Twilio webhooks with HMAC verification. Built channel management system, message renderer, and MS Graph email integration. Runs on Zentellium Field Platform.',
    tags: ['Twilio', 'MS Graph', 'Node.js', 'Docker', 'HMAC', 'OpenAI'],
    accent: 'from-indigo-500 to-blue-600',
    icon: Zap,
    highlights: [
      'Secure webhook verification with HMAC signatures',
      'Multi-channel orchestration (WhatsApp + SMS + Email)',
      'Message renderer with rich template support',
      'Dockerized deployment with PM2 process management'
    ]
  },
  {
    name: 'Zentellium Field Platform',
    org: 'Zentellium',
    period: '2026',
    description:
      'Field Service backend providing auth, identity resolution, gift history APIs. The integration backbone between GiftEase and the Zentellium AI ecosystem.',
    tags: ['TypeScript', 'Node.js', 'REST APIs', 'Auth0'],
    accent: 'from-emerald-500 to-teal-600',
    icon: Database,
    highlights: [
      'Identity resolution across multiple data sources',
      'Auth0 integration for secure access management',
      'Rate limiting and request validation middleware'
    ]
  },
  {
    name: 'EVJ Warranty Portal',
    org: 'evjplatform',
    period: '2025 – 2026',
    description:
      'Web portal application for the EV warranty hub. Built customer-facing UI for warranty registration, claims, and tracking, with Node-RED flows powering backend automation.',
    tags: ['Next.js', 'TypeScript', 'Node-RED', 'PostgreSQL'],
    accent: 'from-amber-500 to-orange-600',
    icon: Wrench,
    highlights: [
      'Customer-facing warranty registration & claims',
      'Node-RED flows for backend automation',
      'v2 rewrite with modern Next.js architecture'
    ]
  },
  {
    name: 'Security Remediation Initiative',
    org: 'Cross-Platform',
    period: '2025 – 2026',
    description:
      'Led security hardening across GiftEase and Zentellium platforms. Remediated IDOR, SSRF, auth bypass, prompt injection, and other OWASP Top 10 issues. Implemented rate limiting on 65+ APIs.',
    tags: ['OWASP', 'IDOR', 'SSRF', 'HMAC', 'Rate Limiting'],
    accent: 'from-red-500 to-pink-600',
    icon: Shield,
    highlights: [
      '22 vulnerabilities remediated (5 critical)',
      'Prompt injection defense module (OWASP LLM Top 10)',
      'Rate limiting deployed across 65+ APIs',
      'HMAC webhook verification for all third-party integrations'
    ]
  }
]

const SKILLS = [
  {
    category: 'Languages',
    icon: Code2,
    items: ['JavaScript', 'TypeScript'],
    color: 'from-yellow-400 to-orange-500'
  },
  {
    category: 'Frontend',
    icon: Sparkles,
    items: ['React', 'Next.js', 'Tailwind CSS'],
    color: 'from-cyan-400 to-blue-500'
  },
  {
    category: 'Backend',
    icon: Brain,
    items: ['Node.js', 'NestJS', 'Node-RED', 'REST APIs'],
    color: 'from-green-400 to-emerald-500'
  },
  {
    category: 'Database',
    icon: Database,
    items: ['MySQL', 'PostgreSQL', 'Prisma ORM'],
    color: 'from-purple-400 to-pink-500'
  },
  {
    category: 'Cloud & Integrations',
    icon: Cloud,
    items: ['AWS (S3, SES)', 'Twilio', 'Auth0', 'MS Graph', 'OpenAI'],
    color: 'from-indigo-400 to-purple-500'
  },
  {
    category: 'Tools',
    icon: Wrench,
    items: ['Git', 'Docker', 'PM2', 'Postman', 'VS Code'],
    color: 'from-pink-400 to-rose-500'
  }
]

const fadeUp = {
  initial: { opacity: 0, y: 30 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-100px' },
  transition: { duration: 0.6, ease: 'easeOut' }
}

function Nav() {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 50)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [open])

  const links = ['about', 'experience', 'projects', 'skills', 'contact']
  return (
    <motion.nav
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.5 }}
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
        scrolled || open ? 'glass py-3' : 'py-5'
      }`}
    >
      <div className="max-w-6xl mx-auto px-5 sm:px-6 flex items-center justify-between">
        <a href="#hero" className="font-bold text-lg gradient-text">FK.</a>
        <ul className="hidden md:flex gap-8 text-sm">
          {links.map((l) => (
            <li key={l}>
              <a
                href={`#${l}`}
                className="text-slate-400 hover:text-white transition-colors capitalize relative group"
              >
                {l}
                <span className="absolute -bottom-1 left-0 w-0 h-px bg-gradient-to-r from-purple-400 to-pink-400 group-hover:w-full transition-all duration-300" />
              </a>
            </li>
          ))}
        </ul>
        <a
          href={PROFILE.resume}
          download
          className="hidden md:inline-flex items-center gap-2 px-4 py-2 text-sm rounded-full bg-gradient-to-r from-purple-500 to-pink-500 hover:shadow-lg hover:shadow-purple-500/40 transition-all"
        >
          <Download className="w-3.5 h-3.5" /> Resume
        </a>
        <button
          onClick={() => setOpen(v => !v)}
          aria-label="Toggle menu"
          aria-expanded={open}
          className="md:hidden p-2 -mr-2 text-slate-200 hover:text-white"
        >
          {open ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="md:hidden border-t border-white/5 mt-3"
          >
            <ul className="flex flex-col px-5 py-4 gap-1">
              {links.map((l) => (
                <li key={l}>
                  <a
                    href={`#${l}`}
                    onClick={() => setOpen(false)}
                    className="block py-3 px-2 text-slate-300 hover:text-white capitalize border-b border-white/5"
                  >
                    {l}
                  </a>
                </li>
              ))}
              <li className="pt-3">
                <a
                  href={PROFILE.resume}
                  download
                  onClick={() => setOpen(false)}
                  className="inline-flex items-center gap-2 px-4 py-2 text-sm rounded-full bg-gradient-to-r from-purple-500 to-pink-500"
                >
                  <Download className="w-3.5 h-3.5" /> Resume
                </a>
              </li>
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  )
}

function Hero() {
  return (
    <section id="hero" className="relative md:min-h-screen md:flex md:items-center pt-28 pb-16 md:pb-32 overflow-hidden">
      {/* animated blobs */}
      <div className="absolute top-20 -left-32 w-96 h-96 bg-purple-600/20 rounded-full blur-3xl animate-blob" />
      <div className="absolute top-40 -right-32 w-96 h-96 bg-pink-600/20 rounded-full blur-3xl animate-blob" style={{ animationDelay: '2s' }} />
      <div className="absolute bottom-20 left-1/3 w-96 h-96 bg-indigo-600/20 rounded-full blur-3xl animate-blob" style={{ animationDelay: '4s' }} />
      <div className="absolute inset-0 grid-bg" />

      <div className="relative w-full max-w-6xl mx-auto px-5 sm:px-6 flex flex-col md:grid md:grid-cols-[1fr_auto] gap-8 md:gap-12 items-center">
        <div className="order-2 md:order-1 w-full">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass text-xs text-slate-300 mb-6"
          >
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            Available for opportunities
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-4xl sm:text-5xl md:text-7xl font-extrabold tracking-tight leading-[1.1] md:leading-[1.05] mb-6"
          >
            Hi, I'm <span className="gradient-text">Feroz Khan</span>
            <br />
            <span className="text-slate-300">building the web,</span>
            <br />
            <span className="text-slate-500">one API at a time.</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="text-base sm:text-lg text-slate-400 max-w-xl mb-8 leading-relaxed"
          >
            Full-Stack Developer specializing in <span className="text-purple-300">Node.js</span>,{' '}
            <span className="text-pink-300">React</span>, and{' '}
            <span className="text-indigo-300">AI-driven automation</span>. I architect scalable APIs,
            multi-channel communication platforms, and harden them against OWASP-level threats.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="flex flex-wrap gap-3"
          >
            <a
              href="#projects"
              className="group inline-flex items-center gap-2 px-5 sm:px-6 py-3 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 font-medium hover:shadow-xl hover:shadow-purple-500/30 transition-all text-sm sm:text-base"
            >
              View My Work
              <ArrowUpRight className="w-4 h-4 group-hover:rotate-45 transition-transform" />
            </a>
            <a
              href="#contact"
              className="inline-flex items-center gap-2 px-5 sm:px-6 py-3 rounded-full glass glass-hover font-medium text-sm sm:text-base"
            >
              <Mail className="w-4 h-4" /> Get in Touch
            </a>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.7 }}
            className="flex gap-5 mt-8 md:mt-10 text-slate-400"
          >
            <a href={PROFILE.github} target="_blank" rel="noopener noreferrer" className="hover:text-white hover:-translate-y-1 transition-all"><Github className="w-5 h-5" /></a>
            <a href={PROFILE.linkedin} target="_blank" rel="noopener noreferrer" className="hover:text-white hover:-translate-y-1 transition-all"><Linkedin className="w-5 h-5" /></a>
            <a href={`mailto:${PROFILE.email}`} className="hover:text-white hover:-translate-y-1 transition-all"><Mail className="w-5 h-5" /></a>
          </motion.div>
        </div>

        {/* Profile picture */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3, duration: 0.8 }}
          className="order-1 md:order-2 relative w-44 h-44 sm:w-64 sm:h-64 md:w-80 md:h-80 flex-shrink-0 mx-auto"
        >
          {/* soft outer glow halo */}
          <div className="absolute inset-0 rounded-full bg-gradient-to-r from-purple-500 via-pink-500 to-indigo-500 animate-glow blur-md" />
          {/* animated colorful gradient ring */}
          <div className="absolute inset-2 rounded-full bg-gradient-to-r from-purple-500 via-pink-500 to-indigo-500 animate-gradient" style={{ backgroundSize: '200% 200%' }} />
          {/* float group: dark disc + photo move together so no gap appears */}
          <div className="absolute inset-3 animate-float">
            <div className="absolute inset-0 rounded-full bg-gradient-to-br from-[#0a0a0f] via-[#14141c] to-[#0a0a0f]" />
            <img
              src="/profile.png"
              alt="Feroz Khan"
              className="absolute inset-0 rounded-full object-cover object-top w-full h-full grayscale contrast-125 brightness-105 hover:grayscale-0 hover:contrast-100 hover:brightness-100 transition-all duration-700 ease-out"
              onError={(e) => {
                e.target.style.display = 'none'
                e.target.nextSibling.style.display = 'flex'
              }}
            />
            <div className="absolute inset-0 rounded-full bg-[#0a0a0f] hidden items-center justify-center text-6xl font-extrabold gradient-text">
              FK
            </div>
          </div>
        </motion.div>
      </div>

      {/* Stats */}
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.8 }}
        className="relative md:absolute md:bottom-8 left-0 right-0 max-w-4xl mx-auto px-5 sm:px-6 mt-12 md:mt-0"
      >
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 glass rounded-2xl p-4">
          {STATS.map((s) => (
            <div key={s.label} className="text-center">
              <div className="text-xl sm:text-2xl md:text-3xl font-bold gradient-text">{s.value}</div>
              <div className="text-[11px] sm:text-xs text-slate-500 mt-1">{s.label}</div>
            </div>
          ))}
        </div>
      </motion.div>
    </section>
  )
}

function Section({ id, eyebrow, title, children }) {
  return (
    <section id={id} className="relative py-16 md:py-24 px-5 sm:px-6 scroll-mt-20">
      <div className="max-w-6xl mx-auto">
        <motion.div {...fadeUp} className="mb-10 md:mb-14">
          <div className="text-xs uppercase tracking-[0.3em] text-purple-400 font-mono mb-3">{eyebrow}</div>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold">{title}</h2>
        </motion.div>
        {children}
      </div>
    </section>
  )
}

function About() {
  return (
    <Section id="about" eyebrow="01 / About" title="A bit about me.">
      <motion.div {...fadeUp} className="grid md:grid-cols-3 gap-6 md:gap-8">
        <div className="md:col-span-2 space-y-4 text-base sm:text-lg text-slate-300 leading-relaxed">
          <p>
            I'm a Full-Stack Developer at <span className="text-purple-300 font-medium">ZentelAI</span>, where I architect the systems that connect platforms, customers, and AI together — APIs, integrations, and the unglamorous-but-load-bearing infrastructure that makes products actually work.
          </p>
          <p>
            My day-to-day spans <span className="text-pink-300">Node.js</span>, <span className="text-pink-300">Next.js</span>, and <span className="text-pink-300">Node-RED</span> orchestration, with a strong bent toward security: I've led prompt-injection defense work (OWASP LLM Top 10), remediated 22 CVEs across GiftEase and Zentellium platforms, and implemented HMAC-verified webhook pipelines for Twilio integrations.
          </p>
          <p>
            Outside of shipping features, I obsess over clean architecture, integration-tested code paths, and well-documented APIs. I'm currently contributing to <span className="text-indigo-300">BOKRP Mission Control</span> (Barkley OKRP's AI platform) on Domain D.
          </p>
        </div>
        <div className="space-y-4">
          <div className="glass rounded-2xl p-5">
            <div className="flex items-center gap-2 text-xs text-purple-400 font-mono mb-3"><GraduationCap className="w-4 h-4" /> EDUCATION</div>
            <div className="font-semibold">B.E. Information Science & Engineering</div>
            <div className="text-sm text-slate-400 mt-1">N.M.A.M. Institute of Technology, Nitte</div>
            <div className="text-xs text-slate-500 mt-1 font-mono">2020 — 2023</div>
          </div>
          <div className="glass rounded-2xl p-5">
            <div className="text-xs text-purple-400 font-mono mb-3">LANGUAGES</div>
            <div className="text-sm text-slate-300">English, Hindi, Kannada, Urdu</div>
            <div className="text-xs text-slate-500 mt-1">Tamil, Malayalam (Conversational)</div>
          </div>
        </div>
      </motion.div>
    </Section>
  )
}

function Experience() {
  return (
    <Section id="experience" eyebrow="02 / Experience" title="Where I've been shipping.">
      <div className="relative">
        <div className="absolute left-[7px] md:left-1/2 top-0 bottom-0 w-px bg-gradient-to-b from-purple-500/50 via-pink-500/50 to-transparent" />
        {EXPERIENCE.map((exp, i) => (
          <motion.div
            key={exp.role}
            {...fadeUp}
            transition={{ duration: 0.6, delay: i * 0.1 }}
            className="relative pl-8 md:pl-0 md:grid md:grid-cols-2 md:gap-12 mb-12"
          >
            <div className="absolute left-0 md:left-1/2 top-2 w-4 h-4 -translate-x-[7px] md:-translate-x-1/2 rounded-full bg-gradient-to-br from-purple-400 to-pink-500 ring-4 ring-[#0a0a0f] animate-glow" />
            <div className="md:text-right md:pr-12">
              <div className="font-mono text-xs text-purple-400 mb-2">{exp.period}</div>
              <h3 className="text-xl font-bold">{exp.role}</h3>
              <div className="text-pink-300 text-sm mt-1">{exp.company}</div>
              <div className="text-xs text-slate-500 mt-1 inline-flex items-center gap-1">
                <MapPin className="w-3 h-3" /> {exp.location}
              </div>
            </div>
            <div className="md:pl-12 mt-4 md:mt-0">
              <ul className="space-y-3">
                {exp.highlights.map((h, j) => (
                  <li key={j} className="text-slate-400 text-sm leading-relaxed flex gap-3">
                    <span className="text-purple-400 mt-1">▸</span>
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
            </div>
          </motion.div>
        ))}
      </div>
    </Section>
  )
}

function ProjectCard({ project, index }) {
  const Icon = project.icon
  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-50px' }}
      transition={{ duration: 0.6, delay: (index % 2) * 0.1 }}
      whileHover={{ y: -6 }}
      className="group card-glow relative glass rounded-2xl p-5 sm:p-7 overflow-hidden"
    >
      <div className={`absolute -top-20 -right-20 w-40 h-40 rounded-full bg-gradient-to-br ${project.accent} opacity-20 blur-2xl group-hover:opacity-40 transition-opacity`} />
      <div className="relative">
        <div className="flex items-start justify-between mb-4">
          <div className={`p-2.5 rounded-xl bg-gradient-to-br ${project.accent} shadow-lg`}>
            <Icon className="w-5 h-5 text-white" />
          </div>
          <span className="text-xs text-slate-500 font-mono">{project.period}</span>
        </div>
        <div className="text-xs text-slate-500 font-mono mb-1">{project.org}</div>
        <h3 className="text-xl font-bold mb-3 group-hover:gradient-text transition-all">{project.name}</h3>
        <p className="text-sm text-slate-400 leading-relaxed mb-4">{project.description}</p>

        <ul className="space-y-1.5 mb-5">
          {project.highlights.map((h, i) => (
            <li key={i} className="text-xs text-slate-500 flex gap-2">
              <span className="text-purple-400">→</span>
              <span>{h}</span>
            </li>
          ))}
        </ul>

        <div className="flex flex-wrap gap-1.5">
          {project.tags.map((t) => (
            <span key={t} className="text-[10px] uppercase tracking-wider font-mono px-2.5 py-1 rounded-full bg-white/5 border border-white/10 text-slate-300">
              {t}
            </span>
          ))}
        </div>
      </div>
    </motion.div>
  )
}

function Projects() {
  return (
    <Section id="projects" eyebrow="03 / Projects" title="Things I've built.">
      <div className="grid md:grid-cols-2 gap-6">
        {PROJECTS.map((p, i) => <ProjectCard key={p.name} project={p} index={i} />)}
      </div>
    </Section>
  )
}

function Skills() {
  return (
    <Section id="skills" eyebrow="04 / Stack" title="What I work with.">
      <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-5">
        {SKILLS.map((skill, i) => {
          const Icon = skill.icon
          return (
            <motion.div
              key={skill.category}
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: i * 0.07 }}
              whileHover={{ y: -4 }}
              className="group glass glass-hover rounded-2xl p-6"
            >
              <div className={`inline-flex p-2.5 rounded-xl bg-gradient-to-br ${skill.color} mb-4 shadow-lg`}>
                <Icon className="w-5 h-5 text-white" />
              </div>
              <h3 className="font-semibold mb-3">{skill.category}</h3>
              <div className="flex flex-wrap gap-1.5">
                {skill.items.map((item) => (
                  <span key={item} className="text-xs px-2.5 py-1 rounded-full bg-white/5 border border-white/10 text-slate-300">
                    {item}
                  </span>
                ))}
              </div>
            </motion.div>
          )
        })}
      </div>
    </Section>
  )
}

function Contact() {
  return (
    <Section id="contact" eyebrow="05 / Contact" title="Let's build something.">
      <motion.div {...fadeUp} className="grid md:grid-cols-2 gap-8 items-center">
        <div>
          <p className="text-lg text-slate-300 leading-relaxed mb-6">
            I'm always open to interesting projects, technical conversations, and opportunities to work on impactful systems. The fastest way to reach me is email or LinkedIn.
          </p>
          <a
            href={`mailto:${PROFILE.email}`}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 font-medium hover:shadow-xl hover:shadow-purple-500/30 transition-all"
          >
            <Mail className="w-4 h-4" /> Send me an email
          </a>
        </div>
        <div className="space-y-3">
          {[
            { icon: Mail, label: 'Email', value: PROFILE.email, href: `mailto:${PROFILE.email}` },
            { icon: Phone, label: 'Phone', value: PROFILE.phone, href: `tel:${PROFILE.phone.replace(/\s/g, '')}` },
            { icon: MapPin, label: 'Location', value: PROFILE.location, href: null },
            { icon: Github, label: 'GitHub', value: 'ferozcodez', href: PROFILE.github },
            { icon: Linkedin, label: 'LinkedIn', value: 'Feroz Khan', href: PROFILE.linkedin }
          ].map((item) => {
            const Icon = item.icon
            const Comp = item.href ? 'a' : 'div'
            return (
              <Comp
                key={item.label}
                href={item.href || undefined}
                target={item.href?.startsWith('http') ? '_blank' : undefined}
                rel={item.href?.startsWith('http') ? 'noopener noreferrer' : undefined}
                className="flex items-center gap-3 sm:gap-4 p-3 sm:p-4 rounded-xl glass glass-hover group"
              >
                <div className="p-2.5 rounded-lg bg-gradient-to-br from-purple-500/20 to-pink-500/20 border border-white/10">
                  <Icon className="w-4 h-4 text-purple-300" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-xs text-slate-500 font-mono">{item.label}</div>
                  <div className="text-sm text-slate-200 truncate">{item.value}</div>
                </div>
                {item.href && <ExternalLink className="w-4 h-4 text-slate-600 group-hover:text-purple-300 transition-colors" />}
              </Comp>
            )
          })}
        </div>
      </motion.div>
    </Section>
  )
}

function Footer() {
  return (
    <footer className="border-t border-white/5 py-8 px-6 text-center text-sm text-slate-500">
      <div className="max-w-6xl mx-auto">
        Designed & built by <span className="gradient-text font-semibold">Feroz Khan</span> · {new Date().getFullYear()}
      </div>
    </footer>
  )
}

function ScrollProgress() {
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, { stiffness: 100, damping: 30, restDelta: 0.001 })
  return (
    <motion.div
      className="fixed top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-purple-500 via-pink-500 to-indigo-500 origin-left z-[60]"
      style={{ scaleX }}
    />
  )
}

export default function App() {
  return (
    <>
      <ScrollProgress />
      <div className="noise" />
      <Nav />
      <main>
        <Hero />
        <About />
        <Experience />
        <Projects />
        <Skills />
        <Contact />
      </main>
      <Footer />
    </>
  )
}
