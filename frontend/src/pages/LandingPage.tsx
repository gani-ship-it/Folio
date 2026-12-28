import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowDown,
  ArrowUpRight,
  Check,
  ChevronDown,
  FileDown,
  Layers,
  LayoutTemplate,
  LockOpen,
} from 'lucide-react';
import { TEMPLATE_CONFIGS, TEMPLATE_BY_ID } from '@/data/templates';
import type { TemplateConfig, TemplateId } from '@/types/template';
import { useTemplateSelectionStore } from '@/store/useTemplateSelectionStore';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { ResumePreviewRenderer } from '@/components/templates/ResumePreviewRenderer';
import { TemplateCard } from '@/components/templates/TemplateCard';
import { TemplatePreviewModal } from '@/components/templates/TemplatePreviewModal';
import { Reveal, WordReveal } from '@/components/ui/Reveal';
import { Magnetic } from '@/components/ui/Magnetic';

const MARQUEE_ITEMS = [
  'CREATE',
  'CUSTOMIZE',
  'PREVIEW A4',
  'DOWNLOAD FREE',
  'NO PAYWALLS',
  'ATS-READY',
  'LOCAL-FIRST',
  'REPEAT',
];

const BENEFITS = [
  {
    index: '01',
    icon: FileDown,
    title: 'Free PDF downloads',
    description: 'Crisp A4 PDFs with selectable text and working links at zero cost.',
  },
  {
    index: '02',
    icon: LockOpen,
    title: 'No mandatory sign-up',
    description: 'Draft directly in your browser without creating an account first.',
  },
  {
    index: '03',
    icon: LayoutTemplate,
    title: '5 structured templates',
    description: 'Clean single-column ATS and two-column layouts ready to inspect.',
  },
  {
    index: '04',
    icon: Layers,
    title: 'Easy step editing',
    description: 'Guided sections that preserve every entered field across template switches.',
  },
];

const HOW_IT_WORKS = [
  {
    step: '01',
    title: 'Choose a template',
    description:
      'Compare Classic, Modern, Minimal, Professional, and Technical side by side with real sample content.',
  },
  {
    step: '02',
    title: 'Enter your details',
    description:
      'Work through structured sections step by step. Your data stays intact even if you switch layouts.',
  },
  {
    step: '03',
    title: 'Preview and download',
    description:
      'Verify the final A4 page layout and download a clean PDF directly—with zero paywall gates.',
  },
];

const FEATURES = [
  {
    index: '01',
    title: 'Live resume preview',
    status: 'Available now',
    live: true,
    description:
      'Inspect real A4 document proportions and typography across all five templates before starting.',
  },
  {
    index: '02',
    title: 'Autosave',
    status: 'Available now',
    live: true,
    description:
      'Local IndexedDB draft persistence with clear “Saved locally” status so refreshes never wipe progress.',
  },
  {
    index: '03',
    title: 'Template switching',
    status: 'Available now',
    live: true,
    description:
      'Switch between Classic, Modern, Minimal, Professional, and Technical at any time without losing entered data.',
  },
  {
    index: '04',
    title: 'PDF export',
    status: 'Available now',
    live: true,
    description:
      'Backend Chromium A4 PDF rendering with selectable text, accurate margins, and clickable hyperlinks.',
  },
  {
    index: '05',
    title: 'Optional AI writing assistance',
    status: 'Stage 5',
    live: false,
    description:
      'User-controlled suggestions for summaries, bullet points, and grammar—never overwriting text automatically.',
  },
];

const AUDIENCE = [
  {
    index: '01',
    title: 'Students',
    description:
      'Highlight coursework, academic projects, internships, and technical skills clearly.',
  },
  {
    index: '02',
    title: 'Freshers',
    description:
      'Present clean, ATS-friendly single-column layouts that emphasize potential and project outcomes.',
  },
  {
    index: '03',
    title: 'Experienced pros',
    description:
      'Organize multi-role career progression, measurable impact, and executive summaries cleanly.',
  },
  {
    index: '04',
    title: 'Career changers',
    description:
      'Keep transferable skills, summaries, and projects prominent while switching freely between layouts.',
  },
];

const FAQS = [
  {
    question: 'Is Folio really free to use and download?',
    answer:
      'Yes. Core resume building and PDF downloads are completely free with no hidden download paywalls or watermarks.',
  },
  {
    question: 'Do I have to create an account to build a resume?',
    answer:
      'No. Guest access is a core requirement. Registration will remain optional for users who want cloud backup and multi-device sync.',
  },
  {
    question: 'Where is my resume data stored if I use it as a guest?',
    answer:
      'Guest drafts and uploaded photos are stored locally in your browser using IndexedDB. Clearing browser storage or switching devices will not carry local drafts over unless you back them up or sign in.',
  },
  {
    question: 'Will switching templates erase any of my information?',
    answer:
      'No. The underlying data model is template-independent. Hidden fields and uploaded photos are preserved even when you switch to a template that does not display them.',
  },
  {
    question: 'Are AI features required?',
    answer:
      'No. AI writing assistance is completely optional and user-controlled. Core resume creation and PDF export work without any AI features.',
  },
];

export function LandingPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { setSelectedTemplateId } = useTemplateSelectionStore();
  const [heroTemplateId, setHeroTemplateId] = useState<TemplateId>('modern');
  const [previewTemplate, setPreviewTemplate] = useState<TemplateConfig | null>(null);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const [scrollY, setScrollY] = useState(0);

  useEffect(() => {
    if (location.hash) {
      const id = location.hash.slice(1);
      const target = document.getElementById(id);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
      }
    }
  }, [location.hash]);

  // Parallax Scrolling listener (clamped to hero scroll range, disabled for reduced-motion)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let rafId = 0;
    const updateParallax = () => {
      rafId = 0;
      setScrollY(Math.min(700, Math.max(0, window.scrollY)));
    };
    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateParallax);
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  const handleUseTemplate = (template: TemplateConfig) => {
    setSelectedTemplateId(template.id);
    navigate(`/create?template=${template.id}`);
  };

  return (
    <div>
      {/* 2. Hero — Animated Background + Parallax + Word Reveal + Floating Specimen + Magnetic CTAs */}
      <section className="relative overflow-hidden border-b-[3px] border-line brutal-grid-animated bg-canvas">
        {/* Subtle Animated & Parallax Background Geometric Shapes */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
          style={{ transform: `translate3d(0, ${(scrollY * 0.18).toFixed(1)}px, 0)` }}
        >
          <div className="absolute -top-12 right-[6%] h-44 w-44 border-2 border-brand/25 bg-brand-soft/35 animate-float-slow" />
          <div className="absolute top-[52%] -left-10 h-32 w-32 border-2 border-line/15 bg-surface animate-float" />
          <div className="hidden lg:block absolute bottom-12 right-[44%] h-14 w-14 border-2 border-brand/30 bg-brand/10 animate-float-slow" />
        </div>

        <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-12 sm:py-18 lg:py-22">
          <div className="grid grid-cols-1 lg:grid-cols-[1.12fr_0.88fr] gap-10 lg:gap-12 items-start">
            <div className="space-y-7">
              <Reveal delayMs={40}>
                <div className="inline-flex items-center gap-2.5 bg-brand text-white border-2 border-line px-3 py-1.5 text-xs font-extrabold uppercase tracking-[0.12em] brutal-shadow-sm">
                  <span className="h-2 w-2 bg-white animate-pulse" />
                  <span>SEC.01 // FREE RESUME SYSTEM</span>
                </div>
              </Reveal>

              <h1 className="font-display text-4xl sm:text-6xl lg:text-[62px] font-extrabold tracking-[-0.04em] text-ink leading-[1.02] uppercase">
                <WordReveal
                  text="Build a resume that moves your career forward."
                  highlightLastWord
                  startDelayMs={60}
                  stepMs={48}
                />
              </h1>

              <Reveal delayMs={260}>
                <p className="max-w-xl bg-surface-elevated border-2 border-line p-5 text-base sm:text-lg font-medium text-ink leading-relaxed brutal-shadow-sm">
                  Raw clarity, zero dark patterns. Compare five structured templates, draft
                  privately in your browser without registering, and download clean A4 PDFs for
                  free.
                </p>
              </Reveal>

              <Reveal delayMs={340}>
                <div className="flex flex-wrap items-center gap-4">
                  <Magnetic strength={6}>
                    <Button variant="primary" size="lg" onClick={() => navigate('/editor')}>
                      Create my resume
                      <ArrowUpRight className="h-4 w-4" />
                    </Button>
                  </Magnetic>
                  <Magnetic strength={5}>
                    <Button
                      variant="secondary"
                      size="lg"
                      onClick={() => {
                        document
                          .getElementById('template-showcase')
                          ?.scrollIntoView({ behavior: 'smooth' });
                      }}
                    >
                      Explore templates
                      <ArrowDown className="h-4 w-4" />
                    </Button>
                  </Magnetic>
                </div>
              </Reveal>

              <Reveal delayMs={420}>
                <div className="grid grid-cols-1 sm:grid-cols-3 border-2 border-line bg-surface-elevated">
                  <div className="p-3.5 border-b-2 sm:border-b-0 sm:border-r-2 border-line flex items-center gap-2 text-xs font-bold uppercase tracking-[0.04em] text-ink">
                    <Check className="h-4 w-4 text-brand shrink-0" />
                    <span>Free PDF export</span>
                  </div>
                  <div className="p-3.5 border-b-2 sm:border-b-0 sm:border-r-2 border-line flex items-center gap-2 text-xs font-bold uppercase tracking-[0.04em] text-ink">
                    <Check className="h-4 w-4 text-brand shrink-0" />
                    <span>No mandatory login</span>
                  </div>
                  <div className="p-3.5 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.04em] text-ink">
                    <Check className="h-4 w-4 text-brand shrink-0" />
                    <span>Local-first drafts</span>
                  </div>
                </div>
              </Reveal>
            </div>

            {/* Foreground Parallax + Gentle Floating Specimen */}
            <div
              style={{ transform: `translate3d(0, ${(-scrollY * 0.05).toFixed(1)}px, 0)` }}
            >
              <Reveal delayMs={160}>
                <div className="animate-float bg-surface-elevated border-[3px] border-line brutal-shadow-lg">
                  <div className="flex items-center justify-between px-4 py-2.5 border-b-2 border-line bg-ink text-canvas">
                    <span className="font-display text-[11px] font-extrabold uppercase tracking-[0.14em]">
                      LIVE TEMPLATE SPECIMEN
                    </span>
                    <span className="text-[11px] font-bold uppercase tracking-[0.1em] text-brand-soft-text bg-brand-soft px-2 py-0.5 border border-line">
                      A4 / 210×297MM
                    </span>
                  </div>

                  <div
                    className="flex flex-wrap sm:flex-nowrap border-b-2 border-line bg-surface"
                    role="tablist"
                    aria-label="Hero template preview selector"
                  >
                    {TEMPLATE_CONFIGS.map((tpl, idx) => {
                      const active = tpl.id === heroTemplateId;
                      return (
                        <button
                          key={tpl.id}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          onClick={() => setHeroTemplateId(tpl.id)}
                          className={`flex-1 min-w-[82px] py-2.5 px-2 text-[11px] font-extrabold uppercase tracking-[0.06em] transition-colors duration-100 cursor-pointer ${
                            idx > 0 ? 'border-l-2 border-line' : ''
                          } ${
                            active
                              ? 'bg-brand text-white'
                              : 'bg-surface-elevated text-ink hover:bg-brand-soft hover:text-brand-soft-text'
                          }`}
                        >
                          {tpl.name}
                        </button>
                      );
                    })}
                  </div>

                  <div className="p-4 sm:p-5 bg-surface overflow-hidden">
                    <div key={heroTemplateId} className="animate-specimen-in">
                      <ResumePreviewRenderer templateId={heroTemplateId} scaleMode="hero" />
                    </div>
                  </div>

                  <div className="px-4 py-3 border-t-2 border-line bg-canvas flex items-center justify-between gap-3 text-xs">
                    <span className="font-bold uppercase tracking-[0.06em] text-ink">
                      {TEMPLATE_BY_ID[heroTemplateId].name} ·{' '}
                      {TEMPLATE_BY_ID[heroTemplateId].photoLabel}
                    </span>
                    <button
                      type="button"
                      onClick={() => setPreviewTemplate(TEMPLATE_BY_ID[heroTemplateId])}
                      className="font-display font-extrabold uppercase tracking-[0.08em] text-brand hover:underline cursor-pointer shrink-0"
                    >
                      Inspect sheet ↗
                    </button>
                  </div>
                </div>
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      {/* 8. Infinite Marquee Ticker */}
      <div
        className="marquee-wrapper overflow-hidden border-b-[3px] border-line bg-ink text-canvas py-3 select-none"
        aria-label="Core workflow highlights"
      >
        <div className="animate-marquee items-center">
          {[0, 1].map((dup) => (
            <div key={dup} className="flex items-center shrink-0" aria-hidden={dup === 1}>
              {MARQUEE_ITEMS.map((item) => (
                <span
                  key={`${dup}-${item}`}
                  className="inline-flex items-center gap-5 px-5 font-display text-xs sm:text-sm font-extrabold uppercase tracking-[0.16em]"
                >
                  <span>{item}</span>
                  <span className="inline-block h-2.5 w-2.5 bg-brand border border-white/40" />
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* 3. Benefits Strip — Raw 4-Column Structural Band */}
      <section className="border-b-[3px] border-line bg-surface">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-12">
          <Reveal>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border-2 border-line bg-surface-elevated brutal-shadow-md">
              {BENEFITS.map((benefit, idx) => {
                const Icon = benefit.icon;
                return (
                  <div
                    key={benefit.title}
                    className={`group p-6 flex flex-col justify-between gap-4 transition-colors duration-150 hover:bg-brand-soft/45 ${
                      idx < 3 ? 'border-b-2 lg:border-b-0 lg:border-r-2 border-line' : ''
                    } ${idx === 0 || idx === 2 ? 'sm:border-r-2 lg:border-r-2 border-line' : ''} ${
                      idx === 1 ? 'sm:border-r-0 lg:border-r-2' : ''
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="bg-brand text-white px-2 py-0.5 border-2 border-line font-display text-xs font-extrabold tabular-nums transition-transform duration-150 group-hover:-translate-y-0.5">
                        {benefit.index}
                      </span>
                      <Icon className="h-5 w-5 text-ink transition-transform duration-150 group-hover:scale-110" />
                    </div>
                    <div>
                      <h2 className="font-display text-base font-extrabold uppercase tracking-tight text-ink">
                        {benefit.title}
                      </h2>
                      <p className="mt-2 text-sm text-ink-muted leading-relaxed">
                        {benefit.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </Reveal>
        </div>
      </section>

      {/* 4. How It Works — Asymmetric Header + 3-Block Grid */}
      <section className="border-b-[3px] border-line bg-canvas">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
          <Reveal>
            <div className="grid grid-cols-1 lg:grid-cols-[1.2fr_0.8fr] gap-6 items-end">
              <div>
                <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-brand">
                  SEC.02 // WORKFLOW
                </p>
                <h2 className="mt-2 font-display text-3xl sm:text-5xl font-extrabold uppercase tracking-[-0.03em] text-ink leading-[1.04]">
                  <WordReveal
                    text="Three blunt steps to an A4 PDF."
                    triggerOnScroll
                    stepMs={45}
                  />
                </h2>
              </div>
              <p className="text-sm sm:text-base font-medium text-ink-muted border-l-[3px] border-brand pl-4">
                Your career data stays completely separate from template layout rules—switch styles
                midway without rewriting anything.
              </p>
            </div>
          </Reveal>

          <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
            {HOW_IT_WORKS.map((item, idx) => (
              <Reveal key={item.step} delayMs={idx * 100}>
                <div
                  className={`h-full border-2 border-line p-6 sm:p-7 brutal-shadow-md flex flex-col justify-between gap-6 transition-[transform,box-shadow] duration-150 hover:-translate-x-[2px] hover:-translate-y-[2px] hover:shadow-[7px_7px_0px_var(--color-shadow)] ${
                    idx === 1 ? 'bg-brand-soft' : 'bg-surface-elevated'
                  }`}
                >
                  <div className="flex items-center justify-between border-b-2 border-line pb-4">
                    <span className="font-display text-3xl font-extrabold text-brand tabular-nums">
                      {item.step}
                    </span>
                    <span className="text-[11px] font-extrabold uppercase tracking-[0.12em] text-ink">
                      STEP_{item.step}
                    </span>
                  </div>
                  <div>
                    <h3 className="font-display text-xl font-extrabold uppercase tracking-tight text-ink">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm text-ink-muted leading-relaxed">{item.description}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Template Showcase — Staggered Reveal */}
      <section
        id="template-showcase"
        className="border-b-[3px] border-line brutal-grid-surface bg-surface scroll-mt-18"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
          <Reveal>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 border-b-2 border-line pb-8">
              <div className="max-w-2xl">
                <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-brand">
                  SEC.03 // TEMPLATE ARCHIVE
                </p>
                <h2 className="mt-2 font-display text-3xl sm:text-5xl font-extrabold uppercase tracking-[-0.03em] text-ink leading-[1.04]">
                  <WordReveal
                    text="Five real layouts. Zero mockups."
                    triggerOnScroll
                    stepMs={45}
                  />
                </h2>
                <p className="mt-3 text-sm sm:text-base font-medium text-ink-muted">
                  Every card below renders live HTML/CSS specimen output—never a stock graphic.
                </p>
              </div>
              <Magnetic strength={5}>
                <Button variant="ink" size="md" onClick={() => navigate('/templates')}>
                  Open full gallery
                  <ArrowUpRight className="h-4 w-4" />
                </Button>
              </Magnetic>
            </div>
          </Reveal>

          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
            {TEMPLATE_CONFIGS.map((template, idx) => (
              <Reveal key={template.id} delayMs={idx * 100}>
                <TemplateCard
                  template={template}
                  onPreview={setPreviewTemplate}
                  onUseTemplate={handleUseTemplate}
                />
              </Reveal>
            ))}

            {/* 6th architectural spec matrix cell */}
            <Reveal delayMs={TEMPLATE_CONFIGS.length * 100}>
              <aside className="h-full flex flex-col justify-between bg-ink text-canvas border-2 border-line brutal-shadow-accent p-6 transition-[transform,box-shadow] duration-150 hover:-translate-x-[2px] hover:-translate-y-[2px]">
                <div>
                  <div className="inline-block bg-brand text-white px-2.5 py-1 text-[11px] font-extrabold uppercase tracking-[0.12em]">
                    SPEC MATRIX // 05
                  </div>
                  <h3 className="mt-4 font-display text-2xl font-extrabold uppercase tracking-tight">
                    Compare rules at a glance
                  </h3>
                  <p className="mt-2 text-sm opacity-80 leading-relaxed">
                    All five formats share one template-independent data model.
                  </p>

                  <div className="mt-6 border-t-2 border-current/25 divide-y divide-current/20 text-xs">
                    {TEMPLATE_CONFIGS.map((tpl) => (
                      <div
                        key={tpl.id}
                        className="py-2.5 flex items-center justify-between gap-3"
                      >
                        <span className="font-extrabold uppercase tracking-wider">{tpl.name}</span>
                        <span className="opacity-85 font-medium text-right">
                          {tpl.layout === 'two-column' ? '2-COL' : '1-COL'} ·{' '}
                          {tpl.atsFriendly ? 'ATS' : 'EXEC'} ·{' '}
                          {tpl.photoSupport === 'none' ? 'NO PHOTO' : 'PHOTO'}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-6 mt-6 border-t-2 border-current/25">
                  <Button
                    variant="primary"
                    className="w-full"
                    onClick={() => navigate('/templates')}
                  >
                    Filter gallery
                    <ArrowUpRight className="h-4 w-4" />
                  </Button>
                </div>
              </aside>
            </Reveal>
          </div>
        </div>
      </section>

      {/* 6. Features — Asymmetric Sticky Split */}
      <section id="features" className="border-b-[3px] border-line bg-canvas scroll-mt-18">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-[0.82fr_1.18fr] gap-10 lg:gap-14 items-start">
            <Reveal direction="left" className="lg:sticky lg:top-24">
              <div className="bg-surface border-2 border-line p-6 sm:p-8 brutal-shadow-md">
                <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-brand">
                  SEC.04 // SYSTEM FEATURES
                </p>
                <h2 className="mt-3 font-display text-3xl sm:text-4xl font-extrabold uppercase tracking-[-0.03em] text-ink leading-[1.06]">
                  <WordReveal
                    text="Built to protect your data at every step."
                    triggerOnScroll
                    stepMs={40}
                  />
                </h2>
                <p className="mt-4 text-sm sm:text-base text-ink-muted leading-relaxed">
                  Developed in verified stages. Labels below show what is live today versus upcoming
                  optional AI and cloud sync milestones.
                </p>
              </div>
            </Reveal>

            <Reveal delayMs={90}>
              <div className="border-2 border-line bg-surface-elevated divide-y-2 divide-line brutal-shadow-md">
                {FEATURES.map((feature) => (
                  <div
                    key={feature.title}
                    className="group p-6 sm:p-7 grid grid-cols-1 sm:grid-cols-[64px_1fr] gap-4 items-start transition-colors duration-150 hover:bg-brand-soft/35"
                  >
                    <div className="inline-flex h-11 w-12 items-center justify-center bg-brand text-white border-2 border-line font-display text-sm font-extrabold tabular-nums transition-transform duration-150 group-hover:translate-x-[2px] group-hover:-translate-y-[2px]">
                      {feature.index}
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="font-display text-lg font-extrabold uppercase tracking-tight text-ink">
                          {feature.title}
                        </h3>
                        <Badge variant={feature.live ? 'accent' : 'neutral'}>
                          {feature.status}
                        </Badge>
                      </div>
                      <p className="mt-2 text-sm text-ink-muted leading-relaxed">
                        {feature.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* 7. Audience — Bold 4-Block Grid */}
      <section className="border-b-[3px] border-line bg-surface">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
          <Reveal>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-brand">
                  SEC.05 // AUDIENCE
                </p>
                <h2 className="mt-2 font-display text-3xl sm:text-4xl font-extrabold uppercase tracking-[-0.03em] text-ink">
                  <WordReveal
                    text="Built for every career stage."
                    triggerOnScroll
                    stepMs={45}
                  />
                </h2>
              </div>
            </div>
          </Reveal>

          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {AUDIENCE.map((group, idx) => (
              <Reveal key={group.title} delayMs={idx * 90}>
                <div className="h-full bg-surface-elevated border-2 border-line p-6 brutal-shadow-sm flex flex-col justify-between gap-4 transition-[transform,box-shadow] duration-150 hover:-translate-x-[2px] hover:-translate-y-[2px] hover:shadow-[5px_5px_0px_var(--color-shadow)]">
                  <span className="font-display text-2xl font-extrabold text-brand tabular-nums">
                    /{group.index}
                  </span>
                  <div>
                    <h3 className="font-display text-lg font-extrabold uppercase tracking-tight text-ink">
                      {group.title}
                    </h3>
                    <p className="mt-2 text-sm text-ink-muted leading-relaxed">
                      {group.description}
                    </p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Transparency */}
      <section id="pricing" className="border-b-[3px] border-line bg-canvas scroll-mt-18">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
          <Reveal>
            <div className="border-[3px] border-line bg-surface-elevated brutal-shadow-lg grid grid-cols-1 lg:grid-cols-[0.9fr_1.1fr]">
              <div className="p-7 sm:p-10 border-b-[3px] lg:border-b-0 lg:border-r-[3px] border-line flex flex-col justify-between gap-6">
                <div>
                  <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-brand">
                    SEC.06 // TRANSPARENT PRICING
                  </p>
                  <h2 className="mt-3 font-display text-3xl sm:text-4xl font-extrabold uppercase tracking-[-0.03em] text-ink leading-[1.06]">
                    <WordReveal
                      text="Free core tools. Zero PDF paywalls."
                      triggerOnScroll
                      stepMs={45}
                    />
                  </h2>
                  <p className="mt-4 text-sm sm:text-base text-ink-muted leading-relaxed">
                    Never hit a surprise checkout screen when downloading your resume. Optional
                    accounts will add cloud backup and sync in Stage 4.
                  </p>
                </div>
                <div className="inline-flex w-fit items-center gap-2 bg-brand text-white border-2 border-line px-3 py-1.5 text-xs font-extrabold uppercase tracking-[0.1em]">
                  NO WATERMARKS // NO CREDIT CARD
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2">
                <div className="p-7 sm:p-8 border-b-2 sm:border-b-0 sm:border-r-2 border-line bg-brand-soft flex flex-col justify-between">
                  <div>
                    <span className="inline-block bg-brand text-white border-2 border-line px-2 py-0.5 text-[11px] font-extrabold uppercase tracking-[0.1em]">
                      GUEST & CORE
                    </span>
                    <p className="mt-4 font-display text-5xl font-extrabold text-ink">$0</p>
                  </div>
                  <ul className="mt-6 space-y-2.5 text-sm font-semibold text-ink">
                    <li className="flex items-center gap-2">
                      <Check className="h-4 w-4 text-brand shrink-0" />
                      All 5 resume templates
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="h-4 w-4 text-brand shrink-0" />
                      Local browser drafts
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="h-4 w-4 text-brand shrink-0" />
                      Free A4 PDF downloads
                    </li>
                  </ul>
                </div>

                <div className="p-7 sm:p-8 bg-surface flex flex-col justify-between">
                  <div>
                    <span className="inline-block bg-surface-elevated text-ink border-2 border-line px-2 py-0.5 text-[11px] font-extrabold uppercase tracking-[0.1em]">
                      OPTIONAL SYNC (STAGE 4)
                    </span>
                    <p className="mt-4 font-display text-4xl font-extrabold uppercase text-ink">
                      Optional
                    </p>
                  </div>
                  <ul className="mt-6 space-y-2.5 text-sm font-medium text-ink-muted">
                    <li className="flex items-center gap-2">
                      <Check className="h-4 w-4 text-brand shrink-0" />
                      Cloud resume backup
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="h-4 w-4 text-brand shrink-0" />
                      Multi-device access
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="h-4 w-4 text-brand shrink-0" />
                      Safe guest draft migration
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 8. FAQ */}
      <section id="faq" className="border-b-[3px] border-line bg-surface scroll-mt-18">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-[0.75fr_1.25fr] gap-10 items-start">
            <Reveal direction="left">
              <div>
                <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-brand">
                  SEC.07 // FAQ
                </p>
                <h2 className="mt-2 font-display text-3xl sm:text-4xl font-extrabold uppercase tracking-[-0.03em] text-ink">
                  <WordReveal
                    text="Pricing, privacy & storage."
                    triggerOnScroll
                    stepMs={45}
                  />
                </h2>
                <p className="mt-3 text-sm text-ink-muted leading-relaxed">
                  Direct answers on guest drafts, data preservation, and optional accounts.
                </p>
              </div>
            </Reveal>

            <Reveal delayMs={80}>
              <div className="border-2 border-line bg-surface-elevated divide-y-2 divide-line brutal-shadow-md">
                {FAQS.map((faq, idx) => {
                  const isOpen = openFaqIndex === idx;
                  return (
                    <div key={faq.question}>
                      <button
                        type="button"
                        onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                        aria-expanded={isOpen}
                        className="w-full flex items-center justify-between gap-4 px-6 py-4 text-left hover:bg-brand-soft/60 transition-colors duration-100 cursor-pointer"
                      >
                        <span className="font-display text-sm sm:text-base font-bold text-ink">
                          {faq.question}
                        </span>
                        <ChevronDown
                          className={`h-5 w-5 text-ink shrink-0 transition-transform duration-150 ${
                            isOpen ? 'rotate-180' : ''
                          }`}
                        />
                      </button>
                      {isOpen && (
                        <div className="px-6 pb-5 pt-2 text-sm text-ink-muted leading-relaxed border-t-2 border-line-muted animate-specimen-in">
                          {faq.answer}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* 9. Final CTA */}
      <section className="py-16 sm:py-20 brutal-grid-surface bg-canvas">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="border-[3px] border-line bg-brand text-white p-8 sm:p-12 brutal-shadow-lg flex flex-col lg:flex-row lg:items-center justify-between gap-8">
              <div className="max-w-xl">
                <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-[#E8F5ED]">
                  SEC.08 // START NOW
                </p>
                <h2 className="mt-2 font-display text-3xl sm:text-5xl font-extrabold uppercase tracking-[-0.03em] leading-[1.04]">
                  <WordReveal
                    text="Pick a template. Own your resume."
                    triggerOnScroll
                    stepMs={45}
                  />
                </h2>
                <p className="mt-3 text-sm sm:text-base text-[#E8F5ED] font-medium">
                  Compare all five templates, inspect full-page A4 specimens, and choose your layout
                  in seconds.
                </p>
              </div>
              <div className="flex flex-wrap gap-3 shrink-0">
                <Magnetic strength={6}>
                  <Button variant="ink" size="lg" onClick={() => navigate('/editor')}>
                    Create my resume
                    <ArrowUpRight className="h-4 w-4" />
                  </Button>
                </Magnetic>
                <Magnetic strength={5}>
                  <Button
                    variant="secondary"
                    size="lg"
                    onClick={() => setPreviewTemplate(TEMPLATE_CONFIGS[0])}
                  >
                    Preview Classic
                  </Button>
                </Magnetic>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <TemplatePreviewModal
        template={previewTemplate}
        onClose={() => setPreviewTemplate(null)}
        onUseTemplate={handleUseTemplate}
      />
    </div>
  );
}
