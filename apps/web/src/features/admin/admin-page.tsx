import { useSuspenseQuery } from '@apollo/client/react';
import { PageHeader } from '@/components/page-header';
import { SettingsForm } from './components/settings-form';
import { WhosReadyCard } from './components/whos-ready-card';
import { ADMIN_QUERY } from './graphql';

export function AdminPage() {
  const { data } = useSuspenseQuery(ADMIN_QUERY);
  const settings = data.eventSettings;

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        heading="Event settings"
        description="Set the rules for this year’s WishBox. Changes apply to everyone straight away."
      />
      <div className="flex flex-wrap items-start gap-7">
        {/* Keyed on the saved values, so the form resets if they change elsewhere. */}
        <SettingsForm
          key={`${settings.priceMinInr}-${settings.priceMaxInr}-${settings.lockDate ?? ''}`}
          settings={settings}
        />
        <div className="flex min-w-0 flex-[1_1_380px] flex-col gap-5">
          <WhosReadyCard
            pending={data.peopleWithoutWishlist}
            total={data.people.length}
            locked={settings.locked}
          />
        </div>
      </div>
    </div>
  );
}
