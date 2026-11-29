import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { formatVnd } from '@/lib/utils/format';
import { useInvoicePayment } from '../hooks/use-invoice-payment';
import { InvoicePaymentLandlordActions } from './invoice-payment-landlord-actions';

interface InvoicePaymentCardProps {
  invoiceId: string;
  isLandlord: boolean;
  hidePaymentQr?: boolean;
  isAccountLocked?: boolean;
}

export const InvoicePaymentCard = ({
  invoiceId,
  isLandlord,
  hidePaymentQr = false,
  isAccountLocked = false,
}: InvoicePaymentCardProps) => {
  const { t } = useTranslation('invoices');
  const payment = useInvoicePayment(invoiceId, isLandlord, { hidePaymentQr, isAccountLocked });
  const summary = payment.summary.data;
  const canManagePayments = isLandlord && !isAccountLocked;

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t('payment.title')}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {payment.summary.isError && <p className="text-sm text-rentify-text-secondary">{t('payment.unavailable')}</p>}
        {summary && (
          <div className="space-y-1 text-sm text-rentify-text-primary">
            <p>
              {t('payment.collected')}: {formatVnd(summary.collectedAmount)}
            </p>
            <p>
              {t('payment.remaining')}: {formatVnd(summary.remainingAmount)}
            </p>
            <p>
              {t('payment.excess')}: {formatVnd(summary.excessAmount)}
            </p>
          </div>
        )}
        {(payment.history.data?.receipts.length ?? 0) > 0 && (
          <div className="space-y-2 border-t border-rentify-divider pt-4">
            <h3 className="font-semibold">{t('payment.historyTitle')}</h3>
            {payment.history.data?.receipts.map((receipt) => (
              <div key={receipt.id} className="space-y-2 rounded-xl border border-rentify-divider p-3 text-sm">
                <p>
                  {t('payment.receiptLine', {
                    amount: formatVnd(receipt.effectiveAmount),
                    method: t(
                      receipt.method === 'cash'
                        ? 'payment.cash'
                        : receipt.method === 'sepay'
                          ? 'payment.sepay'
                          : 'payment.externalTransfer',
                    ),
                  })}
                </p>
                {receipt.note && <p className="text-rentify-text-secondary">{receipt.note}</p>}
                {receipt.adjustments.map((entry) => (
                  <p key={entry.id} className="text-rentify-text-secondary">
                    {t('payment.adjustmentLine', { amount: formatVnd(entry.delta), reason: entry.reason })}
                  </p>
                ))}
                {canManagePayments && receipt.method !== 'sepay' && (
                  <Button type="button" variant="outline" onClick={() => payment.setAdjustingReceiptId(receipt.id)}>
                    {t('payment.adjust')}
                  </Button>
                )}
                {canManagePayments && payment.adjustingReceiptId === receipt.id && (
                  <div className="space-y-2">
                    <Input
                      value={payment.adjustmentDelta}
                      onChange={(event) => payment.setAdjustmentDelta(event.target.value)}
                      placeholder={t('payment.signedDelta')}
                      aria-label={t('payment.signedDelta')}
                    />
                    <Textarea
                      value={payment.adjustmentReason}
                      onChange={(event) => payment.setAdjustmentReason(event.target.value)}
                      placeholder={t('payment.reason')}
                      aria-label={t('payment.reason')}
                    />
                    <Button
                      type="button"
                      disabled={
                        !/^-?[1-9]\d*$/.test(payment.adjustmentDelta) ||
                        !payment.adjustmentReason.trim() ||
                        payment.adjust.isPending
                      }
                      isLoading={payment.adjust.isPending}
                      onClick={() => payment.adjust.mutate()}
                    >
                      {t('payment.saveAdjustment')}
                    </Button>
                  </div>
                )}
              </div>
            ))}
            {payment.history.data?.refunds.map((refund) => (
              <p key={refund.id} className="text-sm text-rentify-text-secondary">
                {t('payment.refundLine', { amount: formatVnd(refund.amount), reason: refund.reason })}
              </p>
            ))}
          </div>
        )}
        {!hidePaymentQr && summary?.remainingAmount !== '0' && (
          <Button type="button" variant="outline" onClick={() => payment.setQrOpen(!payment.qrOpen)}>
            {payment.qrOpen ? t('payment.hideQr') : t('payment.showQr')}
          </Button>
        )}
        {!hidePaymentQr && payment.qrOpen && payment.qr.isError && (
          <p className="text-sm text-rentify-text-secondary">{t('payment.noQr')}</p>
        )}
        {!hidePaymentQr && payment.qrOpen && payment.qr.data && (
          <div className="space-y-2 text-sm text-rentify-text-primary">
            <p className="font-semibold">{t('payment.sandboxOnly')}</p>
            <img src={payment.qr.data.qrUrl} alt={t('payment.qrAlt')} className="h-56 w-56" />
            <p>
              {payment.qr.data.bankCode} · {payment.qr.data.accountNumber} · {payment.qr.data.accountName}
            </p>
            <p>
              {t('payment.transferCode')}: <strong>{payment.qr.data.code}</strong>
            </p>
            <p className="text-rentify-text-secondary">{t('payment.delayedConfirmation')}</p>
          </div>
        )}
        {canManagePayments && <InvoicePaymentLandlordActions payment={payment} />}
      </CardContent>
    </Card>
  );
};
