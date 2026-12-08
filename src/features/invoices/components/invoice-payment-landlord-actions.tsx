import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { formatVnd } from '@/lib/utils/format';
import type { useInvoicePayment } from '../hooks/use-invoice-payment';

interface InvoicePaymentLandlordActionsProps {
  payment: ReturnType<typeof useInvoicePayment>;
}

export const InvoicePaymentLandlordActions = ({ payment }: InvoicePaymentLandlordActionsProps) => {
  const { t } = useTranslation('invoices');
  const summary = payment.summary.data;
  const hasExcess = Boolean(summary && Number(summary.excessAmount) > 0);
  const hasReviewItems = (payment.review.data?.length ?? 0) > 0;

  if (!hasExcess && !hasReviewItems) return null;

  return (
    <div className="space-y-4">
      {hasExcess && summary && (
        <div className="space-y-2 border-t border-rentify-divider pt-4">
          <h3 className="font-semibold">{t('payment.refundTitle')}</h3>
          <Input
            inputMode="numeric"
            value={payment.refundAmount}
            onChange={(event) => payment.setRefundAmount(event.target.value)}
            placeholder={t('payment.amount')}
            aria-label={t('payment.amount')}
          />
          <Textarea
            value={payment.refundReason}
            onChange={(event) => payment.setRefundReason(event.target.value)}
            placeholder={t('payment.reason')}
            aria-label={t('payment.reason')}
          />
          <Button
            type="button"
            disabled={
              !/^[1-9]\d*$/.test(payment.refundAmount) ||
              Number(payment.refundAmount || '0') > Number(summary.excessAmount) ||
              !payment.refundReason.trim() ||
              payment.refund.isPending
            }
            isLoading={payment.refund.isPending}
            onClick={() => payment.refund.mutate()}
          >
            {t('payment.recordRefund')}
          </Button>
        </div>
      )}
      {hasReviewItems && (
        <div className="space-y-2 border-t border-rentify-divider pt-4">
          <h3 className="font-semibold">{t('payment.reviewTitle')}</h3>
          <Textarea
            value={payment.reviewReason}
            onChange={(event) => payment.setReviewReason(event.target.value)}
            placeholder={t('payment.reason')}
            aria-label={t('payment.reason')}
          />
          {payment.review.data?.map((receipt) => (
            <div key={receipt.id} className="flex items-center justify-between gap-2 text-sm">
              <span>
                {formatVnd(receipt.amount)} · {receipt.note}
              </span>
              <Button
                type="button"
                variant="outline"
                disabled={!payment.reviewReason.trim() || payment.allocate.isPending}
                onClick={() => payment.allocate.mutate(receipt.id)}
              >
                {t('payment.allocateHere')}
              </Button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
