import { useTranslation } from 'react-i18next';
import { ErrorState } from '@/components/feedback/error-state';
import { Skeleton } from '@/components/feedback/skeleton';
import { Badge, type BadgeVariant } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { formatDateTime, formatVnd } from '@/lib/utils/format';
import { PaymentHistoryKind, PaymentReceiptMethod } from '../enums/payment-collection.enum';
import type { PaymentHistoryItemDto } from '../types/payment-invoice.dto';

export interface InvoicePaymentHistorySectionProps {
  items: PaymentHistoryItemDto[];
  isLoading: boolean;
  isError: boolean;
  onRetry: () => void;
  canManagePayments: boolean;
  adjustingReceiptId: string | null;
  adjustmentDelta: string;
  adjustmentReason: string;
  isAdjusting: boolean;
  onStartAdjust: (receiptId: string) => void;
  onDeltaChange: (value: string) => void;
  onReasonChange: (value: string) => void;
  onSubmitAdjust: () => void;
}

const HISTORY_BADGE_VARIANT: Record<PaymentHistoryKind, BadgeVariant> = {
  [PaymentHistoryKind.RECEIPT]: 'success',
  [PaymentHistoryKind.ADJUSTMENT]: 'primary',
  [PaymentHistoryKind.REFUND]: 'warning',
};

const HISTORY_KIND_LABEL_KEY: Record<
  PaymentHistoryKind,
  'payment.historyKinds.receipt' | 'payment.historyKinds.adjustment' | 'payment.historyKinds.refund'
> = {
  [PaymentHistoryKind.RECEIPT]: 'payment.historyKinds.receipt',
  [PaymentHistoryKind.ADJUSTMENT]: 'payment.historyKinds.adjustment',
  [PaymentHistoryKind.REFUND]: 'payment.historyKinds.refund',
};

export const InvoicePaymentHistorySection = ({
  items,
  isLoading,
  isError,
  onRetry,
  canManagePayments,
  adjustingReceiptId,
  adjustmentDelta,
  adjustmentReason,
  isAdjusting,
  onStartAdjust,
  onDeltaChange,
  onReasonChange,
  onSubmitAdjust,
}: InvoicePaymentHistorySectionProps) => {
  const { t } = useTranslation('invoices');

  const getMethodLabel = (method?: string) => {
    if (method === PaymentReceiptMethod.CASH) return t('payment.cash');
    if (method === PaymentReceiptMethod.SEPAY) return t('payment.sepay');
    return t('payment.externalTransfer');
  };

  return (
    <div className="space-y-3 border-t border-rentify-divider pt-4">
      <h3 className="text-sm font-semibold text-rentify-text-primary">{t('payment.historyTitle')}</h3>

      {isLoading ? (
        <div className="space-y-2">
          <Skeleton className="h-14 w-full rounded-xl" />
          <Skeleton className="h-14 w-full rounded-xl" />
        </div>
      ) : isError ? (
        <ErrorState
          title={t('payment.historyErrorTitle')}
          message={t('payment.unavailable')}
          retryText={t('actions.retry')}
          onRetry={onRetry}
        />
      ) : items.length === 0 ? (
        <p className="text-sm text-rentify-text-secondary">{t('payment.historyEmpty')}</p>
      ) : (
        <div className="space-y-2.5">
          {items.map((item) => {
            const isManualReceipt =
              item.kind === PaymentHistoryKind.RECEIPT && item.method !== PaymentReceiptMethod.SEPAY;
            const detailText = item.kind === PaymentHistoryKind.RECEIPT ? item.note : item.reason;

            return (
              <div
                key={`${item.kind}-${item.id}`}
                className="space-y-2 rounded-xl border border-rentify-divider bg-rentify-surface-container-low/40 p-3.5 text-sm"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant={HISTORY_BADGE_VARIANT[item.kind]}>{t(HISTORY_KIND_LABEL_KEY[item.kind])}</Badge>
                    {item.kind === PaymentHistoryKind.RECEIPT && (
                      <span className="text-xs text-rentify-text-secondary">{getMethodLabel(item.method)}</span>
                    )}
                  </div>
                  <span className="font-semibold tabular-nums text-rentify-text-primary">{formatVnd(item.amount)}</span>
                </div>

                {detailText && <p className="text-sm text-rentify-text-secondary">{detailText}</p>}

                <p className="text-xs tabular-nums text-rentify-text-secondary">{formatDateTime(item.occurredAt)}</p>

                {canManagePayments && isManualReceipt && (
                  <Button type="button" variant="outline" size="sm" onClick={() => onStartAdjust(item.id)}>
                    {t('payment.adjust')}
                  </Button>
                )}

                {canManagePayments && adjustingReceiptId === item.id && (
                  <div className="space-y-2 pt-1">
                    <Input
                      value={adjustmentDelta}
                      onChange={(event) => onDeltaChange(event.target.value)}
                      placeholder={t('payment.signedDelta')}
                      aria-label={t('payment.signedDelta')}
                    />
                    <Textarea
                      value={adjustmentReason}
                      onChange={(event) => onReasonChange(event.target.value)}
                      placeholder={t('payment.reason')}
                      aria-label={t('payment.reason')}
                    />
                    <Button
                      type="button"
                      size="sm"
                      disabled={!/^-?[1-9]\d*$/.test(adjustmentDelta) || !adjustmentReason.trim() || isAdjusting}
                      isLoading={isAdjusting}
                      onClick={onSubmitAdjust}
                    >
                      {t('payment.saveAdjustment')}
                    </Button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
