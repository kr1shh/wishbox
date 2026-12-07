import { PASSWORD_MIN_LENGTH } from '@wishbox/shared';
import { cn } from '@/lib/utils';

const LABELS = ['Too short', 'Weak', 'Fair', 'Good', 'Strong'] as const;

/** 0–4. Only a hint: the rule that counts is passwordSchema (8+ characters with a number). */
function passwordScore(password: string): number {
  if (password.length < PASSWORD_MIN_LENGTH) return 0;
  let score = 1;
  if (/\d/.test(password)) score++;
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password) || password.length >= 14) score++;
  return score;
}

export function PasswordStrength({ password, id }: { password: string; id: string }) {
  const score = passwordScore(password);
  return (
    <>
      <div aria-hidden="true" className="grid grid-cols-4 gap-1.5">
        {[1, 2, 3, 4].map((step) => (
          <span
            key={step}
            className={cn(
              'h-1 rounded-full',
              password && step <= score ? 'bg-primary' : 'bg-border',
            )}
          />
        ))}
      </div>
      <span id={id} className="text-[13px] text-muted-foreground">
        {password ? `${LABELS[score]}. ` : ''}At least {PASSWORD_MIN_LENGTH} characters with a
        number.
      </span>
    </>
  );
}
