import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowUpRight, Menu, Moon, Sun, X } from 'lucide-react';
import { useThemeStore } from '@/store/useThemeStore';
import { Button } from '@/components/ui/Button';
import { Magnetic } from '@/components/ui/Magnetic';

export function BrandMark() {
  return (
    <span className="inline-flex items-center gap-3">
      <span className="flex h-9 w-9 items-center justify-center bg-brand text-white border-2 border-line brutal-shadow-sm font-display text-base font-extrabold">
        F
      </span>
      <span className="flex flex-col leading-none">
        <span className="font-display text-xl font-extrabold uppercase tracking-[-0.03em] text-ink">
          FOLIO
        </span>
        <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-brand">
          RESUME.SYS
        </span>
      </span>
    </span>
  );
}

export function Navbar() {
  const { theme, toggleTheme } = useThemeStore();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    if (location.pathname !== '/') {
      setScrollProgress(0);
      return;
    }

    let rafId = 0;
    const updateProgress = () => {
      rafId = 0;
      const doc = document.documentElement;
      const maxScroll = doc.scrollHeight - window.innerHeight;
      if (maxScroll <= 0) {
        setScrollProgress(0);
        return;
      }
      setScrollProgress(Math.min(100, Math.max(0, (window.scrollY / maxScroll) * 100)));
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateProgress);
      }
    };

    updateProgress();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [location.pathname]);

  const handleSectionLink = (sectionId: string) => {
    setMobileOpen(false);
    if (location.pathname !== '/') {
      navigate(`/#${sectionId}`);
      setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
      return;
    }
    document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <header className="sticky top-0 z-40 border-b-[3px] border-line bg-canvas relative">
      <div className="mx-auto flex h-18 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          to="/"
          className="focus-visible:outline-none"
          aria-label="Folio Resume Builder Home"
          onClick={() => setMobileOpen(false)}
        >
          <BrandMark />
        </Link>

        <nav className="hidden md:flex items-center gap-1" aria-label="Primary navigation">
          <Link
            to="/templates"
            className="px-3.5 py-2 text-xs font-bold uppercase tracking-[0.08em] text-ink hover:bg-brand-soft hover:text-brand-soft-text border-2 border-transparent hover:border-line transition-colors"
          >
            Templates
          </Link>
          <button
            type="button"
            onClick={() => handleSectionLink('features')}
            className="px-3.5 py-2 text-xs font-bold uppercase tracking-[0.08em] text-ink hover:bg-brand-soft hover:text-brand-soft-text border-2 border-transparent hover:border-line transition-colors cursor-pointer"
          >
            Features
          </button>
          <button
            type="button"
            onClick={() => handleSectionLink('pricing')}
            className="px-3.5 py-2 text-xs font-bold uppercase tracking-[0.08em] text-ink hover:bg-brand-soft hover:text-brand-soft-text border-2 border-transparent hover:border-line transition-colors cursor-pointer"
          >
            Pricing
          </button>
        </nav>

        <div className="hidden md:flex items-center gap-3">
          <Button
            variant="secondary"
            size="sm"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            title={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            <span>{theme === 'dark' ? 'Light' : 'Dark'}</span>
          </Button>
          <Magnetic strength={5}>
            <Button variant="primary" size="md" onClick={() => navigate('/editor')}>
              Create Resume
              <ArrowUpRight className="h-4 w-4" />
            </Button>
          </Magnetic>
        </div>

        <div className="flex md:hidden items-center gap-2">
          <Button
            variant="secondary"
            size="icon"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </Button>
          <Button
            variant="secondary"
            size="icon"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </Button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t-2 border-line bg-surface px-4 py-4 space-y-2">
          <Link
            to="/templates"
            onClick={() => setMobileOpen(false)}
            className="block px-3 py-2.5 text-xs font-bold uppercase tracking-[0.08em] text-ink bg-surface-elevated border-2 border-line"
          >
            Templates
          </Link>
          <button
            type="button"
            onClick={() => handleSectionLink('features')}
            className="block w-full text-left px-3 py-2.5 text-xs font-bold uppercase tracking-[0.08em] text-ink bg-surface-elevated border-2 border-line cursor-pointer"
          >
            Features
          </button>
          <button
            type="button"
            onClick={() => handleSectionLink('pricing')}
            className="block w-full text-left px-3 py-2.5 text-xs font-bold uppercase tracking-[0.08em] text-ink bg-surface-elevated border-2 border-line cursor-pointer"
          >
            Pricing
          </button>
          <div className="pt-2">
            <Button
              variant="primary"
              className="w-full"
              onClick={() => {
                setMobileOpen(false);
                navigate('/editor');
              }}
            >
              Create Resume
              <ArrowUpRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}
      {location.pathname === '/' && (
        <div
          aria-hidden="true"
          className="absolute bottom-[-3px] left-0 h-[3px] bg-brand transition-[width] duration-75"
          style={{ width: `${scrollProgress}%` }}
        />
      )}
    </header>
  );
}
