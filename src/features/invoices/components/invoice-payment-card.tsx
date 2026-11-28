import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { SelectDropdown } from '@/components/ui/select-dropdown';
import { Textarea } from '@/components/ui/textarea';
import { formatVnd } from '@/lib/utils/format';
import { useInvoicePayment } from '../hooks/use-invoice-payment';

interface Props {
  invoiceId: string;
  isLandlord: boolean;
}

export const InvoicePaymentCard = ({ invoiceId, isLandlord }: Props) => {
  const { t } = useTranslation('invoices');
  const payment = useInvoicePayment(invoiceId, isLandlord);
  const summary = payment.summary.data;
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
                {isLandlord && receipt.method !== 'sepay' && (
                  <Button type="button" variant="outline" onClick={() => payment.setAdjustingReceiptId(receipt.id)}>
                    {t('payment.adjust')}
                  </Button>
                )}
                {payment.adjustingReceiptId === receipt.id && (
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
        {summary?.remainingAmount !== '0' && (
          <Button type="button" variant="outline" onClick={() => payment.setQrOpen(!payment.qrOpen)}>
            {payment.qrOpen ? t('payment.hideQr') : t('payment.showQr')}
          </Button>
        )}
        {payment.qrOpen && payment.qr.isError && (
          <p className="text-sm text-rentify-text-secondary">{t('payment.noQr')}</p>
        )}
        {payment.qrOpen && payment.qr.data && (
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
        {isLandlord && (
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
        )}
      </CardContent>
    </Card>
  );
};
