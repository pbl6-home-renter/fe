import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { formatVnd } from '@/lib/utils/format';
import type { useInvoicePayment } from '../hooks/use-invoice-payment';

interface InvoicePaymentLandlordActionsProps {
  payment: ReturnType<typeof useInvoicePayment>;
}

export const InvoicePaymentLandlordActions = ({ payment }: InvoicePaymentLandlordActionsProps) => {
  const { t } = useTranslation('invoices');
  const hasReviewItems = (payment.review.data?.length ?? 0) > 0;

  if (!hasReviewItems) return null;

  return (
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
  );
};
