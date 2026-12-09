import { useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { isUncertainNetworkFailure } from '@/lib/api/errors';
import { createUuid } from '@/lib/utils/uuid';
import { InvoiceCancelOperationStatus } from '../enums/invoice-cancel-status.enum';
import { invoiceCancelSchema, type InvoiceCancelFormData } from '../forms/invoice-cancel.schema';
import { isInvoiceCancelOperation } from '../utils/invoice-cancel-storage';
import { useCancelInvoiceMutation } from './use-cancel-invoice-mutation';

const DEFAULT_VALUES: InvoiceCancelFormData = {
  reason: '',
};

interface PendingAttempt {
  key: string;
  fingerprint: string;
}

export interface UseInvoiceCancelFormOptions {
  invoiceId: string;
  isOpen: boolean;
  onSuccess?: () => void;
  onPending?: (requestId: string) => void;
}

export const useInvoiceCancelForm = ({ invoiceId, isOpen, onSuccess, onPending }: UseInvoiceCancelFormOptions) => {
  const cancelMutation = useCancelInvoiceMutation();
  const prevOpenRef = useRef(false);
  const [pendingAttempt, setPendingAttempt] = useState<PendingAttempt | null>(null);
  const [hasUncertainTimeout, setHasUncertainTimeout] = useState(false);

  const form = useForm<InvoiceCancelFormData>({
    resolver: zodResolver(invoiceCancelSchema),
    defaultValues: DEFAULT_VALUES,
    mode: 'onTouched',
  });

  useEffect(() => {
    const wasJustOpened = isOpen && !prevOpenRef.current;
    prevOpenRef.current = isOpen;
    if (wasJustOpened) {
      form.reset(DEFAULT_VALUES);
      setPendingAttempt(null);
      setHasUncertainTimeout(false);
    }
  }, [isOpen, form]);

  const onSubmit = form.handleSubmit((values) => {
    const trimmedReason = values.reason.trim();
    const fingerprint = JSON.stringify({ invoiceId, reason: trimmedReason });
    const isRetry = pendingAttempt?.fingerprint === fingerprint;
    const idempotencyKey = isRetry ? pendingAttempt.key : createUuid();

    if (!isRetry) {
      setPendingAttempt({ key: idempotencyKey, fingerprint });
    }
    setHasUncertainTimeout(false);

    cancelMutation.mutate(
      {
        invoiceId,
        payload: { reason: trimmedReason },
        idempotencyKey,
      },
      {
        onSuccess: (result) => {
          setPendingAttempt(null);
          setHasUncertainTimeout(false);
          if (isInvoiceCancelOperation(result) && result.status === InvoiceCancelOperationStatus.PENDING) {
            onPending?.(result.requestId);
            return;
          }
          onSuccess?.();
        },
        onError: (error) => {
          if (isUncertainNetworkFailure(error)) {
            setHasUncertainTimeout(true);
          }
        },
      },
    );
  });

  return {
    form,
    isSubmitting: cancelMutation.isPending,
    hasUncertainTimeout,
    onSubmit,
  };
};
