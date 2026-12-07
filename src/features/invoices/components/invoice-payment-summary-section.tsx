import { useTranslation } from 'react-i18next';
import { AlertBanner } from '@/components/feedback/alert-banner';
import { ErrorState } from '@/components/feedback/error-state';
import { Skeleton } from '@/components/feedback/skeleton';
import { Badge, type BadgeVariant } from '@/components/ui/badge';
import { formatVnd } from '@/lib/utils/format';
import { InvoiceStatus } from '../enums/invoice-status.enum';
import { CollectionStatus } from '../enums/payment-collection.enum';
import type { InvoicePaymentSummaryDto } from '../types/payment-invoice.dto';

export interface InvoicePaymentSummarySectionProps {
  invoiceStatus: InvoiceStatus;
  summary?: InvoicePaymentSummaryDto;
  isLoading: boolean;
  isError: boolean;
  onRetry: () => void;
}

const COLLECTION_BADGE_VARIANT: Record<CollectionStatus, BadgeVariant> = {
  [CollectionStatus.UNPAID]: 'warning',
  [CollectionStatus.PARTIAL]: 'primary',
  [CollectionStatus.PAID]: 'success',
};

const COLLECTION_LABEL_KEY: Record<
  CollectionStatus,
  'payment.collectionStatus.unpaid' | 'payment.collectionStatus.partial' | 'payment.collectionStatus.paid'
> = {
  [CollectionStatus.UNPAID]: 'payment.collectionStatus.unpaid',
  [CollectionStatus.PARTIAL]: 'payment.collectionStatus.partial',
  [CollectionStatus.PAID]: 'payment.collectionStatus.paid',
};

export const InvoicePaymentSummarySection = ({
  invoiceStatus,
  summary,
  isLoading,
  isError,
  onRetry,
}: InvoicePaymentSummarySectionProps) => {
  const { t } = useTranslation('invoices');

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <Skeleton className="h-20 w-full rounded-xl" />
        <Skeleton className="h-20 w-full rounded-xl" />
        <Skeleton className="h-20 w-full rounded-xl" />
      </div>
    );
  }

  if (isError) {
    return (
      <ErrorState
        title={t('payment.summaryErrorTitle')}
        message={t('payment.unavailable')}
        retryText={t('actions.retry')}
        onRetry={onRetry}
      />
    );
  }

  if (!summary) return null;

  const hasExcess = Number(summary.excessAmount) > 0;
  const hasRefunded = Number(summary.refundedAmount) > 0;

  return (
    <div className="space-y-4">
      {invoiceStatus === InvoiceStatus.VOID && (
        <AlertBanner variant="warning" title={t('payment.voidStatusTitle')}>
          <span className="text-sm">{t('payment.voidStatusDesc')}</span>
        </AlertBanner>
      )}

      {invoiceStatus === InvoiceStatus.PENDING && (
        <AlertBanner variant="info" title={t('payment.pendingStatusTitle')}>
          <span className="text-sm">{t('payment.pendingStatusDesc')}</span>
        </AlertBanner>
      )}

      <div className="flex flex-wrap items-center gap-2">
        <span className="text-sm text-rentify-text-secondary">{t('payment.collectionStatusLabel')}:</span>
        {invoiceStatus === InvoiceStatus.VOID ? (
          <Badge variant="error">{t('status.void')}</Badge>
        ) : (
          <Badge variant={COLLECTION_BADGE_VARIANT[summary.collectionStatus]}>
            {t(COLLECTION_LABEL_KEY[summary.collectionStatus])}
          </Badge>
        )}
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-rentify-divider bg-rentify-surface-container-low p-3.5">
          <p className="text-xs font-medium text-rentify-text-secondary">{t('payment.totalAmount')}</p>
          <p className="mt-1 text-base font-bold tabular-nums text-rentify-text-primary">
            {formatVnd(summary.totalAmount)}
          </p>
        </div>

        <div className="rounded-xl border border-rentify-divider bg-rentify-surface-container-low p-3.5">
          <p className="text-xs font-medium text-rentify-text-secondary">{t('payment.collected')}</p>
          <p className="mt-1 text-base font-bold tabular-nums text-rentify-success">
            {formatVnd(summary.collectedAmount)}
          </p>
        </div>

        <div className="rounded-xl border border-rentify-divider bg-rentify-surface-container-low p-3.5">
          <p className="text-xs font-medium text-rentify-text-secondary">{t('payment.remaining')}</p>
          <p className="mt-1 text-base font-bold tabular-nums text-rentify-text-primary">
            {formatVnd(summary.remainingAmount)}
          </p>
        </div>

        <div className="rounded-xl border border-rentify-divider bg-rentify-surface-container-low p-3.5">
          <p className="text-xs font-medium text-rentify-text-secondary">{t('payment.excess')}</p>
          <p
            className={
              hasExcess
                ? 'mt-1 text-base font-bold tabular-nums text-rentify-warning'
                : 'mt-1 text-base font-bold tabular-nums text-rentify-text-secondary'
            }
          >
            {formatVnd(summary.excessAmount)}
          </p>
          {hasRefunded && (
            <p className="mt-0.5 text-xs tabular-nums text-rentify-text-secondary">
              {t('payment.refundedLabel', { amount: formatVnd(summary.refundedAmount) })}
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
