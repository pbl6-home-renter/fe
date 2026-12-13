import { useCallback, useMemo, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslation } from 'react-i18next';
import { createUuid } from '@/lib/utils/uuid';
import { PaymentReceiptMethod, type ManualReceiptMethod } from '../enums/payment-collection.enum';
import { manualReceiptSchema, type ManualReceiptFormData } from '../forms/manual-receipt.schema';
import type { ManualReceiptRequestDto } from '../types/payment-invoice.dto';
import { useRecordManualReceiptMutation } from './use-record-manual-receipt-mutation';

const DEFAULT_VALUES: ManualReceiptFormData = {
  method: PaymentReceiptMethod.CASH,
  amount: null,
  note: '',
  acknowledgedOutsideSepay: false,
};

const isManualReceiptMethod = (value: string | number): value is ManualReceiptMethod =>
  value === PaymentReceiptMethod.CASH || value === PaymentReceiptMethod.EXTERNAL_TRANSFER;

interface PendingAttempt {
  key: string;
  fingerprint: string;
  occurredAt: string;
}

export const useManualReceiptForm = (invoiceId: string) => {
  const { t } = useTranslation('invoices');
  const [pendingAttempt, setPendingAttempt] = useState<PendingAttempt | null>(null);

  const form = useForm<ManualReceiptFormData>({
    resolver: zodResolver(manualReceiptSchema),
    defaultValues: DEFAULT_VALUES,
    mode: 'onTouched',
  });

  const method = useWatch({ control: form.control, name: 'method' });
  const acknowledgedOutsideSepay = useWatch({ control: form.control, name: 'acknowledgedOutsideSepay' });

  const methodOptions = useMemo(
    () => [
      { value: PaymentReceiptMethod.CASH, label: t('payment.cash') },
      { value: PaymentReceiptMethod.EXTERNAL_TRANSFER, label: t('payment.externalTransfer') },
    ],
    [t],
  );

  const recordMutation = useRecordManualReceiptMutation({
    onSuccess: () => {
      setPendingAttempt(null);
      form.reset(DEFAULT_VALUES);
    },
  });

  const handleSelectMethod = useCallback(
    (value: string | number) => {
      if (!isManualReceiptMethod(value)) return;
      form.setValue('method', value, { shouldValidate: true, shouldDirty: true });
      if (value === PaymentReceiptMethod.CASH) {
        form.setValue('acknowledgedOutsideSepay', false, { shouldValidate: false });
        form.clearErrors('acknowledgedOutsideSepay');
      }
    },
    [form],
  );

  const handleAcknowledgeChange = useCallback(
    (checked: boolean) => {
      form.setValue('acknowledgedOutsideSepay', checked, { shouldValidate: true, shouldDirty: true });
    },
    [form],
  );

  const onSubmit = form.handleSubmit((values) => {
    if (values.amount === null) return;
    const trimmedAmount = String(values.amount);
    const trimmedNote = values.note.trim();
    const isExternal = values.method === PaymentReceiptMethod.EXTERNAL_TRANSFER;

    const fingerprint = JSON.stringify({
      invoiceId,
      method: values.method,
      amount: trimmedAmount,
      note: trimmedNote,
      acknowledgedOutsideSepay: isExternal,
    });

    const isRetry = pendingAttempt?.fingerprint === fingerprint;
    const idempotencyKey = isRetry ? pendingAttempt.key : createUuid();
    const occurredAt = isRetry ? pendingAttempt.occurredAt : new Date().toISOString();

    if (!isRetry) {
      setPendingAttempt({ key: idempotencyKey, fingerprint, occurredAt });
    }

    const payload: ManualReceiptRequestDto = {
      amount: trimmedAmount,
      method: values.method,
      occurredAt,
      note: trimmedNote,
      ...(isExternal ? { acknowledgedOutsideSepay: true as const } : {}),
    };

    recordMutation.mutate({
      invoiceId,
      payload,
      idempotencyKey,
    });
  });

  return {
    form,
    method,
    methodOptions,
    acknowledgedOutsideSepay,
    isExternalTransfer: method === PaymentReceiptMethod.EXTERNAL_TRANSFER,
    isSubmitting: recordMutation.isPending,
    handleSelectMethod,
    handleAcknowledgeChange,
    onSubmit,
  };
};
