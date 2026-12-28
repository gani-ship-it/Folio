import { forwardRef, type ButtonHTMLAttributes } from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 font-display font-bold uppercase tracking-[0.04em] rounded-none border-2 border-line transition-[transform,box-shadow,background-color,color] duration-100 focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50 cursor-pointer whitespace-nowrap',
  {
    variants: {
      variant: {
        primary:
          'bg-brand text-white hover:bg-brand-hover brutal-shadow-sm hover:translate-x-[1.5px] hover:translate-y-[1.5px] hover:shadow-[1.5px_1.5px_0px_var(--color-shadow)] active:translate-x-[3px] active:translate-y-[3px] active:shadow-none',
        secondary:
          'bg-surface-elevated text-ink hover:bg-surface brutal-shadow-sm hover:translate-x-[1.5px] hover:translate-y-[1.5px] hover:shadow-[1.5px_1.5px_0px_var(--color-shadow)] active:translate-x-[3px] active:translate-y-[3px] active:shadow-none',
        ink:
          'bg-ink text-canvas hover:opacity-90 brutal-shadow-sm hover:translate-x-[1.5px] hover:translate-y-[1.5px] hover:shadow-[1.5px_1.5px_0px_var(--color-shadow)] active:translate-x-[3px] active:translate-y-[3px] active:shadow-none',
        soft:
          'bg-brand-soft text-brand-soft-text hover:bg-brand hover:text-white',
        ghost:
          'bg-transparent border-transparent text-ink hover:border-line hover:bg-surface',
      },
      size: {
        sm: 'h-9 px-3.5 text-xs',
        md: 'h-11 px-5 text-xs',
        lg: 'h-12 px-6 text-sm',
        icon: 'h-10 w-10 p-0',
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'md',
    },
  },
);

export interface ButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, type = 'button', ...props }, ref) => {
    return (
      <button
        ref={ref}
        type={type}
        className={cn(buttonVariants({ variant, size }), className)}
        {...props}
      />
    );
  },
);

Button.displayName = 'Button';
