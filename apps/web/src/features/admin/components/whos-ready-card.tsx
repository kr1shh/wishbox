import { useMutation } from '@apollo/client/react';
import { CombinedGraphQLErrors } from '@apollo/client/errors';
import { MailIcon } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { UserAvatar } from '@/components/user-avatar';
import type { AdminPanelQuery } from '@/graphql/generated/graphql';
import { toneAt } from '@/lib/avatar';
import { formatDateTime } from '@/lib/dates';
import { ADMIN_QUERY, SEND_REMINDER, SEND_REMINDER_TO_ALL } from '../graphql';

type Pending = AdminPanelQuery['peopleWithoutWishlist'][number];

/** Codes whose server message is written for the admin (cooldown, failed send, locked, gone). */
const SHOWN_CODES = new Set(['LIMIT_REACHED', 'EMAIL_FAILED', 'WISHLIST_LOCKED', 'NOT_FOUND']);

function showError(error: unknown) {
  if (!CombinedGraphQLErrors.is(error)) return;
  const e = error.errors.find((x) => SHOWN_CODES.has(String(x.extensions?.code)));
  if (e) toast.error(e.message);
}

function RemindButton({ person, disabled }: { person: Pending; disabled: boolean }) {
  // The result carries the new cooldown and updates this person's cached row by id.
  const [remind, { loading }] = useMutation(SEND_REMINDER);

  if (person.canRemindAt) {
    return (
      <span className="shrink-0 text-right text-[13px] leading-snug text-muted-foreground">
        Reminded
        <br />
        <span className="text-xs">again after {formatDateTime(person.canRemindAt)}</span>
      </span>
    );
  }

  async function onRemind() {
    try {
      await remind({ variables: { userId: person.id } });
      toast.success(`Reminder sent to ${person.name}`);
    } catch (error) {
      showError(error);
    }
  }

  return (
    <Button
      variant="outline"
      onClick={onRemind}
      disabled={disabled || loading}
      aria-busy={loading}
      aria-label={`Send a reminder to ${person.name}`}
      className="h-10 shrink-0 rounded-full px-3.5 text-[13px]"
    >
      {loading ? 'Sending…' : 'Remind'}
    </Button>
  );
}

interface WhosReadyCardProps {
  pending: Pending[];
  total: number;
  locked: boolean;
}

export function WhosReadyCard({ pending, total, locked }: WhosReadyCardProps) {
  const [confirming, setConfirming] = useState(false);
  const ready = total - pending.length;
  const percent = total ? Math.round((ready / total) * 100) : 0;
  const remindable = pending.filter((p) => !p.canRemindAt).length;
  const [remindAll, { loading }] = useMutation(SEND_REMINDER_TO_ALL, {
    // The result only has counts, so reload the list for the new cooldowns.
    refetchQueries: [ADMIN_QUERY],
    awaitRefetchQueries: true,
  });

  async function onRemindAll() {
    try {
      const { data } = await remindAll();
      setConfirming(false);
      const sent = data?.sendReminderToAll.sent ?? 0;
      const skipped = data?.sendReminderToAll.skipped ?? 0;
      toast.success(
        `Sent ${sent} ${sent === 1 ? 'reminder' : 'reminders'}` +
          (skipped ? `. ${skipped} reminded recently, so skipped.` : '.'),
      );
    } catch (error) {
      setConfirming(false);
      showError(error);
    }
  }

  return (
    <section
      aria-labelledby="part-h"
      className="flex flex-col gap-4.5 rounded-card border border-border bg-surface p-6"
    >
      <h2 id="part-h" className="text-[22px] font-medium">
        Who’s ready
      </h2>
      <div className="flex flex-col gap-2.5">
        <p className="flex flex-wrap items-baseline gap-x-2.5">
          <span className="font-heading text-[40px] leading-none font-medium">{ready}</span>
          <span className="text-[15px] text-muted-foreground">
            of {total} {total === 1 ? 'colleague has' : 'colleagues have'} a wishlist
          </span>
        </p>
        <div
          role="img"
          aria-label={`${percent} percent have a wishlist`}
          className="h-2 overflow-hidden rounded-full bg-surface2"
        >
          <div className="h-full rounded-full bg-gold" style={{ width: `${percent}%` }} />
        </div>
      </div>

      {pending.length === 0 ? (
        <p className="text-[15px] text-muted-foreground">Everyone has a wishlist. Nice.</p>
      ) : (
        <>
          <div className="flex flex-col">
            <h3 className="mb-1 font-sans text-[13px] font-semibold tracking-[0.08em] text-muted-foreground uppercase">
              Still to add a list
            </h3>
            <ul>
              {pending.map((person, index) => (
                <li
                  key={person.id}
                  className="flex items-center gap-3 border-border py-3 not-last:border-b"
                >
                  <UserAvatar
                    name={person.name}
                    image={person.image}
                    tone={toneAt(index)}
                    className="size-10 text-[13px]"
                  />
                  <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <span className="truncate text-[15px] font-semibold">{person.name}</span>
                    {person.department && (
                      <span className="truncate text-[13px] text-muted-foreground">
                        {person.department}
                      </span>
                    )}
                  </span>
                  {!locked && <RemindButton person={person} disabled={loading} />}
                </li>
              ))}
            </ul>
          </div>

          {locked ? (
            <p className="text-sm leading-normal text-muted-foreground">
              Lists are locked, so reminders are off. Move the lock date to open them again.
            </p>
          ) : (
            <Button
              variant="secondary"
              onClick={() => setConfirming(true)}
              disabled={remindable === 0 || loading}
              className="h-12 rounded-button border border-border"
            >
              <MailIcon aria-hidden="true" />
              {remindable === 0
                ? 'Everyone here was reminded recently'
                : `Email ${remindable === 1 ? 'them' : `all ${remindable}`} a reminder`}
            </Button>
          )}
        </>
      )}

      <Dialog open={confirming} onOpenChange={setConfirming}>
        <DialogContent showCloseButton={false}>
          <DialogHeader>
            <DialogTitle>
              Email {remindable} {remindable === 1 ? 'person' : 'people'}?
            </DialogTitle>
            <DialogDescription>
              Everyone without a wishlist who hasn’t been reminded in the last day gets a short
              email asking them to add a few wishes.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose render={<Button variant="outline" />}>Cancel</DialogClose>
            <Button onClick={onRemindAll} disabled={loading} aria-busy={loading}>
              {loading ? 'Sending…' : 'Send reminders'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </section>
  );
}
