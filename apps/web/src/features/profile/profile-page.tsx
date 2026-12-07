import { getRouteApi } from '@tanstack/react-router';
import { PageHeader } from '@/components/page-header';
import { useViewer } from '@/features/session/session';
import { DetailsCard } from './components/details-card';
import { AccountCard, WishlistSummaryCard } from './components/side-cards';
import { SignInMethodsCard } from './components/sign-in-methods-card';

const route = getRouteApi('/_app/profile');

export function ProfilePage() {
  const viewer = useViewer();
  const { error } = route.useSearch();

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        heading="Your profile"
        description="This is how colleagues find you on the Everyone page."
      />
      <div className="flex flex-wrap items-start gap-7">
        <div className="flex min-w-0 flex-[999_1_560px] flex-col gap-5">
          <DetailsCard viewer={viewer} />
          <SignInMethodsCard viewer={viewer} error={error} />
        </div>
        <aside className="flex min-w-0 flex-[1_1_300px] flex-col gap-4">
          <WishlistSummaryCard />
          <AccountCard viewer={viewer} />
        </aside>
      </div>
    </div>
  );
}
