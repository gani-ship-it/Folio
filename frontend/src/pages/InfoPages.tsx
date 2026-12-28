import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';

function InfoLayout({
  eyebrow,
  title,
  children,
}: {
  eyebrow: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <div className="brutal-grid-surface bg-canvas">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <Link
          to="/"
          className="inline-flex items-center gap-2 px-3 py-1.5 border-2 border-line bg-surface-elevated text-xs font-extrabold uppercase tracking-[0.08em] text-ink hover:bg-brand-soft brutal-shadow-sm mb-8"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Home
        </Link>

        <div className="border-[3px] border-line bg-surface-elevated p-7 sm:p-10 brutal-shadow-lg">
          <Badge variant="accent">{eyebrow}</Badge>
          <h1 className="mt-4 font-display text-3xl sm:text-4xl font-extrabold uppercase tracking-[-0.03em] text-ink leading-[1.06]">
            {title}
          </h1>

          <div className="mt-8 space-y-5 text-sm sm:text-base text-ink-muted leading-relaxed border-t-2 border-line pt-7">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}

export function AboutPage() {
  return (
    <InfoLayout eyebrow="About" title="A focused resume builder without dark patterns.">
      <p>
        Folio is built around a straightforward principle: creating a clean resume and downloading
        it as a PDF should be free, private, and accessible to students, fresh graduates,
        experienced professionals, and career changers alike.
      </p>
      <p>
        Instead of locking exports behind last-minute paywalls or forcing account sign-ups before
        you can test a layout, Folio lets you start immediately as a guest and keeps your resume
        data independent from any single template.
      </p>
    </InfoLayout>
  );
}

export function ContactPage() {
  return (
    <InfoLayout eyebrow="Contact" title="Get in touch.">
      <p>
        Questions about templates, accessibility, or privacy? You can reach the Folio project team
        by email once deployment channels are configured, or inspect the project documentation in
        the repository.
      </p>
      <div className="border-2 border-line bg-brand-soft p-5 text-sm text-ink brutal-shadow-sm">
        <p className="font-display font-extrabold uppercase tracking-[0.06em]">
          Support & Feedback
        </p>
        <p className="mt-1.5 text-ink">
          Stage 5 will also add an optional post-download feedback prompt inside the app so you can
          rate your PDF export experience directly.
        </p>
      </div>
    </InfoLayout>
  );
}

export function PrivacyPage() {
  return (
    <InfoLayout eyebrow="Privacy Policy" title="Your drafts belong on your device first.">
      <p>
        Guest drafts, edited resume sections, and uploaded profile photos are designed to stay
        locally in your browser (IndexedDB). Clearing browser data or changing devices may remove
        unsynced local drafts.
      </p>
      <p>
        Optional registration (Stage 4) enables cloud backup via Firebase Authentication and Cloud
        Firestore with per-user access controls so other users cannot read or alter your private
        resumes.
      </p>
      <p>
        Optional AI assistance (Stage 5) never runs automatically without your explicit action and
        never overwrites your resume text silently.
      </p>
    </InfoLayout>
  );
}

export function TermsPage() {
  return (
    <InfoLayout eyebrow="Terms and Conditions" title="Clear terms for free resume creation.">
      <p>
        You retain full ownership of all resume content, career history, and uploaded images you
        enter into Folio.
      </p>
      <p>
        Core resume editing and A4 PDF downloads are provided free of charge without hidden export
        fees. Features marked with upcoming stage milestones are actively under staged development
        and are only enabled once verified.
      </p>
    </InfoLayout>
  );
}
