import { useEffect, useRef, useState, type ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface RevealProps {
  children: ReactNode;
  delayMs?: number;
  className?: string;
  direction?: 'up' | 'left' | 'none';
}

export function Reveal({
  children,
  delayMs = 0,
  className,
  direction = 'up',
}: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(() => {
    if (typeof window === 'undefined') return true;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    if (visible) return;
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.disconnect();
            break;
          }
        }
      },
      { threshold: 0.1, rootMargin: '0px 0px -36px 0px' },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [visible]);

  const hiddenTransform =
    direction === 'up'
      ? 'translate-y-6 opacity-0'
      : direction === 'left'
        ? '-translate-x-6 opacity-0'
        : 'opacity-0';

  return (
    <div
      ref={ref}
      style={{
        transitionDelay: visible ? `${delayMs}ms` : '0ms',
        transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
      }}
      className={cn(
        'transition-[opacity,transform] duration-500 will-change-[opacity,transform]',
        visible ? 'translate-x-0 translate-y-0 opacity-100' : hiddenTransform,
        className,
      )}
    >
      {children}
    </div>
  );
}

interface WordRevealProps {
  text: string;
  highlightLastWord?: boolean;
  startDelayMs?: number;
  stepMs?: number;
  triggerOnScroll?: boolean;
  className?: string;
}

export function WordReveal({
  text,
  highlightLastWord = false,
  startDelayMs = 0,
  stepMs = 50,
  triggerOnScroll = false,
  className,
}: WordRevealProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const [visible, setVisible] = useState(() => {
    if (typeof window === 'undefined') return true;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return true;
    return !triggerOnScroll;
  });

  useEffect(() => {
    if (visible || !triggerOnScroll) return;
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.disconnect();
            break;
          }
        }
      },
      { threshold: 0.15, rootMargin: '0px 0px -24px 0px' },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [visible, triggerOnScroll]);

  const words = text.trim().split(/\s+/);

  return (
    <span ref={ref} className={cn('inline', className)}>
      {words.map((word, idx) => {
        const isLast = idx === words.length - 1;
        const delay = startDelayMs + idx * stepMs;

        return (
          <span key={`${word}-${idx}`} className="inline-block overflow-hidden align-bottom mr-[0.24em] last:mr-0 pb-[0.06em]">
            <span
              style={visible ? { animationDelay: `${delay}ms` } : undefined}
              className={cn(
                'inline-block',
                visible ? 'animate-word-up' : 'opacity-0 translate-y-[115%]',
                highlightLastWord && isLast
                  ? 'bg-brand text-white px-2.5 py-0.5 border-2 border-line brutal-shadow-sm'
                  : '',
              )}
            >
              {word}
            </span>
          </span>
        );
      })}
    </span>
  );
}
