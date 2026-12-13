import { useCallback, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { createUuid } from '@/lib/utils/uuid';
import { manualAdjustmentSchema, type ManualAdjustmentFormData } from '../forms/manual-adjustment.schema';
import { useRecordManualAdjustmentMutation } from './use-record-manual-adjustment-mutation';

const DEFAULT_VALUES: ManualAdjustmentFormData = {
  delta: null,
  reason: '',
};

interface PendingAttempt {
  key: string;
  fingerprint: string;
}

export interface UseManualAdjustmentFormOptions {
  invoiceId: string;
  receiptId: string | null;
  onSuccess?: () => void;
}

export const useManualAdjustmentForm = ({ invoiceId, receiptId, onSuccess }: UseManualAdjustmentFormOptions) => {
  const [pendingAttempt, setPendingAttempt] = useState<PendingAttempt | null>(null);

  const form = useForm<ManualAdjustmentFormData>({
    resolver: zodResolver(manualAdjustmentSchema),
    defaultValues: DEFAULT_VALUES,
    mode: 'onTouched',
  });

  const adjustMutation = useRecordManualAdjustmentMutation({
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
    if (!receiptId || values.delta === null) return;

    const trimmedDelta = String(values.delta);
    const trimmedReason = values.reason.trim();
    const fingerprint = JSON.stringify({ receiptId, delta: trimmedDelta, reason: trimmedReason });

    const isRetry = pendingAttempt?.fingerprint === fingerprint;
    const idempotencyKey = isRetry ? pendingAttempt.key : createUuid();
    if (!isRetry) {
      setPendingAttempt({ key: idempotencyKey, fingerprint });
    }

    adjustMutation.mutate({
      invoiceId,
      receiptId,
      payload: {
        delta: trimmedDelta,
        reason: trimmedReason,
      },
      idempotencyKey,
    });
  });

  return {
    form,
    isSubmitting: adjustMutation.isPending,
    resetForm,
    onSubmit,
  };
};
