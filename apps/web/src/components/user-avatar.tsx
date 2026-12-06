import { type AvatarTone, initials } from '@/lib/avatar';
import { cn } from '@/lib/utils';

const TONES = {
  primary: 'bg-primary text-primary-foreground',
  1: 'bg-avatar-1 text-avatar-1-fg',
  2: 'bg-avatar-2 text-avatar-2-fg',
  3: 'bg-avatar-3 text-avatar-3-fg',
} satisfies Record<AvatarTone, string>;

interface UserAvatarProps {
  name: string;
  image?: string | null;
  tone?: AvatarTone;
  className?: string;
}

/** Google profile photo when there is one, otherwise initials. Decorative: pair it with the name. */
export function UserAvatar({ name, image, tone = 'primary', className }: UserAvatarProps) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'grid size-11 shrink-0 place-items-center overflow-hidden rounded-full text-sm font-semibold',
        TONES[tone],
        className,
      )}
    >
      {image ? (
        <img src={image} alt="" referrerPolicy="no-referrer" className="size-full object-cover" />
      ) : (
        initials(name)
      )}
    </span>
  );
}
