import { useTranslation } from 'react-i18next';
import { RefreshCw } from 'lucide-react';
import { AlertBanner } from '@/components/feedback/alert-banner';
import { Button } from '@/components/ui/button';

export interface InvoiceCancelPendingBannerProps {
  requestId: string;
  isChecking: boolean;
  hasPollError: boolean;
  onCheckStatus: () => void;
}

export const InvoiceCancelPendingBanner = ({
  requestId,
  isChecking,
  hasPollError,
  onCheckStatus,
}: InvoiceCancelPendingBannerProps) => {
  const { t } = useTranslation('invoices');

  return (
    <AlertBanner
      variant="warning"
      title={t('cancelPending.title')}
      action={
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onCheckStatus}
          disabled={isChecking}
          isLoading={isChecking}
          className="gap-1.5 bg-rentify-surface"
        >
          <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{t('cancelPending.checkStatus')}</span>
        </Button>
      }
    >
      <div className="space-y-1 text-sm">
        <p>{hasPollError ? t('cancelPending.pollErrorDesc') : t('cancelPending.description')}</p>
        <p className="text-xs text-rentify-text-secondary">
          {t('cancelPending.requestIdLabel')}:{' '}
          <code className="rounded bg-rentify-surface px-1.5 py-0.5 font-mono text-xs text-rentify-text-primary">
            {requestId}
          </code>
        </p>
      </div>
    </AlertBanner>
  );
};
