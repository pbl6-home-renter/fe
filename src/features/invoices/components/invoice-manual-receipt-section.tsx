import { useTranslation } from 'react-i18next';
import { Banknote } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { FormField } from '@/components/ui/form-field';
import { FormMoneyInput } from '@/components/ui/money-input';
import { SelectDropdown } from '@/components/ui/select-dropdown';
import { Textarea } from '@/components/ui/textarea';
import { getFieldError } from '@/lib/form';
import { useManualReceiptForm } from '../hooks/use-manual-receipt-form';

export interface InvoiceManualReceiptSectionProps {
  invoiceId: string;
}

export const InvoiceManualReceiptSection = ({ invoiceId }: InvoiceManualReceiptSectionProps) => {
  const { t } = useTranslation('invoices');
  const {
    form,
    method,
    methodOptions,
    acknowledgedOutsideSepay,
    isExternalTransfer,
    isSubmitting,
    handleSelectMethod,
    handleAcknowledgeChange,
    onSubmit,
  } = useManualReceiptForm(invoiceId);

  const {
    register,
    formState: { errors },
  } = form;

  const acknowledgeError = getFieldError(errors.acknowledgedOutsideSepay, t);

  return (
    <div className="space-y-4 border-t border-rentify-divider pt-4">
      <div className="flex items-center gap-2">
        <Banknote className="h-4 w-4 text-rentify-primary" aria-hidden="true" />
        <h3 className="text-sm font-semibold text-rentify-text-primary">{t('payment.manualTitle')}</h3>
      </div>

      <form onSubmit={onSubmit} className="space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormField label={t('payment.method')} htmlFor="manual-receipt-method" required>
            <SelectDropdown
              value={method}
              options={methodOptions}
              disabled={isSubmitting}
              onSelectOption={(option) => handleSelectMethod(option.value)}
            />
          </FormField>

          <FormField
            label={t('payment.amount')}
            htmlFor="manual-receipt-amount"
            required
            error={getFieldError(errors.amount, t)}
          >
            <FormMoneyInput
              control={form.control}
              name="amount"
              id="manual-receipt-amount"
              placeholder={t('payment.amountPlaceholder')}
              disabled={isSubmitting}
              hideError
            />
          </FormField>
        </div>

        <FormField
          label={t('payment.note')}
          htmlFor="manual-receipt-note"
          required
          error={getFieldError(errors.note, t)}
        >
          <Textarea
            id="manual-receipt-note"
            rows={2}
            placeholder={t('payment.notePlaceholder')}
            disabled={isSubmitting}
            {...register('note')}
          />
        </FormField>

        {isExternalTransfer && (
          <div className="space-y-1.5 rounded-xl border border-rentify-divider bg-rentify-surface-container-low/60 p-3.5">
            <Checkbox
              id="manual-receipt-acknowledge-outside-sepay"
              checked={acknowledgedOutsideSepay}
              disabled={isSubmitting}
              onChange={(event) => handleAcknowledgeChange(event.target.checked)}
              label={
                <span className="text-sm font-medium text-rentify-text-primary">
                  {t('payment.acknowledgeOutsideSepay')}
                </span>
              }
              helperText={t('payment.acknowledgeOutsideSepayHint')}
            />
            {acknowledgeError && (
              <p role="alert" className="text-xs font-medium text-rentify-error">
                {acknowledgeError}
              </p>
            )}
          </div>
        )}

        <div className="flex justify-end">
          <Button type="submit" variant="primary" disabled={isSubmitting} isLoading={isSubmitting}>
            {t('payment.record')}
          </Button>
        </div>
      </form>
    </div>
  );
};
