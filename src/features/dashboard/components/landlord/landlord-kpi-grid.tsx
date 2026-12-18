import { useTranslation } from 'react-i18next';
import { AlertTriangle, Building2, FileText, Home } from 'lucide-react';
import { Card } from '@/components/ui/card';

export interface LandlordKpiGridProps {
  metrics: {
    total: number;
    active: number;
    pending: number;
    others: number | null;
    occupiedRooms?: number;
    totalRooms?: number;
    activeContractsCount?: number;
    openIssuesCount?: number;
  };
}

export const LandlordKpiGrid = ({ metrics }: LandlordKpiGridProps) => {
  const { t } = useTranslation('dashboard');

  const occupiedCount = metrics.occupiedRooms ?? 0;
  const totalRoomsCount = metrics.totalRooms ?? 0;
  const occupancyPercentage = totalRoomsCount > 0 ? Math.round((occupiedCount / totalRoomsCount) * 100) : 0;
  const activeContracts = metrics.activeContractsCount ?? 0;
  const openIssues = metrics.openIssuesCount ?? 0;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <Card className="p-5 rounded-2xl bg-rentify-surface border border-rentify-divider shadow-xs hover:shadow-card transition-shadow flex flex-col justify-between">
        <div className="flex items-center justify-between gap-3">
          <span className="text-xs font-semibold text-rentify-text-secondary">{t('full.totalBuildings')}</span>
          <span className="w-9 h-9 rounded-xl bg-rentify-primary-container text-rentify-primary flex items-center justify-center shrink-0">
            <Building2 className="w-4 h-4" aria-hidden="true" />
          </span>
        </div>
        <div className="mt-3 flex items-baseline justify-between gap-2">
          <span className="text-2xl sm:text-3xl font-extrabold text-rentify-text-primary tracking-tight tabular-nums">
            {metrics.total}
          </span>
          <span className="text-xs font-semibold text-rentify-success bg-rentify-success/10 px-2.5 py-0.5 rounded-full">
            {t('full.statusActiveTag')}
          </span>
        </div>
      </Card>

      <Card className="p-5 rounded-2xl bg-rentify-surface border border-rentify-divider shadow-xs hover:shadow-card transition-shadow flex flex-col justify-between">
        <div className="flex items-center justify-between gap-3">
          <span className="text-xs font-semibold text-rentify-text-secondary">{t('full.activeRooms')}</span>
          <span className="w-9 h-9 rounded-xl bg-teal-surface text-teal-primary border border-teal-border flex items-center justify-center shrink-0">
            <Home className="w-4 h-4" aria-hidden="true" />
          </span>
        </div>
        <div className="mt-3 flex items-baseline justify-between gap-2">
          <span className="text-2xl sm:text-3xl font-extrabold text-rentify-text-primary tracking-tight tabular-nums">
            {occupiedCount}
          </span>
          {totalRoomsCount > 0 && (
            <span className="text-xs font-semibold text-teal-primary bg-teal-surface border border-teal-border px-2.5 py-0.5 rounded-full tabular-nums">
              {occupancyPercentage}%
            </span>
          )}
        </div>
      </Card>

      <Card className="p-5 rounded-2xl bg-rentify-surface border border-rentify-divider shadow-xs hover:shadow-card transition-shadow flex flex-col justify-between">
        <div className="flex items-center justify-between gap-3">
          <span className="text-xs font-semibold text-rentify-text-secondary">{t('full.activeContracts')}</span>
          <span className="w-9 h-9 rounded-xl bg-rentify-success/10 text-rentify-success flex items-center justify-center shrink-0">
            <FileText className="w-4 h-4" aria-hidden="true" />
          </span>
        </div>
        <div className="mt-3 flex items-baseline justify-between gap-2">
          <span className="text-2xl sm:text-3xl font-extrabold text-rentify-success tracking-tight tabular-nums">
            {activeContracts}
          </span>
        </div>
      </Card>

      <Card className="p-5 rounded-2xl bg-rentify-surface border border-rentify-divider shadow-xs hover:shadow-card transition-shadow flex flex-col justify-between">
        <div className="flex items-center justify-between gap-3">
          <span className="text-xs font-semibold text-rentify-text-secondary">{t('full.openIssues')}</span>
          <span
            className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
              openIssues > 0 ? 'bg-rentify-warning/15 text-rentify-warning' : 'bg-slate-surface text-rentify-neutral'
            }`}
          >
            <AlertTriangle className="w-4 h-4" aria-hidden="true" />
          </span>
        </div>
        <div className="mt-3 flex items-baseline justify-between gap-2">
          <span
            className={`text-2xl sm:text-3xl font-extrabold tracking-tight tabular-nums ${
              openIssues > 0 ? 'text-rentify-warning' : 'text-rentify-text-primary'
            }`}
          >
            {openIssues}
          </span>
          <span
            className={`whitespace-nowrap text-xs font-semibold px-2.5 py-0.5 rounded-full ${
              openIssues > 0
                ? 'text-rentify-warning bg-rentify-warning/10'
                : 'text-rentify-success bg-rentify-success/10'
            }`}
          >
            {openIssues > 0 ? t('full.statusPendingTag') : t('full.issuesClearTag')}
          </span>
        </div>
      </Card>
    </div>
  );
};
