import type { InputHTMLAttributes, TextareaHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

interface BaseFieldProps {
  id: string;
  label: string;
  required?: boolean;
  hint?: string;
  error?: string;
}

export function TextField({
  id,
  label,
  required,
  hint,
  error,
  className,
  ...props
}: BaseFieldProps & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div className="space-y-1.5">
      <label
        htmlFor={id}
        className="flex items-center justify-between text-xs font-extrabold uppercase tracking-[0.06em] text-ink"
      >
        <span>
          {label}
          {required && <span className="text-brand ml-1">*</span>}
        </span>
      </label>
      <input
        id={id}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined}
        className={cn(
          'w-full h-11 px-3.5 text-sm bg-canvas text-ink border-2 rounded-none transition-colors placeholder:text-ink-muted/60 focus:outline-none',
          error
            ? 'border-[#C62828] focus:border-[#C62828]'
            : 'border-line focus:border-brand',
          className,
        )}
        {...props}
      />
      {error ? (
        <p id={`${id}-error`} role="alert" className="text-xs font-semibold text-[#C62828] dark:text-[#FF8A80]">
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="text-xs text-ink-muted">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

export function TextAreaField({
  id,
  label,
  required,
  hint,
  error,
  className,
  ...props
}: BaseFieldProps & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <div className="space-y-1.5">
      <label
        htmlFor={id}
        className="flex items-center justify-between text-xs font-extrabold uppercase tracking-[0.06em] text-ink"
      >
        <span>
          {label}
          {required && <span className="text-brand ml-1">*</span>}
        </span>
      </label>
      <textarea
        id={id}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined}
        className={cn(
          'w-full p-3.5 text-sm bg-canvas text-ink border-2 rounded-none transition-colors placeholder:text-ink-muted/60 focus:outline-none min-h-[112px]',
          error
            ? 'border-[#C62828] focus:border-[#C62828]'
            : 'border-line focus:border-brand',
          className,
        )}
        {...props}
      />
      {error ? (
        <p id={`${id}-error`} role="alert" className="text-xs font-semibold text-[#C62828] dark:text-[#FF8A80]">
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="text-xs text-ink-muted">
          {hint}
        </p>
      ) : null}
    </div>
  );
}
