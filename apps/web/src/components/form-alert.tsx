import { CircleAlert } from 'lucide-react';

/** A form-level error, e.g. formState.errors.root?.server?.message from applyServerErrors(). */
export function FormAlert({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <div
      role="alert"
      className="flex items-start gap-2.5 rounded-input border border-destructive/40 bg-destructive/8 px-3.5 py-3 text-sm text-destructive"
    >
      <CircleAlert aria-hidden="true" className="mt-px size-[18px] shrink-0" />
      <span>{message}</span>
    </div>
  );
}
