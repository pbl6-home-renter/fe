import { useTranslation } from 'react-i18next';
import { BarChart3, Building2 } from 'lucide-react';
import type { BuildingMyListItemDto } from '@/features/buildings/types/building.dto';
import { Card } from '@/components/ui/card';
import { MonthPicker } from '@/components/ui/month-picker';
import { SegmentedControl } from '@/components/ui/segmented-control';
import { SelectDropdown } from '@/components/ui/select-dropdown';
import { AlertBanner } from '@/components/feedback/alert-banner';
import { EmptyState } from '@/components/feedback/empty-state';
import { ErrorState } from '@/components/feedback/error-state';
import { Skeleton } from '@/components/feedback/skeleton';
import { useLandlordRevenueSection } from '../../hooks/use-landlord-revenue-section';
import { LandlordRevenueSummaryCards } from './landlord-revenue-summary-cards';
import { LandlordRevenueChart } from './landlord-revenue-chart';
import { LandlordRevenueDebtTable } from './landlord-revenue-debt-table';

export interface LandlordRevenueSectionProps {
  buildings: readonly BuildingMyListItemDto[];
}

export const LandlordRevenueSection = ({ buildings }: LandlordRevenueSectionProps) => {
  const { t } = useTranslation('dashboard');
  const {
    from,
    to,
    activePreset,
    buildingId,
    rangeOptions,
    buildingOptions,
    periods,
    summary,
    collectionUnavailable,
    hasInvoices,
    activeDebtPeriod,
    debtItems,
    debtPagination,
    isLoading,
    isFetching,
    isError,
    handlePresetChange,
    handleFromChange,
    handleToChange,
    handleBuildingChange,
    handleSelectDebtPeriod,
    handleDebtPageChange,
    handleOpenInvoice,
    handleRetry,
  } = useLandlordRevenueSection(buildings);

  return (
    <Card className="overflow-hidden rounded-2xl bg-rentify-surface border border-rentify-divider shadow-card p-0">
      <div className="bg-teal-surface/70 border-b border-teal-border px-5 py-4 sm:px-6 sm:py-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
          <div className="flex items-start gap-3">
            <span className="w-10 h-10 rounded-xl bg-teal-gradient text-rentify-on-primary flex items-center justify-center shrink-0 shadow-xs">
              <BarChart3 className="w-5 h-5" aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-slate-darkest tracking-tight">
                {t('revenue.sectionTitle')}
              </h2>
              <p className="text-xs sm:text-sm text-rentify-text-secondary mt-0.5">{t('revenue.sectionSubtitle')}</p>
            </div>
          </div>

          <SegmentedControl
            label={t('revenue.rangeFilterLabel')}
            value={activePreset ?? 0}
            options={rangeOptions}
            onChange={handlePresetChange}
            disabled={isLoading}
            className="bg-rentify-surface border border-teal-border self-start lg:self-auto"
          />
        </div>

        <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3">
          <div className="flex items-center gap-2">
            <MonthPicker
              value={from}
              onChange={handleFromChange}
              aria-label={t('revenue.fromPeriodLabel')}
              disabled={isLoading}
              className="min-h-10 py-1 border-teal-border"
            />
            <span className="text-xs font-semibold text-rentify-text-secondary">{t('revenue.periodSeparator')}</span>
            <MonthPicker
              value={to}
              onChange={handleToChange}
              aria-label={t('revenue.toPeriodLabel')}
              disabled={isLoading}
              className="min-h-10 py-1 border-teal-border"
            />
          </div>

          <div className="sm:w-56 sm:ml-auto" aria-label={t('revenue.buildingFilterLabel')}>
            <SelectDropdown
              name="buildingId"
              options={buildingOptions}
              value={buildingId}
              onChange={(event) => handleBuildingChange(event.target.value)}
              leadingIcon={<Building2 className="w-4 h-4" aria-hidden="true" />}
              placeholder={t('revenue.allBuildings')}
              className="h-10 border-teal-border"
              disabled={isLoading}
            />
          </div>
        </div>
      </div>

      <div className="p-5 sm:p-6">
        {isLoading ? (
          <div className="space-y-4" role="status">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {Array.from({ length: 3 }).map((_, idx) => (
                <Skeleton key={idx} className="h-28 w-full rounded-2xl" />
              ))}
            </div>
            <Skeleton className="h-56 w-full rounded-2xl" />
            <Skeleton className="h-36 w-full rounded-xl" />
          </div>
        ) : isError ? (
          <ErrorState title={t('revenue.errorTitle')} message={t('revenue.errorDesc')} onRetry={handleRetry} />
        ) : !hasInvoices ? (
          <EmptyState icon={BarChart3} title={t('revenue.emptyTitle')} description={t('revenue.emptyDesc')} />
        ) : (
          <div className={isFetching ? 'space-y-6 opacity-80 transition-opacity' : 'space-y-6'}>
            {collectionUnavailable && (
              <AlertBanner variant="warning" title={t('revenue.collectionUnavailableTitle')}>
                {t('revenue.collectionUnavailableWarning')}
              </AlertBanner>
            )}

            <LandlordRevenueSummaryCards summary={summary} collectionUnavailable={collectionUnavailable} />

            <LandlordRevenueChart
              periods={periods}
              activeDebtPeriod={activeDebtPeriod}
              collectionUnavailable={collectionUnavailable}
              onSelectPeriod={handleSelectDebtPeriod}
            />

            <LandlordRevenueDebtTable
              activeDebtPeriod={activeDebtPeriod}
              items={debtItems}
              pagination={debtPagination}
              collectionUnavailable={collectionUnavailable}
              isFetching={isFetching}
              onPageChange={handleDebtPageChange}
              onOpenInvoice={handleOpenInvoice}
            />
          </div>
        )}
      </div>
    </Card>
  );
};
