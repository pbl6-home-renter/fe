import { useCallback, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { createUuid } from '@/lib/utils/uuid';
import { createInvoiceRefundSchema, type InvoiceRefundFormData } from '../forms/invoice-refund.schema';
import { useRecordInvoiceRefundMutation } from './use-record-invoice-refund-mutation';

const DEFAULT_VALUES: InvoiceRefundFormData = {
  amount: null,
  reason: '',
};

interface PendingAttempt {
  key: string;
  fingerprint: string;
  occurredAt: string;
}

export interface UseInvoiceRefundFormOptions {
  invoiceId: string;
  maxExcessAmount: number;
  onSuccess?: () => void;
}

export const useInvoiceRefundForm = ({ invoiceId, maxExcessAmount, onSuccess }: UseInvoiceRefundFormOptions) => {
  const [pendingAttempt, setPendingAttempt] = useState<PendingAttempt | null>(null);
  const schema = useMemo(() => createInvoiceRefundSchema(maxExcessAmount), [maxExcessAmount]);

  const form = useForm<InvoiceRefundFormData>({
    resolver: zodResolver(schema),
    defaultValues: DEFAULT_VALUES,
    mode: 'onTouched',
  });

  const refundMutation = useRecordInvoiceRefundMutation({
    onSuccess: () => {
      setPendingAttempt(null);
      form.reset(DEFAULT_VALUES);
      onSuccess?.();
    },
  });

  const resetForm = useCallback(() => {
    setPendingAttempt(null);
    form.reset(DEFAULT_VALUES);
  }, [form]);

  const onSubmit = form.handleSubmit((values) => {
    if (values.amount === null) return;
    const trimmedAmount = String(values.amount);
    const trimmedReason = values.reason.trim();
    const fingerprint = JSON.stringify({ invoiceId, amount: trimmedAmount, reason: trimmedReason });

    const isRetry = pendingAttempt?.fingerprint === fingerprint;
    const idempotencyKey = isRetry ? pendingAttempt.key : createUuid();
    const occurredAt = isRetry ? pendingAttempt.occurredAt : new Date().toISOString();

    if (!isRetry) {
      setPendingAttempt({ key: idempotencyKey, fingerprint, occurredAt });
    }

    refundMutation.mutate({
      invoiceId,
      payload: {
        amount: trimmedAmount,
        occurredAt,
        reason: trimmedReason,
      },
      idempotencyKey,
    });
  });

  return {
    form,
    isSubmitting: refundMutation.isPending,
    resetForm,
    onSubmit,
  };
};
