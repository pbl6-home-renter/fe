import { useTranslation } from 'react-i18next';
import { Card } from '@/components/ui/card';
import { PageHeader } from '@/components/ui/page-header';
import { Skeleton } from '@/components/feedback/skeleton';
import { ErrorState } from '@/components/feedback/error-state';
import { LandlordKpiGrid } from '../components/landlord/landlord-kpi-grid';
import { LandlordRevenueSection } from '../components/landlord/landlord-revenue-section';
import { useLandlordDashboard } from '../hooks/use-landlord-dashboard';

export const LandlordAnalyticsPage = () => {
  const { t } = useTranslation('dashboard');
  const { isLoading, isError, refetch, buildings, metrics } = useLandlordDashboard();

  if (isLoading) {
    return (
      <div className="space-y-6 pb-8 w-full max-w-[1440px] mx-auto" role="status">
        <Skeleton className="h-8 w-44 rounded-xl" />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Card key={i} className="p-5 rounded-2xl flex flex-col justify-between h-28">
              <div className="flex justify-between items-center">
                <Skeleton className="h-3.5 w-24" />
                <Skeleton className="h-4 w-4 rounded-full" />
              </div>
              <Skeleton className="h-8 w-16" />
            </Card>
          ))}
        </div>

        <Card className="p-6 rounded-2xl space-y-4">
          <Skeleton className="h-6 w-56 rounded-lg" />
          <Skeleton className="h-72 w-full rounded-xl" />
        </Card>
      </div>
    );
  }

  if (isError || !buildings || !metrics) {
    return (
      <div className="space-y-6 pb-8 w-full max-w-[1440px] mx-auto">
        <PageHeader title={t('analytics.title')} />
        <ErrorState onRetry={() => void refetch()} />
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-8 w-full max-w-[1440px] mx-auto">
      <PageHeader title={t('analytics.title')} />

      <LandlordKpiGrid metrics={metrics} />

      <LandlordRevenueSection buildings={buildings} />
    </div>
  );
};
