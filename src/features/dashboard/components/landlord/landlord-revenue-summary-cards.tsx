import { useTranslation } from 'react-i18next';
import { AlertCircle, Banknote, Receipt } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils/cn';
import { formatVnd } from '@/lib/utils/format';
import type { RevenuePeriodSummary } from '../../utils/revenue-period.utils';

export interface LandlordRevenueSummaryCardsProps {
  summary: RevenuePeriodSummary;
  collectionUnavailable: boolean;
}

export const LandlordRevenueSummaryCards = ({ summary, collectionUnavailable }: LandlordRevenueSummaryCardsProps) => {
  const { t } = useTranslation('dashboard');
  const unavailableLabel = t('revenue.unavailableValue');

  const hasOutstanding = Number(summary.totalOutstanding ?? 0) > 0;
  const hasUnderpaid = (summary.underpaidInvoiceCount ?? 0) > 0;
  const collectionPct = summary.collectionRatePct;

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      <Card className="p-4 sm:p-5 rounded-2xl bg-teal-surface border border-teal-border shadow-xs flex flex-col justify-between gap-3">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-semibold text-teal-primary">{t('revenue.summaryCollected')}</span>
          <span className="w-9 h-9 rounded-xl bg-teal-primary/15 text-teal-primary flex items-center justify-center shrink-0">
            <Banknote className="w-4 h-4" aria-hidden="true" />
          </span>
        </div>

        <div className="space-y-2">
          <div className="flex items-baseline justify-between gap-2 flex-wrap">
            <p className="text-xl sm:text-2xl font-extrabold text-teal-primary tracking-tight tabular-nums">
              {collectionUnavailable || summary.totalCollected === null
                ? unavailableLabel
                : formatVnd(summary.totalCollected)}
            </p>
            {collectionPct !== null && (
              <span className="text-xs font-bold text-teal-primary bg-rentify-surface border border-teal-border px-2 py-0.5 rounded-full tabular-nums">
                {t('revenue.collectionRateBadge', { percent: collectionPct })}
              </span>
            )}
          </div>

          {collectionPct !== null && (
            <div className="h-1.5 w-full rounded-full bg-teal-primary/15 overflow-hidden" aria-hidden="true">
              <div
                className="h-full rounded-full bg-teal-primary transition-all duration-300"
                style={{ width: `${collectionPct}%` }}
              />
            </div>
          )}

          <p className="text-xs text-rentify-text-secondary tabular-nums">
            {t('revenue.summaryIssuedSub', { amount: formatVnd(summary.totalIssued) })}
          </p>
        </div>
      </Card>

      <Card
        className={cn(
          'p-4 sm:p-5 rounded-2xl border shadow-xs flex flex-col justify-between gap-3',
          !collectionUnavailable && hasOutstanding
            ? 'bg-rentify-error/5 border-rentify-error/20'
            : 'bg-rentify-surface-container-low border-rentify-divider',
        )}
      >
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-semibold text-rentify-text-secondary">{t('revenue.summaryOutstanding')}</span>
          <span
            className={cn(
              'w-9 h-9 rounded-xl flex items-center justify-center shrink-0',
              !collectionUnavailable && hasOutstanding
                ? 'bg-rentify-error/15 text-rentify-error'
                : 'bg-rentify-success/10 text-rentify-success',
            )}
          >
            <AlertCircle className="w-4 h-4" aria-hidden="true" />
          </span>
        </div>

        <div className="space-y-1">
          <p
            className={cn(
              'text-xl sm:text-2xl font-extrabold tracking-tight tabular-nums',
              collectionUnavailable || !hasOutstanding ? 'text-rentify-text-primary' : 'text-rentify-error',
            )}
          >
            {collectionUnavailable || summary.totalOutstanding === null
              ? unavailableLabel
              : formatVnd(summary.totalOutstanding)}
          </p>
          <p className="text-xs text-rentify-text-secondary">{t('revenue.summaryOutstandingSub')}</p>
        </div>
      </Card>

      <Card
        className={cn(
          'p-4 sm:p-5 rounded-2xl border shadow-xs flex flex-col justify-between gap-3',
          !collectionUnavailable && hasUnderpaid
            ? 'bg-rentify-warning/5 border-rentify-warning/25'
            : 'bg-rentify-surface-container-low border-rentify-divider',
        )}
      >
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-semibold text-rentify-text-secondary">
            {t('revenue.summaryUnderpaidCount')}
          </span>
          <span
            className={cn(
              'w-9 h-9 rounded-xl flex items-center justify-center shrink-0',
              !collectionUnavailable && hasUnderpaid
                ? 'bg-rentify-warning/15 text-rentify-warning'
                : 'bg-slate-surface text-rentify-neutral',
            )}
          >
            <Receipt className="w-4 h-4" aria-hidden="true" />
          </span>
        </div>

        <div className="space-y-1">
          <p
            className={cn(
              'text-xl sm:text-2xl font-extrabold tracking-tight tabular-nums',
              collectionUnavailable || !hasUnderpaid ? 'text-rentify-text-primary' : 'text-rentify-warning',
            )}
          >
            {collectionUnavailable || summary.underpaidInvoiceCount === null
              ? unavailableLabel
              : summary.underpaidInvoiceCount}
          </p>
          <p className="text-xs text-rentify-text-secondary tabular-nums">
            {t('revenue.summaryInvoicesSub', { count: summary.totalInvoices })}
          </p>
        </div>
      </Card>
    </div>
  );
};
