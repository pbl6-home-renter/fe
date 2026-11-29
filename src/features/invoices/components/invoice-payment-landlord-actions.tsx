import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { SelectDropdown } from '@/components/ui/select-dropdown';
import { Textarea } from '@/components/ui/textarea';
import { formatVnd } from '@/lib/utils/format';
import type { useInvoicePayment } from '../hooks/use-invoice-payment';

interface InvoicePaymentLandlordActionsProps {
  payment: ReturnType<typeof useInvoicePayment>;
}

export const InvoicePaymentLandlordActions = ({ payment }: InvoicePaymentLandlordActionsProps) => {
  const { t } = useTranslation('invoices');
  const summary = payment.summary.data;

  return (
    <div className="space-y-4 border-t border-rentify-divider pt-4">
      <h3 className="font-semibold">{t('payment.manualTitle')}</h3>
      <SelectDropdown
        label={t('payment.method')}
        value={payment.method}
        options={[
          { value: 'cash', label: t('payment.cash') },
          { value: 'external_transfer', label: t('payment.externalTransfer') },
        ]}
        onSelectOption={(option) => payment.setMethod(option.value as 'cash' | 'external_transfer')}
      />
      {payment.method === 'external_transfer' && (
        <div className="grid gap-2 sm:grid-cols-2">
          <Input
            value={payment.externalBankCode}
            onChange={(event) => payment.setExternalBankCode(event.target.value)}
            placeholder={t('payment.externalBankCode')}
            aria-label={t('payment.externalBankCode')}
          />
          <Input
            value={payment.externalAccountNumber}
            onChange={(event) => payment.setExternalAccountNumber(event.target.value)}
            placeholder={t('payment.externalAccountNumber')}
            aria-label={t('payment.externalAccountNumber')}
            inputMode="numeric"
          />
        </div>
      )}
      <Input
        inputMode="numeric"
        value={payment.amount}
        onChange={(event) => payment.setAmount(event.target.value)}
        placeholder={t('payment.amount')}
        aria-label={t('payment.amount')}
      />
      <Textarea
        value={payment.note}
        onChange={(event) => payment.setNote(event.target.value)}
        placeholder={t('payment.note')}
        aria-label={t('payment.note')}
      />
      <Button
        type="button"
        disabled={
          !/^[1-9]\d*$/.test(payment.amount) ||
          !payment.note.trim() ||
          (payment.method === 'external_transfer' &&
            (!payment.externalBankCode.trim() || !/^[0-9]{6,20}$/.test(payment.externalAccountNumber))) ||
          payment.manual.isPending
        }
        isLoading={payment.manual.isPending}
        onClick={() => payment.manual.mutate()}
      >
        {t('payment.record')}
      </Button>
      {summary && Number(summary.excessAmount) > 0 && (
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
              BigInt(payment.refundAmount || '0') > BigInt(summary.excessAmount) ||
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
      {(payment.review.data?.length ?? 0) > 0 && (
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
