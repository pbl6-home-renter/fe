import { useTranslation } from 'react-i18next';
import { Wallet } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { InvoiceStatus } from '../enums/invoice-status.enum';
import { useInvoicePayment } from '../hooks/use-invoice-payment';
import type { PaymentHistoryItemDto } from '../types/payment-invoice.dto';
import { InvoiceManualReceiptSection } from './invoice-manual-receipt-section';
import { InvoicePaymentHistorySection } from './invoice-payment-history-section';
import { InvoicePaymentLandlordActions } from './invoice-payment-landlord-actions';
import { InvoicePaymentQrSection } from './invoice-payment-qr-section';
import { InvoicePaymentSummarySection } from './invoice-payment-summary-section';

export interface InvoicePaymentCardProps {
  invoiceId: string;
  invoiceStatus: InvoiceStatus;
  isLandlord: boolean;
  hidePaymentQr?: boolean;
  isAccountLocked?: boolean;
}

const EMPTY_HISTORY_ITEMS: PaymentHistoryItemDto[] = [];

export const InvoicePaymentCard = ({
  invoiceId,
  invoiceStatus,
  isLandlord,
  hidePaymentQr = false,
  isAccountLocked = false,
}: InvoicePaymentCardProps) => {
  const { t } = useTranslation('invoices');
  const payment = useInvoicePayment(invoiceId, isLandlord, {
    invoiceStatus,
    hidePaymentQr,
    isAccountLocked,
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base font-semibold text-rentify-text-primary">
          <Wallet className="h-5 w-5 text-rentify-primary" aria-hidden="true" />
          <span>{t('payment.title')}</span>
        </CardTitle>
      </CardHeader>

      <CardContent className="space-y-5 pt-2">
        <InvoicePaymentSummarySection
          invoiceStatus={payment.invoiceStatus}
          summary={payment.summary.data}
          isLoading={payment.summary.isLoading}
          isError={payment.summary.isError}
          onRetry={() => void payment.summary.refetch()}
        />

        {payment.canShowQr && (
          <InvoicePaymentQrSection
            qrOpen={payment.qrOpen}
            qr={payment.qr.data}
            isLoading={payment.qr.isLoading}
            errorMessage={payment.qrErrorMessage}
            onToggleQr={payment.handleToggleQr}
            onRetry={() => void payment.qr.refetch()}
            onCopyCode={(code) => void payment.handleCopyTransferCode(code)}
          />
        )}

        {!payment.isPending && (
          <InvoicePaymentHistorySection
            items={payment.history.data?.items ?? EMPTY_HISTORY_ITEMS}
            isLoading={payment.history.isLoading}
            isError={payment.history.isError}
            onRetry={() => void payment.history.refetch()}
            canManagePayments={payment.canManagePayments}
            adjustingReceiptId={payment.adjustingReceiptId}
            adjustmentDelta={payment.adjustmentDelta}
            adjustmentReason={payment.adjustmentReason}
            isAdjusting={payment.adjust.isPending}
            onStartAdjust={payment.setAdjustingReceiptId}
            onDeltaChange={payment.setAdjustmentDelta}
            onReasonChange={payment.setAdjustmentReason}
            onSubmitAdjust={() => payment.adjust.mutate()}
          />
        )}

        {payment.canManagePayments && <InvoiceManualReceiptSection invoiceId={invoiceId} />}

        {payment.canManagePayments && <InvoicePaymentLandlordActions payment={payment} />}
      </CardContent>
    </Card>
  );
};
