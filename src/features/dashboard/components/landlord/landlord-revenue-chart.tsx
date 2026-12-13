import { useTranslation } from 'react-i18next';
import { cn } from '@/lib/utils/cn';
import { formatMonth, formatVnd } from '@/lib/utils/format';
import type { RevenuePeriodDto } from '../../types/landlord-revenue.dto';
import { computeNiceChartMax, formatChartAxisTick, parseVndAmount } from '../../utils/revenue-period.utils';

export interface LandlordRevenueChartProps {
  periods: readonly RevenuePeriodDto[];
  activeDebtPeriod: string;
  collectionUnavailable: boolean;
  onSelectPeriod: (period: string) => void;
}

export const LandlordRevenueChart = ({
  periods,
  activeDebtPeriod,
  collectionUnavailable,
  onSelectPeriod,
}: LandlordRevenueChartProps) => {
  const { t } = useTranslation('dashboard');

  const rawMax = periods.reduce((acc, item) => {
    const issued = parseVndAmount(item.issuedTotal);
    const collected = collectionUnavailable ? 0 : parseVndAmount(item.netCollectedAmount ?? item.collectedAmount);
    return Math.max(acc, issued, collected);
  }, 0);

  const chartMax = computeNiceChartMax(rawMax);
  const selectedPeriod = periods.find((item) => item.period === activeDebtPeriod) ?? periods[periods.length - 1];

  const renderAxisLabel = (val: number) => {
    const tick = formatChartAxisTick(val);
    if (tick.unit === 'million') return t('revenue.axisMillion', { value: tick.displayNumber });
    if (tick.unit === 'thousand') return t('revenue.axisThousand', { value: tick.displayNumber });
    return tick.displayNumber;
  };

  const axisTicks = chartMax > 0 ? [chartMax, chartMax / 2, 0] : [0];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-bold text-rentify-text-primary">{t('revenue.chartTitle')}</h3>
          <p className="text-xs text-rentify-text-secondary mt-0.5">{t('revenue.chartHint')}</p>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-rentify-text-secondary">
          <span className="inline-flex items-center gap-2">
            <span className="w-3 h-3 rounded-xs bg-rentify-primary/80" aria-hidden="true" />
            {t('revenue.legendIssued')}
          </span>
          {!collectionUnavailable && (
            <span className="inline-flex items-center gap-2">
              <span className="w-3 h-3 rounded-xs bg-teal-primary" aria-hidden="true" />
              {t('revenue.legendCollected')}
            </span>
          )}
        </div>
      </div>

      {selectedPeriod && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-border bg-rentify-primary-container/45 px-4 py-3 text-sm">
          <span className="font-bold text-rentify-primary tabular-nums">
            {t('revenue.selectedPeriodBadge', { month: formatMonth(selectedPeriod.period) })}
          </span>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-xs sm:text-sm tabular-nums">
            <span className="text-rentify-text-secondary">
              {t('revenue.legendIssued')}:{' '}
              <strong className="font-bold text-rentify-text-primary">{formatVnd(selectedPeriod.issuedTotal)}</strong>
            </span>
            {!collectionUnavailable && (
              <>
                <span className="text-rentify-text-secondary">
                  {t('revenue.legendCollected')}:{' '}
                  <strong className="font-bold text-teal-primary">
                    {formatVnd(selectedPeriod.netCollectedAmount ?? selectedPeriod.collectedAmount)}
                  </strong>
                </span>
                <span className="text-rentify-text-secondary">
                  {t('revenue.colOutstandingAmount')}:{' '}
                  <strong
                    className={cn(
                      'font-bold',
                      parseVndAmount(selectedPeriod.outstandingAmount) > 0
                        ? 'text-rentify-error'
                        : 'text-rentify-success',
                    )}
                  >
                    {formatVnd(selectedPeriod.outstandingAmount)}
                  </strong>
                </span>
              </>
            )}
          </div>
        </div>
      )}

      <div className="overflow-x-auto pb-1">
        <div className="min-w-[320px] rounded-2xl border border-rentify-divider bg-rentify-surface-container-low/60 p-4 sm:p-5">
          <div className="flex items-stretch gap-3">
            {/* Y-axis reference labels */}
            <div
              className="hidden sm:flex flex-col justify-between text-right text-xs font-medium text-rentify-text-muted tabular-nums pb-7 pt-1 w-14 shrink-0"
              aria-hidden="true"
            >
              {axisTicks.map((tickVal) => (
                <span key={tickVal}>{renderAxisLabel(tickVal)}</span>
              ))}
            </div>

            {/* Chart plot area with horizontal dashed guides */}
            <div className="relative flex-1">
              <div
                className="pointer-events-none absolute inset-x-0 top-1 bottom-7 flex flex-col justify-between"
                aria-hidden="true"
              >
                {axisTicks.map((tickVal) => (
                  <div key={tickVal} className="w-full border-t border-dashed border-rentify-divider" />
                ))}
              </div>

              <div
                className="relative z-10 grid gap-2 sm:gap-3 items-end"
                style={{ gridTemplateColumns: `repeat(${Math.max(periods.length, 1)}, minmax(48px, 1fr))` }}
                role="group"
                aria-label={t('revenue.chartTitle')}
              >
                {periods.map((item) => {
                  const issued = parseVndAmount(item.issuedTotal);
                  const collected = collectionUnavailable
                    ? null
                    : parseVndAmount(item.netCollectedAmount ?? item.collectedAmount);
                  const issuedPct =
                    chartMax > 0 ? Math.max(issued > 0 ? 5 : 0, Math.round((issued / chartMax) * 100)) : 0;
                  const collectedPct =
                    collected !== null && chartMax > 0
                      ? Math.max(collected > 0 ? 5 : 0, Math.round((collected / chartMax) * 100))
                      : 0;
                  const isSelected = item.period === activeDebtPeriod;
                  const monthLabel = formatMonth(item.period);
                  const tooltip =
                    collected === null
                      ? t('revenue.barTooltipIssuedOnly', { month: monthLabel, issued: formatVnd(issued) })
                      : t('revenue.barTooltipFull', {
                          month: monthLabel,
                          issued: formatVnd(issued),
                          collected: formatVnd(collected),
                        });

                  return (
                    <button
                      key={item.period}
                      type="button"
                      aria-pressed={isSelected}
                      aria-label={tooltip}
                      title={tooltip}
                      onClick={() => onSelectPeriod(item.period)}
                      className={cn(
                        'group flex flex-col items-center gap-2 rounded-xl px-1.5 pt-1 pb-1.5 transition-all duration-150 cursor-pointer',
                        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rentify-primary',
                        isSelected
                          ? 'bg-rentify-primary-container/65 ring-1 ring-rentify-primary/45 shadow-xs'
                          : 'hover:bg-rentify-surface/90',
                      )}
                    >
                      <div className="h-44 w-full flex items-end justify-center gap-1.5">
                        <div className="h-full w-4 sm:w-5 flex items-end">
                          <div
                            className="w-full rounded-t-md bg-rentify-primary/80 transition-all duration-200 group-hover:bg-rentify-primary"
                            style={{ height: `${issuedPct}%` }}
                          />
                        </div>
                        {!collectionUnavailable && (
                          <div className="h-full w-4 sm:w-5 flex items-end">
                            <div
                              className="w-full rounded-t-md bg-teal-primary transition-all duration-200 group-hover:bg-teal-accent"
                              style={{ height: `${collectedPct}%` }}
                            />
                          </div>
                        )}
                      </div>

                      <span
                        className={cn(
                          'text-xs tabular-nums whitespace-nowrap',
                          isSelected ? 'font-bold text-rentify-primary' : 'font-medium text-rentify-text-secondary',
                        )}
                      >
                        {monthLabel}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
