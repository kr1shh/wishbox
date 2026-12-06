import { cn } from 'cn';
import * as React from 'react';
import { fieldControlClass } from './input';

function Textarea({ className, ...props }: React.ComponentProps<'textarea'>) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(fieldControlClass, 'min-h-28 resize-y py-3 leading-[1.55]', className)}
      {...props}
    />
  );
}

export { Textarea };
