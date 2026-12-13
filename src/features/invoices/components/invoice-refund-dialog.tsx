import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { FormField } from '@/components/ui/form-field';
import { FormMoneyInput } from '@/components/ui/money-input';
import { Textarea } from '@/components/ui/textarea';
import { getFieldError } from '@/lib/form';
import { formatVnd } from '@/lib/utils/format';
import { useInvoiceRefundForm } from '../hooks/use-invoice-refund-form';

export interface InvoiceRefundDialogProps {
  open: boolean;
  invoiceId: string;
  maxExcessAmount: number;
  onClose: () => void;
}

const FORM_ID = 'invoice-refund-form';

export const InvoiceRefundDialog = ({ open, invoiceId, maxExcessAmount, onClose }: InvoiceRefundDialogProps) => {
  const { t } = useTranslation('invoices');
  const { form, isSubmitting, resetForm, onSubmit } = useInvoiceRefundForm({
    invoiceId,
    maxExcessAmount,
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
      title={t('payment.refundTitle')}
      description={t('payment.refundDialog.description')}
      maxWidth="sm"
      footer={
        <>
          <Button type="button" variant="outline" onClick={handleClose} disabled={isSubmitting}>
            {t('actions.cancel')}
          </Button>
          <Button type="submit" form={FORM_ID} variant="primary" isLoading={isSubmitting} disabled={isSubmitting}>
            {t('payment.recordRefund')}
          </Button>
        </>
      }
    >
      <form id={FORM_ID} onSubmit={onSubmit} className="space-y-4">
        <div className="flex items-center justify-between gap-2 rounded-xl border border-rentify-divider bg-rentify-surface-container-low p-3.5 text-sm">
          <span className="text-rentify-text-secondary">{t('payment.refundDialog.maxRefundable')}</span>
          <span className="font-semibold tabular-nums text-rentify-warning">{formatVnd(String(maxExcessAmount))}</span>
        </div>

        <FormField
          label={t('payment.amount')}
          htmlFor="invoice-refund-amount"
          required
          helperText={t('payment.refundDialog.amountHint', { max: formatVnd(String(maxExcessAmount)) })}
          error={getFieldError(errors.amount, t)}
        >
          <FormMoneyInput
            control={form.control}
            name="amount"
            id="invoice-refund-amount"
            placeholder={t('payment.refundDialog.amountPlaceholder')}
            disabled={isSubmitting}
            hideError
          />
        </FormField>

        <FormField
          label={t('payment.reason')}
          htmlFor="invoice-refund-reason"
          required
          error={getFieldError(errors.reason, t)}
        >
          <Textarea
            id="invoice-refund-reason"
            rows={3}
            placeholder={t('payment.refundDialog.reasonPlaceholder')}
            disabled={isSubmitting}
            {...register('reason')}
          />
        </FormField>
      </form>
    </Dialog>
  );
};
