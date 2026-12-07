import { Link } from '@tanstack/react-router';

const SNOWFLAKE = 'M12 2v20M3.3 7l17.4 10M3.3 17L20.7 7M9.5 3.5L12 5.5l2.5-2M9.5 20.5l2.5-2 2.5 2';

const STEPS = [
  'Create your account with your work email.',
  'Add a few wishes within the gift range.',
  'Peek at your Christmas friend’s list and shop.',
];

/** The register variant swaps the tagline for the three steps, as in the design. */
export function AuthHero({ variant = 'sign-in' }: { variant?: 'sign-in' | 'register' }) {
  return (
    <section
      aria-label="Welcome"
      className="relative flex min-w-0 flex-[1_1_440px] flex-col justify-between gap-12 overflow-hidden bg-hero p-[clamp(32px,5vw,64px)] text-on-hero"
    >
      <svg
        aria-hidden="true"
        width="220"
        height="220"
        viewBox="0 0 24 24"
        fill="none"
        strokeWidth="0.5"
        strokeLinecap="round"
        className="absolute -top-7.5 -right-10 stroke-deco opacity-35"
      >
        <path
          d={`${SNOWFLAKE}M3 10.2l3.1-.3-.9-3M21 13.8l-3.1.3.9 3M3 13.8l3.1.3-.9 3M21 10.2l-3.1-.3.9-3`}
        />
      </svg>
      <svg
        aria-hidden="true"
        width="90"
        height="90"
        viewBox="0 0 24 24"
        fill="none"
        strokeWidth="0.8"
        strokeLinecap="round"
        className="absolute right-30 bottom-35 stroke-deco opacity-30"
      >
        <path d={SNOWFLAKE} />
      </svg>

      <Link to="/sign-in" className="relative flex w-fit items-center gap-2.5 text-on-hero">
        <svg
          aria-hidden="true"
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          strokeWidth="1.6"
          strokeLinejoin="round"
          className="stroke-deco"
        >
          <path d="M12 2.8l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 16.8l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z" />
        </svg>
        <span className="font-heading text-[22px] font-semibold tracking-[-0.01em]">WishBox</span>
      </Link>

      {variant === 'register' ? (
        <div className="relative flex max-w-[480px] flex-col gap-6">
          <p className="font-heading text-[clamp(36px,4.6vw,56px)] leading-[1.05] font-medium tracking-[-0.02em]">
            Join this year’s Christmas Friend.
          </p>
          <ol className="flex flex-col gap-3.5 text-base leading-normal text-hero-muted">
            {STEPS.map((step, i) => (
              <li key={step} className="flex items-baseline gap-3.5">
                <span aria-hidden="true" className="w-4 shrink-0 font-heading text-xl text-deco">
                  {i + 1}
                </span>
                {step}
              </li>
            ))}
          </ol>
        </div>
      ) : (
        <div className="relative flex max-w-[480px] flex-col gap-5">
          <p className="font-heading text-[clamp(36px,4.6vw,58px)] leading-[1.05] font-medium tracking-[-0.02em]">
            A little wish goes a long way.
          </p>
          <p className="text-[17px] leading-relaxed text-hero-muted">
            Add what you’d love this Christmas, then peek at your Christmas friend’s list. No
            guessing, just good gifts.
          </p>
        </div>
      )}

      <div className="relative flex items-center gap-3.5 text-sm text-hero-muted">
        <span aria-hidden="true" className="h-px w-10 bg-deco" />
        <span>Planet Media · Christmas {new Date().getFullYear()}</span>
      </div>
    </section>
  );
}
