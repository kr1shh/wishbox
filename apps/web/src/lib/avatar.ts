export type AvatarTone = 'primary' | 1 | 2 | 3;

/** Rotates the three tint pairs in list order, as in the design. */
export const toneAt = (index: number): AvatarTone => ((index % 3) + 1) as 1 | 2 | 3;

export function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const first = parts[0] ?? '?';
  const last = parts.at(-1) ?? '';
  return (parts.length > 1 ? first.charAt(0) + last.charAt(0) : first.slice(0, 2)).toUpperCase();
}
