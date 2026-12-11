import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Check, FileText, Receipt } from 'lucide-react';
import { AlertBanner } from '@/components/feedback/alert-banner';
import { Button } from '@/components/ui/button';
import { ROUTES } from '@/config/routes.config';
import { ContractStatus } from '@/features/contracts/enums/contract-status.enum';
import { InvoiceStatus } from '@/features/invoices/enums/invoice-status.enum';
import { useLandlordPostUnlockNotice } from '../../hooks/use-landlord-post-unlock-notice';

export const LandlordPostUnlockBanner = () => {
  const { t } = useTranslation('dashboard');
  const navigate = useNavigate();
  const { isVisible, isDismissing, handleDismiss } = useLandlordPostUnlockNotice();

  if (!isVisible) return null;

  return (
    <div className="w-full max-w-[1440px] mx-auto mb-6">
      <AlertBanner variant="info" title={t('postUnlock.title')}>
        <div className="mt-1 space-y-3">
          <p className="text-sm text-rentify-text-rentify-primary">{t('postUnlock.description')}</p>
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => navigate(`${ROUTES.LANDLORD.INVOICES}?status=${InvoiceStatus.ISSUED}`)}
              className="gap-1.5 bg-rentify-surface"
            >
              <Receipt className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t('postUnlock.unpaidInvoices')}</span>
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => navigate(`${ROUTES.LANDLORD.CONTRACTS}?status=${ContractStatus.ACTIVE}`)}
              className="gap-1.5 bg-rentify-surface"
            >
              <FileText className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t('postUnlock.activeContracts')}</span>
            </Button>
            <Button
              type="button"
              variant="primary"
              size="sm"
              onClick={handleDismiss}
              isLoading={isDismissing}
              disabled={isDismissing}
              className="gap-1.5"
            >
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t('postUnlock.dismiss')}</span>
            </Button>
          </div>
        </div>
      </AlertBanner>
    </div>
  );
};
