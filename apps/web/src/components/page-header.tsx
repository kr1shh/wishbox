import type { ReactNode } from 'react';

interface PageHeaderProps {
  heading: string;
  description?: ReactNode;
  /** Chips or actions on the right; they wrap under the heading on narrow screens. */
  children?: ReactNode;
}

export function PageHeader({ heading, description, children }: PageHeaderProps) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-5">
      <div className="flex max-w-[560px] flex-col gap-2.5">
        <h1 className="text-[clamp(34px,4vw,46px)] leading-[1.1] font-medium tracking-[-0.02em]">
          {heading}
        </h1>
        {description && (
          <p className="text-base leading-relaxed text-muted-foreground">{description}</p>
        )}
      </div>
      {children && <div className="flex flex-wrap gap-2.5 max-sm:w-full">{children}</div>}
    </div>
  );
}
