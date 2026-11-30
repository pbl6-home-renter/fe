import { useTranslation } from 'react-i18next';
import { AlertBanner } from '@/components/feedback/alert-banner';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { formatVnd } from '@/lib/utils/format';

export interface InvoiceMarkPaidDialogProps {
  open: boolean;
  invoiceCode: string;
  totalAmount?: string;
  isMarkingPaid: boolean;
  onConfirm: () => void;
  onClose: () => void;
}

export const InvoiceMarkPaidDialog = ({
  open,
  invoiceCode,
  totalAmount,
  isMarkingPaid,
  onConfirm,
  onClose,
}: InvoiceMarkPaidDialogProps) => {
  const { t } = useTranslation('invoices');

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={t('markPaidDialog.title', { code: invoiceCode })}
      description={
        totalAmount
          ? t('markPaidDialog.descriptionWithAmount', { amount: formatVnd(totalAmount) })
          : t('markPaidDialog.description')
      }
      maxWidth="md"
      footer={
        <div className="flex w-full items-center justify-end gap-3">
          <Button type="button" variant="outline" onClick={onClose} disabled={isMarkingPaid}>
            {t('actions.cancel')}
          </Button>
          <Button
            type="button"
            variant="primary"
            onClick={onConfirm}
            isLoading={isMarkingPaid}
            disabled={isMarkingPaid}
          >
            {t('markPaidDialog.confirmButton')}
          </Button>
        </div>
      }
    >
      <div className="py-2">
        <AlertBanner variant="info" title={t('markPaidDialog.warningTitle')}>
          <span className="text-sm">{t('markPaidDialog.warningDescription')}</span>
        </AlertBanner>
      </div>
    </Dialog>
  );
};
