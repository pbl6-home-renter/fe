import type { KeyboardEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { CheckCircle2, ChevronRight } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Pagination } from '@/components/ui/pagination/pagination';
import { formatMonth, formatVnd } from '@/lib/utils/format';
import type { PaginationMeta } from '@/types/api';
import type { RevenueDebtItemDto } from '../../types/landlord-revenue.dto';

export interface LandlordRevenueDebtTableProps {
  activeDebtPeriod: string;
  items: readonly RevenueDebtItemDto[];
  pagination: PaginationMeta | null;
  collectionUnavailable: boolean;
  isFetching: boolean;
  onPageChange: (page: number) => void;
  onOpenInvoice: (invoiceId: string) => void;
}

export const LandlordRevenueDebtTable = ({
  activeDebtPeriod,
  items,
  pagination,
  collectionUnavailable,
  isFetching,
  onPageChange,
  onOpenInvoice,
}: LandlordRevenueDebtTableProps) => {
  const { t } = useTranslation('dashboard');
  const periodLabel = formatMonth(activeDebtPeriod);

  const handleRowKeyDown = (event: KeyboardEvent<HTMLElement>, invoiceId: string) => {
    if (event.target !== event.currentTarget) return;
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onOpenInvoice(invoiceId);
    }
  };

  return (
    <div className="space-y-3 pt-2 border-t border-rentify-divider">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-bold text-rentify-text-primary">
            {t('revenue.debtTableTitle', { period: periodLabel })}
          </h3>
          <p className="text-xs text-rentify-text-secondary mt-0.5">{t('revenue.debtTableHint')}</p>
        </div>
        {!collectionUnavailable && pagination && (
          <Badge variant={pagination.totalItems > 0 ? 'warning' : 'success'}>
            {t('revenue.debtCountBadge', { count: pagination.totalItems })}
          </Badge>
        )}
      </div>

      {collectionUnavailable ? (
        <div className="rounded-xl border border-rentify-divider bg-rentify-surface-container-low/50 px-4 py-6 text-center text-sm text-rentify-text-secondary">
          {t('revenue.debtUnavailableDesc')}
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-xl border border-rentify-divider bg-rentify-surface-container-low/50 px-4 py-6 flex flex-col items-center justify-center text-center gap-1.5">
          <CheckCircle2 className="w-6 h-6 text-rentify-success" aria-hidden="true" />
          <p className="text-sm font-semibold text-rentify-text-primary">
            {t('revenue.debtEmptyTitle', { period: periodLabel })}
          </p>
          <p className="text-xs text-rentify-text-secondary">{t('revenue.debtEmptyDesc')}</p>
        </div>
      ) : (
        <>
          {/* Desktop table */}
          <div className="hidden md:block rounded-xl border border-rentify-divider overflow-hidden">
            <Table>
              <caption className="sr-only">{t('revenue.debtTableTitle', { period: periodLabel })}</caption>
              <TableHeader>
                <TableRow>
                  <TableHead>{t('revenue.colRoom')}</TableHead>
                  <TableHead>{t('revenue.colBuilding')}</TableHead>
                  <TableHead>{t('revenue.colInvoiceCode')}</TableHead>
                  <TableHead className="text-right">{t('revenue.colTotalAmount')}</TableHead>
                  <TableHead className="text-right">{t('revenue.colCollectedAmount')}</TableHead>
                  <TableHead className="text-right">{t('revenue.colOutstandingAmount')}</TableHead>
                  <TableHead className="w-8" aria-label={t('revenue.colAction')} />
                </TableRow>
              </TableHeader>
              <TableBody>
                {items.map((item) => (
                  <TableRow
                    key={item.invoiceId}
                    tabIndex={0}
                    onClick={() => onOpenInvoice(item.invoiceId)}
                    onKeyDown={(event) => handleRowKeyDown(event, item.invoiceId)}
                    className="cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-rentify-primary"
                  >
                    <TableCell className="font-semibold text-rentify-text-primary">{item.roomName}</TableCell>
                    <TableCell className="text-rentify-text-secondary">{item.buildingName}</TableCell>
                    <TableCell className="font-mono text-xs text-rentify-text-secondary">{item.invoiceCode}</TableCell>
                    <TableCell className="text-right tabular-nums text-rentify-text-primary">
                      {formatVnd(item.totalAmount)}
                    </TableCell>
                    <TableCell className="text-right tabular-nums text-rentify-success font-medium">
                      {formatVnd(item.collectedAmount)}
                    </TableCell>
                    <TableCell className="text-right tabular-nums text-rentify-error font-bold">
                      {formatVnd(item.outstandingAmount)}
                    </TableCell>
                    <TableCell className="text-right">
                      <ChevronRight className="w-4 h-4 text-rentify-text-secondary inline-block" aria-hidden="true" />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {/* Mobile cards */}
          <div className="md:hidden space-y-2.5">
            {items.map((item) => (
              <div
                key={item.invoiceId}
                role="button"
                tabIndex={0}
                onClick={() => onOpenInvoice(item.invoiceId)}
                onKeyDown={(event) => handleRowKeyDown(event, item.invoiceId)}
                className="rounded-xl border border-rentify-divider bg-rentify-surface p-3.5 space-y-2 cursor-pointer transition-colors hover:bg-rentify-surface-container-low focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rentify-primary"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-rentify-text-primary truncate">{item.roomName}</p>
                    <p className="text-xs text-rentify-text-secondary truncate">{item.buildingName}</p>
                  </div>
                  <span className="text-sm font-bold text-rentify-error tabular-nums shrink-0">
                    {formatVnd(item.outstandingAmount)}
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs text-rentify-text-secondary pt-1 border-t border-rentify-divider/60 tabular-nums">
                  <span>{item.invoiceCode}</span>
                  <span>
                    {t('revenue.mobileCollectedRatio', {
                      collected: formatVnd(item.collectedAmount),
                      total: formatVnd(item.totalAmount),
                    })}
                  </span>
                </div>
              </div>
            ))}
          </div>

          {pagination && pagination.totalPages > 1 && (
            <Pagination
              page={pagination.pageNo}
              totalPages={pagination.totalPages}
              onPageChange={onPageChange}
              disabled={isFetching}
              className="pt-2"
            />
          )}
        </>
      )}
    </div>
  );
};
