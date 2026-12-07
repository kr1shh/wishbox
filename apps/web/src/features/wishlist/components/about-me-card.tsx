import { useApolloClient, useMutation } from '@apollo/client/react';
import { zodResolver } from '@hookform/resolvers/zod';
import { ABOUT_ME_MAX_LENGTH, aboutMeSchema } from '@wishbox/shared';
import { cn } from 'cn';
import { useForm, useWatch } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';
import { FormAlert } from '@/components/form-alert';
import { Button } from '@/components/ui/button';
import { FieldError } from '@/components/ui/field';
import { Textarea } from '@/components/ui/textarea';
import { applyServerErrors } from '@/lib/form-errors';
import { noteIfLocked, setAboutMe } from '../cache';
import { UPDATE_ABOUT_ME } from '../graphql';

const aboutFormSchema = z.object({ aboutMe: aboutMeSchema });
type AboutFormValues = z.input<typeof aboutFormSchema>;

export function AboutMeCard({ aboutMe, locked }: { aboutMe: string; locked: boolean }) {
  const client = useApolloClient();
  const form = useForm<AboutFormValues>({
    resolver: zodResolver(aboutFormSchema),
    defaultValues: { aboutMe },
  });
  const { errors, isSubmitting, isDirty } = form.formState;
  const length = useWatch({ control: form.control, name: 'aboutMe' }).length;
  const [save] = useMutation(UPDATE_ABOUT_ME, {
    update: (cache, { data }) => {
      if (data) setAboutMe(cache, data.updateAboutMe);
    },
  });

  async function onSubmit(values: AboutFormValues) {
    try {
      const { data } = await save({ variables: { aboutMe: values.aboutMe } });
      form.reset({ aboutMe: data?.updateAboutMe ?? values.aboutMe });
      toast.success('About me saved');
    } catch (error) {
      noteIfLocked(client.cache, error);
      applyServerErrors(error, form);
    }
  }

  return (
    <section
      aria-labelledby="about-h"
      className="flex flex-col gap-3.5 rounded-card border border-border bg-surface p-6"
    >
      <div className="flex flex-col gap-1">
        <h2 id="about-h" className="text-[22px] font-medium">
          About me
        </h2>
        <p id="about-hint" className="text-sm leading-normal text-muted-foreground">
          Likes, dislikes and sizes, for when your friend wants to go off-list.
        </p>
      </div>

      {locked ? (
        <p className="text-[15px] leading-relaxed whitespace-pre-line">
          {aboutMe || <span className="text-muted-foreground">You didn’t add anything.</span>}
        </p>
      ) : (
        <form noValidate onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-3.5">
          <FormAlert message={errors.root?.server?.message} />
          <label htmlFor="about" className="sr-only">
            About me
          </label>
          <Textarea
            id="about"
            rows={4}
            placeholder="Coffee person, plant collector, T-shirt size M…"
            aria-invalid={!!errors.aboutMe}
            aria-describedby={['about-hint', 'about-count', errors.aboutMe ? 'about-error' : null]
              .filter(Boolean)
              .join(' ')}
            {...form.register('aboutMe')}
          />
          <FieldError id="about-error" errors={[errors.aboutMe]} />
          <div className="flex items-center justify-between gap-3">
            <span
              id="about-count"
              className={cn(
                'text-[13px] text-muted-foreground tabular-nums',
                length > ABOUT_ME_MAX_LENGTH && 'font-semibold text-link',
              )}
            >
              {length} / {ABOUT_ME_MAX_LENGTH}
            </span>
            <Button
              type="submit"
              variant="outline"
              size="sm"
              disabled={isSubmitting || !isDirty}
              aria-busy={isSubmitting}
            >
              {isSubmitting ? 'Saving…' : 'Save'}
            </Button>
          </div>
        </form>
      )}
    </section>
  );
}
