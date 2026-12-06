import { Input as InputPrimitive } from '@base-ui/react/input';
import { cn } from 'cn';
import * as React from 'react';

export const fieldControlClass =
  'w-full min-w-0 rounded-input border border-border bg-field px-3.5 text-[15px] text-foreground transition-colors outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/40 disabled:cursor-not-allowed disabled:opacity-60 aria-invalid:border-2 aria-invalid:border-destructive aria-invalid:focus-visible:ring-destructive/25';

function Input({ className, type, ...props }: React.ComponentProps<'input'>) {
  return (
    <InputPrimitive
      type={type}
      data-slot="input"
      className={cn('h-12', fieldControlClass, className)}
      {...props}
    />
  );
}

export { Input };
