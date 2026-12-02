import {
  ArrowRight,
  BadgeCheck,
  Check,
  ClipboardCheck,
  FileText,
  LockKeyhole,
  ShieldCheck,
  Sparkles,
  Target,
  Upload,
} from '../../components/ui/icons'
import { ButtonLink } from '../../components/ui/Button'
import { EvidenceStatusBadge } from '../../components/ui/EvidenceStatusBadge'
import { PageContainer } from '../../components/layout/PageContainer'
import { SiteFooter } from '../../components/layout/SiteFooter'
import { SiteHeader } from '../../components/layout/SiteHeader'

const workflow = [
  {
    icon: Target,
    title: 'Choose your skills',
    text: 'Build a clear profile with your strengths, experience, and the work you want to do.',
  },
  {
    icon: Upload,
    title: 'Connect real evidence',
    text: 'Add projects, repositories, writing samples, or documents that show your work.',
  },
  {
    icon: ClipboardCheck,
    title: 'Show practical ability',
    text: 'Complete structured tasks and see results against a consistent rubric.',
  },
  {
    icon: BadgeCheck,
    title: 'Share your Passport',
    text: 'Bring selected skills and supporting records together in a profile you control.',
  },
]

const productViews = [
  {
    eyebrow: 'Skills workspace',
    title: 'Make your strengths easy to scan.',
    image: '/images/skills-mobile.jpeg',
    alt: 'Joby AI skills page showing a candidate’s skill list and self-reported levels.',
  },
  {
    eyebrow: 'Practical assessments',
    title: 'Turn skills into something you can demonstrate.',
    image: '/images/assessment-creator-mobile.jpeg',
    alt: 'Joby AI practical assessment creator with skill and difficulty controls.',
  },
  {
    eyebrow: 'Workspace overview',
    title: 'Keep your progress and next steps in view.',
    image: '/images/recent-activity-mobile.jpeg',
    alt: 'Joby AI workspace activity feed showing profile and assessment updates.',
  },
]

const capabilities = [
  {
    icon: FileText,
    title: 'Evidence with context',
    text: 'A skill can sit beside a project or sample instead of standing as an unsupported label.',
  },
  {
    icon: Sparkles,
    title: 'AI suggestions you approve',
    text: 'Suggestions from your material stay pending until you review and accept them.',
  },
  {
    icon: LockKeyhole,
    title: 'Sharing on your terms',
    text: 'Choose what to share, keep uploads private, and revoke a link when you need to.',
  },
  {
    icon: ShieldCheck,
    title: 'Clear trust signals',
    text: 'Self-reported skills, assessments, and verified records are labeled separately.',
  },
]

const evidenceStatuses = [
  {
    label: 'Self-reported',
    text: 'Entered by the candidate and not independently assessed.',
  },
  {
    label: 'Evidence submitted',
    text: 'Supporting work has been shared. Submission alone is not verification.',
  },
  {
    label: 'AI-assisted assessment',
    text: 'Structured, advisory feedback—not an official certification.',
  },
  {
    label: 'Human reviewed',
    text: 'An authorised reviewer has examined evidence and recorded a decision.',
  },
  {
    label: 'External credential',
    text: 'A credential verified through a documented external process.',
  },
] as const

export function LandingPage() {
  return (
    <div id="top" className="min-h-screen bg-warm text-navy">
      <SiteHeader />

      <main id="main-content" tabIndex={-1}>
        <section className="landing-hero">
          <PageContainer className="py-14 sm:py-20 lg:py-24">
            <div className="landing-hero__grid">
              <div className="max-w-xl">
                <p className="inline-flex items-center gap-2 rounded-full border border-teal/20 bg-white px-3.5 py-2 text-sm font-bold text-teal-700 shadow-sm">
                  <span className="h-2 w-2 rounded-full bg-teal" aria-hidden="true" />
                  Skills Passport for practical talent
                </p>
                <h1 className="mt-6 text-4xl font-bold leading-[1.08] tracking-[-0.045em] text-navy sm:text-5xl lg:text-[3.7rem]">
                  Make your skills visible. Back them up with real work.
                </h1>
                <p className="mt-6 max-w-lg text-lg leading-8 text-slatebody">
                  Bring your skills, evidence, and practical assessment results into one
                  clear profile—and choose what the world gets to see.
                </p>
                <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                  <ButtonLink href="/signup" size="lg" variant="primary">
                    Create your Skills Passport
                    <ArrowRight size={18} aria-hidden="true" />
                  </ButtonLink>
                  <ButtonLink href="#how-it-works" size="lg" variant="secondary">
                    Explore the platform
                  </ButtonLink>
                </div>
                <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-3">
                  {[
                    'Private by default',
                    'Evidence-led',
                    'Candidate controlled',
                  ].map((item) => (
                    <li key={item} className="flex items-center gap-2 text-sm font-semibold text-slatebody">
                      <Check size={16} className="shrink-0 text-teal-700" aria-hidden="true" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>

              <figure className="landing-hero__visual">
                <div className="landing-hero__frame">
                  <div className="landing-hero__frame-bar" aria-hidden="true">
                    <span />
                    <span />
                    <span />
                    <span className="landing-hero__address">jobyassist.app / workspace</span>
                  </div>
                  <img
                    src="/images/workspace-overview-landscape.png"
                    alt="Joby AI workspace overview with profile progress, skills, evidence, assessments, and recent activity."
                    fetchPriority="high"
                    className="landing-hero__image"
                  />
                </div>
                <figcaption className="sr-only">
                  A preview of the Joby AI workspace.
                </figcaption>
                <div className="landing-hero__floating-card">
                  <span className="landing-hero__floating-icon">
                    <ShieldCheck size={19} aria-hidden="true" />
                  </span>
                  <span>
                    <strong className="block text-sm text-navy">Your experience, clearly shown</strong>
                    <span className="mt-1 block text-xs text-slatebody">Skills · Evidence · Assessments</span>
                  </span>
                </div>
              </figure>
            </div>
          </PageContainer>
        </section>

        <section aria-label="Platform principles" className="border-y border-navy/10 bg-white">
          <PageContainer className="grid gap-4 py-6 sm:grid-cols-2 sm:py-7 lg:grid-cols-4">
            {[
              ['01', 'Show what you can do'],
              ['02', 'Connect skills to evidence'],
              ['03', 'Keep trust signals distinct'],
              ['04', 'Choose what you share'],
            ].map(([number, text]) => (
              <div key={number} className="flex items-center gap-3">
                <span className="font-bold tracking-widest text-coral">{number}</span>
                <span className="text-sm font-semibold text-navy">{text}</span>
              </div>
            ))}
          </PageContainer>
        </section>

        <section id="how-it-works" className="bg-warm">
          <PageContainer className="py-16 sm:py-20 lg:py-24">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-sm font-bold uppercase tracking-[0.14em] text-teal-700">
                How it works
              </p>
              <h2 className="mt-3 text-3xl font-bold leading-tight tracking-[-0.035em] text-navy sm:text-4xl">
                From scattered experience to a story people can follow.
              </h2>
              <p className="mt-4 text-base leading-7 text-slatebody sm:text-lg">
                Build a useful record in a few clear steps. You stay in control of every claim and share.
              </p>
            </div>

            <ol className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {workflow.map(({ icon: Icon, title, text }, index) => (
                <li key={title} data-gsap-reveal className="landing-step">
                  <div className="flex items-center justify-between gap-4">
                    <span className="landing-step__number">STEP 0{index + 1}</span>
                    <Icon size={21} className="text-teal-700" aria-hidden="true" />
                  </div>
                  <h3 className="mt-7 text-lg font-bold tracking-tight text-navy">{title}</h3>
                  <p className="mt-2 text-sm leading-6 text-slatebody">{text}</p>
                </li>
              ))}
            </ol>
          </PageContainer>
        </section>

        <section id="features" className="border-t border-navy/10 bg-white">
          <PageContainer className="py-16 sm:py-20 lg:py-24">
            <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
              <div className="max-w-2xl">
                <p className="text-sm font-bold uppercase tracking-[0.14em] text-teal-700">
                  Inside Joby AI
                </p>
                <h2 className="mt-3 text-3xl font-bold leading-tight tracking-[-0.035em] text-navy sm:text-4xl">
                  A practical workspace for your next opportunity.
                </h2>
              </div>
              <p className="max-w-md text-base leading-7 text-slatebody">
                Keep the work behind your skills close at hand—from your first profile update
                to a shareable Skills Passport.
              </p>
            </div>

            <div className="mt-10 grid gap-5 md:grid-cols-3">
              {productViews.map((view) => (
                <article key={view.eyebrow} className="landing-product-card">
                  <div className="landing-product-card__image-wrap">
                    <img
                      src={view.image}
                      alt={view.alt}
                      loading="lazy"
                      className="landing-product-card__image"
                    />
                  </div>
                  <div className="p-5 sm:p-6">
                    <p className="text-xs font-bold uppercase tracking-[0.13em] text-teal-700">
                      {view.eyebrow}
                    </p>
                    <h3 className="mt-2 text-lg font-bold leading-snug text-navy">{view.title}</h3>
                  </div>
                </article>
              ))}
            </div>
          </PageContainer>
        </section>

        <section className="bg-warm">
          <PageContainer className="py-16 sm:py-20 lg:py-24">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-sm font-bold uppercase tracking-[0.14em] text-teal-700">
                Built for trust
              </p>
              <h2 className="mt-3 text-3xl font-bold leading-tight tracking-[-0.035em] text-navy sm:text-4xl">
                Useful signals, labeled for what they are.
              </h2>
              <p className="mt-4 text-base leading-7 text-slatebody">
                AI can help organize and assess work. It does not certify ability.
                Each status stays visible so reviewers can understand the source.
              </p>
            </div>

            <div className="mt-10 grid gap-4 sm:grid-cols-2">
              {capabilities.map(({ icon: Icon, title, text }) => (
                <article key={title} data-gsap-reveal className="landing-capability">
                  <span className="landing-capability__icon">
                    <Icon size={20} aria-hidden="true" />
                  </span>
                  <div>
                    <h3 className="text-base font-bold text-navy">{title}</h3>
                    <p className="mt-2 text-sm leading-6 text-slatebody">{text}</p>
                  </div>
                </article>
              ))}
            </div>

            <div className="landing-status-card mt-8">
              {evidenceStatuses.map((status) => (
                <div key={status.label} className="landing-status-row">
                  <EvidenceStatusBadge label={status.label} appearance="explainer" />
                  <p className="text-sm leading-6 text-slatebody">{status.text}</p>
                </div>
              ))}
            </div>
          </PageContainer>
        </section>

        <section className="landing-cta">
          <PageContainer className="flex flex-col items-start justify-between gap-8 py-16 sm:py-20 md:flex-row md:items-center">
            <div className="max-w-2xl">
              <div className="flex items-center gap-2 text-coral">
                <ShieldCheck size={20} aria-hidden="true" />
                <span className="text-sm font-bold uppercase tracking-[0.14em]">Your next step</span>
              </div>
              <h2 className="mt-4 text-3xl font-bold tracking-[-0.035em] text-white sm:text-4xl">
                Turn the work you have done into a profile you can share.
              </h2>
              <p className="mt-4 max-w-xl leading-7 text-white/75">
                Start with your skills. Add evidence when you are ready. Share only what feels right.
              </p>
            </div>
            <ButtonLink href="/signup" size="lg" variant="primary" className="shrink-0">
              Get started
              <ArrowRight size={18} aria-hidden="true" />
            </ButtonLink>
          </PageContainer>
        </section>
      </main>

      <SiteFooter />
    </div>
  )
}
