import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';

interface IssueCancelDialogProps {
  open: boolean;
  issueTitle: string;
  isCancelling: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export const IssueCancelDialog = ({ open, issueTitle, isCancelling, onClose, onConfirm }: IssueCancelDialogProps) => {
  const { t } = useTranslation('issues');

  return (
    <Dialog
      open={open}
      title={t('confirmCancel')}
      onClose={onClose}
      closeOnEsc={!isCancelling}
      closeOnOutsideClick={!isCancelling}
      footer={
        <>
          <Button type="button" variant="outline" onClick={onClose} disabled={isCancelling}>
            {t('cancel')}
          </Button>
          <Button type="button" variant="danger" onClick={onConfirm} isLoading={isCancelling}>
            {t('confirm')}
          </Button>
        </>
      }
    >
      <div className="space-y-2 text-sm text-rentify-text-secondary">
        <p>{t('detail.cancelConfirmDescription', { title: issueTitle })}</p>
        <p className="text-xs">{t('detail.cancelConfirmConsequence')}</p>
      </div>
    </Dialog>
  );
};
