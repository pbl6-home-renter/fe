import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { FormField } from '@/components/ui/form-field';
import { FormMoneyInput } from '@/components/ui/money-input';
import { Textarea } from '@/components/ui/textarea';
import { getFieldError } from '@/lib/form';
import { formatDateTime, formatVnd } from '@/lib/utils/format';
import { useManualAdjustmentForm } from '../hooks/use-manual-adjustment-form';
import type { PaymentHistoryItemDto } from '../types/payment-invoice.dto';

export interface InvoiceManualAdjustmentDialogProps {
  open: boolean;
  invoiceId: string;
  receipt: PaymentHistoryItemDto | null;
  onClose: () => void;
}

const FORM_ID = 'invoice-manual-adjustment-form';

export const InvoiceManualAdjustmentDialog = ({
  open,
  invoiceId,
  receipt,
  onClose,
}: InvoiceManualAdjustmentDialogProps) => {
  const { t } = useTranslation('invoices');
  const { form, isSubmitting, resetForm, onSubmit } = useManualAdjustmentForm({
    invoiceId,
    receiptId: receipt?.id ?? null,
    onSuccess: onClose,
  });

  const {
    register,
    formState: { errors },
  } = form;

  const handleClose = () => {
    if (isSubmitting) return;
    resetForm();
    onClose();
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      title={t('payment.adjustmentDialog.title')}
      description={t('payment.adjustmentDialog.description')}
      maxWidth="sm"
      footer={
        <>
          <Button type="button" variant="outline" onClick={handleClose} disabled={isSubmitting}>
            {t('actions.cancel')}
          </Button>
          <Button type="submit" form={FORM_ID} variant="primary" isLoading={isSubmitting} disabled={isSubmitting}>
            {t('payment.saveAdjustment')}
          </Button>
        </>
      }
    >
      <form id={FORM_ID} onSubmit={onSubmit} className="space-y-4">
        {receipt && (
          <div className="rounded-xl border border-rentify-divider bg-rentify-surface-container-low p-3.5 text-sm">
            <div className="flex items-center justify-between gap-2">
              <span className="text-rentify-text-secondary">{t('payment.adjustmentDialog.originalAmount')}</span>
              <span className="font-semibold tabular-nums text-rentify-text-primary">{formatVnd(receipt.amount)}</span>
            </div>
            <p className="mt-1 text-xs tabular-nums text-rentify-text-secondary">
              {formatDateTime(receipt.occurredAt)}
            </p>
          </div>
        )}

        <FormField
          label={t('payment.adjustmentDialog.deltaLabel')}
          htmlFor="manual-adjustment-delta"
          required
          helperText={t('payment.adjustmentDialog.deltaHint')}
          error={getFieldError(errors.delta, t)}
        >
          <FormMoneyInput
            control={form.control}
            name="delta"
            id="manual-adjustment-delta"
            allowNegative
            placeholder={t('payment.signedDelta')}
            disabled={isSubmitting}
            hideError
          />
        </FormField>

        <FormField
          label={t('payment.reason')}
          htmlFor="manual-adjustment-reason"
          required
          error={getFieldError(errors.reason, t)}
        >
          <Textarea
            id="manual-adjustment-reason"
            rows={3}
            placeholder={t('payment.adjustmentDialog.reasonPlaceholder')}
            disabled={isSubmitting}
            {...register('reason')}
          />
        </FormField>
      </form>
    </Dialog>
  );
};
