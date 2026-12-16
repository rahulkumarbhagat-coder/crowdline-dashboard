import { cva, type VariantProps } from 'class-variance-authority';
import { Slot } from 'radix-ui';
import type { ComponentProps } from 'react';
import { cn } from '@/lib/utils';

const buttonVariants = cva(
  'inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-md text-sm font-medium whitespace-nowrap transition-[background-color,color,border-color,box-shadow,transform] select-none active:translate-y-px disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0',
  {
    variants: {
      variant: {
        primary: 'bg-ink text-ink-foreground hover:bg-ink/88',
        outline:
          'border-border-strong bg-surface text-foreground hover:bg-surface-sunken border shadow-[0_1px_0_0_var(--border)]',
        ghost: 'text-muted-foreground hover:bg-surface-sunken hover:text-foreground',
        link: 'text-foreground underline-offset-4 hover:underline',
      },
      size: {
        sm: 'px-2.5 py-1.5 text-[0.8125rem]',
        md: 'px-3.5 py-2',
        lg: 'px-5 py-3 text-[0.9375rem]',
        icon: 'p-2',
      },
    },
    defaultVariants: { variant: 'primary', size: 'md' },
  }
);

type ButtonProps = ComponentProps<'button'> &
  VariantProps<typeof buttonVariants> & { asChild?: boolean };

export function Button({ className, variant, size, asChild, ...props }: ButtonProps) {
  const Comp = asChild ? Slot.Root : 'button';
  return (
    <Comp
      data-slot="button"
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  );
}

export { buttonVariants };
