import { useCallback, useMemo } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { formatMonth, formatVnd } from '@/lib/utils/format';
import { InvoiceStatus } from '../enums/invoice-status.enum';
import { receiptAllocateSchema, type ReceiptAllocateFormData } from '../forms/receipt-allocate.schema';
import { useAllocateReceiptMutation } from './use-allocate-receipt-mutation';
import { useInvoicesQuery } from './use-invoices-query';

const DEFAULT_VALUES: ReceiptAllocateFormData = {
  invoiceId: '',
  reason: '',
};

const ISSUED_INVOICES_PARAMS = {
  filter: { status: InvoiceStatus.ISSUED },
  pageSize: 50,
} as const;

export interface UseReceiptAllocateFormOptions {
  open: boolean;
  receiptId: string | null;
  onSuccess?: () => void;
}

export const useReceiptAllocateForm = ({ open, receiptId, onSuccess }: UseReceiptAllocateFormOptions) => {
  const form = useForm<ReceiptAllocateFormData>({
    resolver: zodResolver(receiptAllocateSchema),
    defaultValues: DEFAULT_VALUES,
    mode: 'onTouched',
  });

  const selectedInvoiceId = useWatch({ control: form.control, name: 'invoiceId' });

  const issuedInvoicesQuery = useInvoicesQuery(ISSUED_INVOICES_PARAMS, {
    enabled: open,
  });

  const invoiceOptions = useMemo(
    () =>
      (issuedInvoicesQuery.data?.items ?? []).map((invoice) => ({
        value: invoice.id,
        label: `${invoice.code} · ${invoice.roomName} · ${formatMonth(invoice.period)} (${formatVnd(invoice.totalAmount)})`,
      })),
    [issuedInvoicesQuery.data?.items],
  );

  const allocateMutation = useAllocateReceiptMutation({
    onSuccess: () => {
      form.reset(DEFAULT_VALUES);
      onSuccess?.();
    },
  });

  const resetForm = useCallback(() => {
    form.reset(DEFAULT_VALUES);
  }, [form]);

  const handleSelectInvoice = useCallback(
    (value: string | number) => {
      form.setValue('invoiceId', String(value), { shouldValidate: true, shouldDirty: true });
    },
    [form],
  );

  const onSubmit = form.handleSubmit((values) => {
    if (!receiptId) return;

    allocateMutation.mutate({
      receiptId,
      payload: {
        invoiceId: values.invoiceId.trim(),
        reason: values.reason.trim(),
      },
    });
  });

  return {
    form,
    selectedInvoiceId,
    invoiceOptions,
    isLoadingInvoices: issuedInvoicesQuery.isLoading,
    isSubmitting: allocateMutation.isPending,
    resetForm,
    handleSelectInvoice,
    onSubmit,
  };
};
