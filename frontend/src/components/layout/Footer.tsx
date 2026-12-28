import { Link } from 'react-router-dom';
import { BrandMark } from './Navbar';

export function Footer() {
  return (
    <footer className="border-t-[3px] border-line bg-surface">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-[1.5fr_1fr_1fr] border-2 border-line bg-surface-elevated brutal-shadow-md">
          <div className="p-6 sm:p-8 border-b-2 md:border-b-0 md:border-r-2 border-line space-y-4">
            <BrandMark />
            <p className="max-w-sm text-sm text-ink-muted leading-relaxed">
              Raw utility meets readable A4 resumes. Draft locally in your browser—no forced
              registration, no watermarks, no download paywalls.
            </p>
            <div className="inline-block bg-brand text-white px-2.5 py-1 text-[11px] font-bold uppercase tracking-[0.1em]">
              FREE CORE // LOCAL-FIRST
            </div>
          </div>

          <div className="p-6 sm:p-8 border-b-2 md:border-b-0 md:border-r-2 border-line">
            <h3 className="font-display text-xs font-extrabold uppercase tracking-[0.14em] text-ink">
              [ 01 ] Product
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm font-medium">
              <li>
                <Link to="/templates" className="text-ink-muted hover:text-brand transition-colors">
                  Templates
                </Link>
              </li>
              <li>
                <Link to="/#features" className="text-ink-muted hover:text-brand transition-colors">
                  Features
                </Link>
              </li>
              <li>
                <Link to="/#pricing" className="text-ink-muted hover:text-brand transition-colors">
                  Pricing
                </Link>
              </li>
              <li>
                <Link to="/#faq" className="text-ink-muted hover:text-brand transition-colors">
                  FAQ
                </Link>
              </li>
            </ul>
          </div>

          <div className="p-6 sm:p-8">
            <h3 className="font-display text-xs font-extrabold uppercase tracking-[0.14em] text-ink">
              [ 02 ] Info & Legal
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm font-medium">
              <li>
                <Link to="/about" className="text-ink-muted hover:text-brand transition-colors">
                  About
                </Link>
              </li>
              <li>
                <Link to="/contact" className="text-ink-muted hover:text-brand transition-colors">
                  Contact
                </Link>
              </li>
              <li>
                <Link to="/privacy" className="text-ink-muted hover:text-brand transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/terms" className="text-ink-muted hover:text-brand transition-colors">
                  Terms and Conditions
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs font-bold uppercase tracking-[0.06em] text-ink-muted">
          <p>© {new Date().getFullYear()} FOLIO RESUME BUILDER</p>
          <p>ACCESSIBILITY · PRIVACY · ZERO PAYWALLS</p>
        </div>
      </div>
    </footer>
  );
}
