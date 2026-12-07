import { useTranslation } from 'react-i18next';
import { Copy, QrCode, RefreshCw } from 'lucide-react';
import { AlertBanner } from '@/components/feedback/alert-banner';
import { LoadingSpinner } from '@/components/feedback/loading-spinner';
import { Button } from '@/components/ui/button';
import { formatVnd } from '@/lib/utils/format';
import type { InvoicePaymentQrDto } from '../types/payment-invoice.dto';

export interface InvoicePaymentQrSectionProps {
  qrOpen: boolean;
  qr?: InvoicePaymentQrDto;
  isLoading: boolean;
  errorMessage: string | null;
  onToggleQr: () => void;
  onRetry: () => void;
  onCopyCode: (code: string) => void;
}

export const InvoicePaymentQrSection = ({
  qrOpen,
  qr,
  isLoading,
  errorMessage,
  onToggleQr,
  onRetry,
  onCopyCode,
}: InvoicePaymentQrSectionProps) => {
  const { t } = useTranslation('invoices');

  return (
    <div className="space-y-4 border-t border-rentify-divider pt-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Button type="button" variant="outline" size="md" onClick={onToggleQr} className="gap-2">
          <QrCode className="h-4 w-4" aria-hidden="true" />
          <span>{qrOpen ? t('payment.hideQr') : t('payment.showQr')}</span>
        </Button>
      </div>

      {qrOpen && (
        <div className="space-y-4 rounded-2xl border border-rentify-divider bg-rentify-surface-container-low/60 p-4">
          <AlertBanner variant="warning" title={t('payment.sandboxTitle')}>
            <span className="text-sm">{t('payment.sandboxOnly')}</span>
          </AlertBanner>

          {isLoading ? (
            <div className="flex min-h-48 items-center justify-center">
              <LoadingSpinner size="md" color="primary" />
            </div>
          ) : errorMessage ? (
            <AlertBanner
              variant="error"
              title={t('payment.qrErrorTitle')}
              action={
                <Button type="button" variant="outline" size="sm" onClick={onRetry} className="gap-1.5">
                  <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t('actions.retry')}</span>
                </Button>
              }
            >
              <span className="text-sm">{errorMessage}</span>
            </AlertBanner>
          ) : qr ? (
            <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-start">
              <div className="shrink-0 rounded-xl border border-rentify-divider bg-rentify-surface p-2 shadow-xs">
                <img
                  src={qr.qrUrl}
                  alt={t('payment.qrAlt')}
                  className="h-52 w-52 max-w-full object-contain sm:h-56 sm:w-56"
                />
              </div>

              <div className="min-w-0 flex-1 space-y-2.5 text-sm text-rentify-text-primary">
                <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-rentify-divider pb-2">
                  <span className="text-rentify-text-secondary">{t('payment.qrAmountLabel')}</span>
                  <span className="text-lg font-bold tabular-nums text-rentify-primary">{formatVnd(qr.amount)}</span>
                </div>

                <div className="space-y-1">
                  <p className="text-xs font-medium text-rentify-text-secondary">{t('payment.recipientLabel')}</p>
                  <p className="font-semibold text-rentify-text-primary">{qr.accountName}</p>
                  <p className="tabular-nums text-rentify-text-secondary">
                    {qr.bankCode} · {qr.accountNumber}
                  </p>
                </div>

                <div className="space-y-1.5 pt-1">
                  <p className="text-xs font-medium text-rentify-text-secondary">{t('payment.transferCode')}</p>
                  <div className="flex flex-wrap items-center gap-2">
                    <code className="rounded-lg border border-rentify-divider bg-rentify-surface px-2.5 py-1.5 font-mono text-sm font-semibold text-rentify-text-primary">
                      {qr.code}
                    </code>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => onCopyCode(qr.code)}
                      className="gap-1.5"
                    >
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{t('payment.copyCode')}</span>
                    </Button>
                  </div>
                </div>

                <p className="pt-1 text-xs text-rentify-text-secondary">{t('payment.delayedConfirmation')}</p>
              </div>
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
};
