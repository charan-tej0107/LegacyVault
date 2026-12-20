import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  BellRing,
  Check,
  ChevronDown,
  FolderLock,
  Gauge,
  HeartPulse,
  History,
  Lock,
  NotebookPen,
  Quote,
  Search,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { HeroPreview } from '../components/landing/HeroPreview';
import { Button, Logo } from '../components/ui';
import { useAuth } from '../hooks/useAuth';
import { useDocumentTitle } from '../hooks/useUtils';
import { cn } from '../utils/cn';

const FEATURES = [
  { icon: FolderLock, title: 'My Vault', text: 'Upload IDs, policies, certificates and deeds. Tag, search and preview them in seconds.' },
  { icon: Users, title: 'Trusted Circle', text: 'Keep the people who should be called first, with their priority and notes.' },
  { icon: HeartPulse, title: 'Medical Profile', text: 'Blood group, allergies, medications and doctors on one emergency card.' },
  { icon: NotebookPen, title: 'Personal Instructions', text: 'Write clear guidance for your family about insurance, property and finances.' },
  { icon: BellRing, title: 'Reminder Center', text: 'Never miss a passport renewal, insurance premium, EMI or annual checkup.' },
  { icon: Gauge, title: 'Legacy Readiness Score', text: 'See how prepared you are, with step-by-step suggestions to improve.' },
];

const STEPS = [
  { title: 'Create your vault', text: 'Sign up in under a minute. Your data is private to your account.' },
  { title: 'Add what matters', text: 'Upload documents, add trusted contacts and complete your medical profile.' },
  { title: 'Stay ready', text: 'Follow your readiness score and let reminders handle the renewals.' },
];

const BENEFITS = [
  { icon: Search, title: 'Find anything in seconds', text: 'Global search across documents, contacts, reminders and notes.' },
  { icon: Lock, title: 'Private by design', text: 'Encrypted passwords, authenticated file access and strict per-user data isolation.' },
  { icon: History, title: 'A clear audit trail', text: 'Every upload, edit and deletion is recorded in your activity timeline.' },
];

const TESTIMONIALS = [
  { name: 'Meera K.', role: 'Working professional', quote: 'When my father was hospitalised, we had his medical history and insurance policy ready in two minutes.' },
  { name: 'Daniel R.', role: 'Student abroad', quote: 'My passport, visa and university papers live in one place. The expiry reminders already saved me once.' },
  { name: 'Sunita & Raj', role: 'Parents of two', quote: 'The readiness score turned a daunting job into a checklist we finished over one weekend.' },
];

const PLANS = [
  { name: 'Free', price: '₹0', text: 'Everything you need to get started.', features: ['1 GB secure storage', 'Up to 5 trusted contacts', 'Readiness score', 'Reminders'] },
  { name: 'Plus', price: '₹149', text: 'For individuals who want peace of mind.', features: ['20 GB secure storage', 'Unlimited contacts', 'Priority support', 'Everything in Free'], featured: true },
  { name: 'Family', price: '₹399', text: 'One vault plan for the whole family.', features: ['100 GB shared storage', 'Up to 6 members', 'Family instructions', 'Everything in Plus'] },
];

const FAQS = [
  { q: 'Is LegacyVault a password manager?', a: 'No. LegacyVault organises documents and important information. Keep passwords in a dedicated password manager.' },
  { q: 'Is this a legal will?', a: 'No. LegacyVault helps you organise information and instructions, but it does not replace a legally valid will.' },
  { q: 'Who can see my documents?', a: 'Only you. Every file is served through an authenticated endpoint that checks you own it.' },
  { q: 'What file types can I upload?', a: 'PDF, JPG, PNG, WebP, TXT and Word documents up to 10 MB each.' },
  { q: 'Can my family access the vault in an emergency?', a: 'Emergency access and shared family vaults are on our roadmap. Today, your Trusted Circle shows who should be contacted.' },
];

const fadeUp = {
  initial: { opacity: 0, y: 16 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-60px' },
  transition: { duration: 0.4 },
};

function SectionHeading({ eyebrow, title, text }) {
  return (
    <motion.div {...fadeUp} className="mx-auto max-w-2xl text-center">
      <p className="text-sm font-semibold tracking-wider text-emerald-600 uppercase">{eyebrow}</p>
      <h2 className="mt-2 text-3xl font-semibold tracking-tight text-ink sm:text-4xl">{title}</h2>
      {text && <p className="mt-4 text-muted">{text}</p>}
    </motion.div>
  );
}

function FaqItem({ q, a }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border-b border-line">
      <button type="button" onClick={() => setOpen((o) => !o)} className="flex w-full items-center justify-between gap-4 py-5 text-left" aria-expanded={open}>
        <span className="font-medium text-ink">{q}</span>
        <ChevronDown className={cn('h-5 w-5 shrink-0 text-muted transition-transform', open && 'rotate-180')} />
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.p initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden pb-5 text-sm text-muted">
            {a}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function LandingPage() {
  useDocumentTitle();
  const { isAuthenticated } = useAuth();
  const ctaTo = isAuthenticated ? '/app/dashboard' : '/register';

  return (
    <div className="bg-canvas">
      {/* Navbar */}
      <header className="fixed inset-x-0 top-0 z-40 border-b border-white/10 bg-navy-950/80 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Logo light />
          <nav className="hidden items-center gap-8 text-sm text-navy-200 md:flex">
            {['Features', 'How it works', 'Pricing', 'FAQ'].map((item) => (
              <a key={item} href={`#${item.toLowerCase().replace(/\s+/g, '-')}`} className="transition hover:text-white">
                {item}
              </a>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            {isAuthenticated ? (
              <Button as={Link} to="/app/dashboard" size="sm">
                Open dashboard
              </Button>
            ) : (
              <>
                <Link to="/login" className="px-3 text-sm font-medium text-navy-100 hover:text-white">
                  Log in
                </Link>
                <Button as={Link} to="/register" size="sm">
                  Get started
                </Button>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden bg-navy-950 pt-32 pb-24 sm:pt-40">
        <div className="absolute top-0 left-1/2 h-[36rem] w-[60rem] -translate-x-1/2 rounded-full bg-emerald-500/15 blur-3xl" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-16 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
            <span className="inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3 py-1 text-xs font-medium text-emerald-300">
              <ShieldCheck className="h-3.5 w-3.5" /> Emergency preparedness, simplified
            </span>
            <h1 className="mt-6 text-4xl font-semibold tracking-tight text-white sm:text-5xl lg:text-6xl">
              Secure your digital legacy. <span className="text-emerald-400">Protect what matters most.</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg text-navy-200">
              Important papers are scattered across Drive, email, WhatsApp and filing cabinets. LegacyVault brings your documents, trusted contacts, medical details and reminders into one secure place, so your family can find what they need when it matters.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button as={Link} to={ctaTo} size="lg">
                Create your free vault <ArrowRight className="h-4 w-4" />
              </Button>
              <Button as="a" href="#how-it-works" size="lg" variant="secondary" className="!border-white/15 !bg-white/5 !text-white hover:!bg-white/10">
                See how it works
              </Button>
            </div>
            <p className="mt-6 flex items-center gap-4 text-sm text-navy-300">
              <span className="flex items-center gap-1.5">
                <Check className="h-4 w-4 text-emerald-400" /> Free forever plan
              </span>
              <span className="flex items-center gap-1.5">
                <Check className="h-4 w-4 text-emerald-400" /> No credit card
              </span>
            </p>
          </motion.div>
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.15 }}>
            <HeroPreview />
          </motion.div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
        <SectionHeading eyebrow="Features" title="Everything your family would need, in one vault" text="Built for working professionals, families, students abroad, senior citizens and business owners." />
        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map(({ icon: Icon, title, text }, i) => (
            <motion.div key={title} {...fadeUp} transition={{ duration: 0.4, delay: i * 0.05 }} className="card p-6 transition hover:-translate-y-1 hover:shadow-elevated">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10">
                <Icon className="h-5 w-5" />
              </span>
              <h3 className="mt-5 font-semibold text-ink">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{text}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="border-y border-line bg-surface py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading eyebrow="How it works" title="Ready in three simple steps" />
          <div className="mt-14 grid gap-8 md:grid-cols-3">
            {STEPS.map((step, i) => (
              <motion.div key={step.title} {...fadeUp} transition={{ duration: 0.4, delay: i * 0.1 }} className="relative text-center">
                <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-navy-900 text-lg font-semibold text-white dark:bg-emerald-600">{i + 1}</span>
                <h3 className="mt-5 font-semibold text-ink">{step.title}</h3>
                <p className="mt-2 text-sm text-muted">{step.text}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits + screenshot */}
      <section className="mx-auto grid max-w-7xl items-center gap-16 px-4 py-24 sm:px-6 lg:grid-cols-2 lg:px-8">
        <div>
          <SectionHeading eyebrow="Why LegacyVault" title="Peace of mind, not paperwork" />
          <div className="mt-10 space-y-6">
            {BENEFITS.map(({ icon: Icon, title, text }) => (
              <motion.div key={title} {...fadeUp} className="flex gap-4">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white">
                  <Icon className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="font-semibold text-ink">{title}</h3>
                  <p className="mt-1 text-sm text-muted">{text}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
        <motion.div {...fadeUp} className="rounded-3xl bg-navy-950 p-6 sm:p-10">
          <HeroPreview />
        </motion.div>
      </section>

      {/* Testimonials */}
      <section className="border-y border-line bg-surface py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading eyebrow="Testimonials" title="Trusted by people who plan ahead" />
          <div className="mt-14 grid gap-5 md:grid-cols-3">
            {TESTIMONIALS.map((t, i) => (
              <motion.figure key={t.name} {...fadeUp} transition={{ duration: 0.4, delay: i * 0.08 }} className="card p-6">
                <Quote className="h-6 w-6 text-emerald-500" />
                <blockquote className="mt-4 text-sm leading-relaxed text-ink">“{t.quote}”</blockquote>
                <figcaption className="mt-5 text-sm">
                  <span className="font-semibold text-ink">{t.name}</span>
                  <span className="block text-muted">{t.role}</span>
                </figcaption>
              </motion.figure>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing (UI only) */}
      <section id="pricing" className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
        <SectionHeading eyebrow="Pricing" title="Simple, honest pricing" text="Start free. Upgrade when you need more space." />
        <div className="mt-14 grid gap-5 md:grid-cols-3">
          {PLANS.map((plan) => (
            <motion.div
              key={plan.name}
              {...fadeUp}
              className={cn('card relative flex flex-col p-7', plan.featured && 'border-emerald-500 ring-4 ring-emerald-500/10')}
            >
              {plan.featured && <span className="absolute -top-3 left-7 rounded-full bg-emerald-600 px-3 py-0.5 text-xs font-medium text-white">Most popular</span>}
              <h3 className="font-semibold text-ink">{plan.name}</h3>
              <p className="mt-1 text-sm text-muted">{plan.text}</p>
              <p className="mt-6 text-4xl font-semibold tracking-tight text-ink">
                {plan.price}
                <span className="text-sm font-normal text-muted">/month</span>
              </p>
              <ul className="mt-6 flex-1 space-y-3 text-sm">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-center gap-2 text-ink">
                    <Check className="h-4 w-4 text-emerald-600" /> {f}
                  </li>
                ))}
              </ul>
              <Button as={Link} to={ctaTo} variant={plan.featured ? 'primary' : 'secondary'} className="mt-8 w-full">
                Get started
              </Button>
            </motion.div>
          ))}
        </div>
        <p className="mt-6 text-center text-xs text-muted">Pricing is illustrative. Billing is not part of this MVP.</p>
      </section>

      {/* FAQ */}
      <section id="faq" className="border-t border-line bg-surface py-24">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <SectionHeading eyebrow="FAQ" title="Questions, answered" />
          <div className="mt-10">
            {FAQS.map((f) => (
              <FaqItem key={f.q} {...f} />
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="px-4 py-24 sm:px-6 lg:px-8">
        <motion.div {...fadeUp} className="relative mx-auto max-w-5xl overflow-hidden rounded-3xl bg-navy-950 px-8 py-16 text-center">
          <div className="absolute -top-24 left-1/2 h-64 w-[40rem] -translate-x-1/2 rounded-full bg-emerald-500/25 blur-3xl" />
          <h2 className="relative text-3xl font-semibold tracking-tight text-white sm:text-4xl">Start protecting what matters today</h2>
          <p className="relative mx-auto mt-4 max-w-xl text-navy-200">It takes ten minutes to give your family the clarity they’ll need someday.</p>
          <Button as={Link} to={ctaTo} size="lg" className="relative mt-8">
            Create your free vault <ArrowRight className="h-4 w-4" />
          </Button>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 px-4 py-10 sm:flex-row sm:px-6 lg:px-8">
          <Logo />
          <nav className="flex gap-6 text-sm text-muted">
            <a href="#features" className="hover:text-ink">Features</a>
            <a href="#pricing" className="hover:text-ink">Pricing</a>
            <a href="#faq" className="hover:text-ink">FAQ</a>
            <Link to="/login" className="hover:text-ink">Log in</Link>
          </nav>
          <p className="text-sm text-muted">© {new Date().getFullYear()} LegacyVault. Built with the MERN stack.</p>
        </div>
      </footer>
    </div>
  );
}
