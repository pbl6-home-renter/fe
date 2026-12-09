import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { FormField } from '@/components/ui/form-field';
import { SelectDropdown } from '@/components/ui/select-dropdown';
import { Textarea } from '@/components/ui/textarea';
import { getFieldError } from '@/lib/form';
import { formatDateTime, formatVnd } from '@/lib/utils/format';
import { useReceiptAllocateForm } from '../hooks/use-receipt-allocate-form';
import type { PaymentReviewItemDto } from '../types/payment-invoice.dto';

export interface ReceiptAllocateDialogProps {
  open: boolean;
  receipt: PaymentReviewItemDto | null;
  onClose: () => void;
}

const FORM_ID = 'receipt-allocate-form';

export const ReceiptAllocateDialog = ({ open, receipt, onClose }: ReceiptAllocateDialogProps) => {
  const { t } = useTranslation('invoices');
  const {
    form,
    selectedInvoiceId,
    invoiceOptions,
    isLoadingInvoices,
    isSubmitting,
    resetForm,
    handleSelectInvoice,
    onSubmit,
  } = useReceiptAllocateForm({
    open,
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
      title={t('payment.reviewQueue.allocateDialogTitle')}
      description={t('payment.reviewQueue.allocateDialogDesc')}
      maxWidth="md"
      footer={
        <>
          <Button type="button" variant="outline" onClick={handleClose} disabled={isSubmitting}>
            {t('actions.cancel')}
          </Button>
          <Button
            type="submit"
            form={FORM_ID}
            variant="primary"
            isLoading={isSubmitting}
            disabled={isSubmitting || isLoadingInvoices || invoiceOptions.length === 0}
          >
            {t('payment.reviewQueue.confirmAllocate')}
          </Button>
        </>
      }
    >
      <form id={FORM_ID} onSubmit={onSubmit} className="space-y-4">
        {receipt && (
          <div className="space-y-1.5 rounded-xl border border-rentify-divider bg-rentify-surface-container-low p-3.5 text-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-semibold text-rentify-text-primary">{receipt.bankCode}</span>
              <span className="text-base font-bold tabular-nums text-rentify-primary">{formatVnd(receipt.amount)}</span>
            </div>
            <p className="text-sm text-rentify-text-secondary">
              {receipt.content || t('payment.reviewQueue.noContent')}
            </p>
            <p className="text-xs tabular-nums text-rentify-text-secondary">{formatDateTime(receipt.occurredAt)}</p>
          </div>
        )}

        <FormField
          label={t('payment.reviewQueue.targetInvoiceLabel')}
          htmlFor="receipt-allocate-invoice"
          required
          helperText={
            !isLoadingInvoices && invoiceOptions.length === 0 ? t('payment.reviewQueue.noIssuedInvoices') : undefined
          }
          error={getFieldError(errors.invoiceId, t)}
        >
          <SelectDropdown
            value={selectedInvoiceId}
            options={invoiceOptions}
            placeholder={
              isLoadingInvoices
                ? t('payment.reviewQueue.loadingInvoices')
                : t('payment.reviewQueue.targetInvoicePlaceholder')
            }
            disabled={isSubmitting || isLoadingInvoices || invoiceOptions.length === 0}
            onSelectOption={(option) => handleSelectInvoice(option.value)}
          />
        </FormField>

        <FormField
          label={t('payment.reason')}
          htmlFor="receipt-allocate-reason"
          required
          error={getFieldError(errors.reason, t)}
        >
          <Textarea
            id="receipt-allocate-reason"
            rows={3}
            placeholder={t('payment.reviewQueue.reasonPlaceholder')}
            disabled={isSubmitting}
            {...register('reason')}
          />
        </FormField>
      </form>
    </Dialog>
  );
};
