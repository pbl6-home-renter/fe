import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { MutationHookOptions } from '@/lib/query/types';
import { paymentInvoiceApi } from '../api/payment-invoice.api';
import { INVOICE_PAYMENT_QUERY_KEYS } from '../constants/invoices.constants';
import type { ManualAdjustmentRequestDto, PaymentHistoryItemDto } from '../types/payment-invoice.dto';

export interface RecordManualAdjustmentVariables {
  invoiceId: string;
  receiptId: string;
  payload: ManualAdjustmentRequestDto;
  idempotencyKey: string;
}

export const useRecordManualAdjustmentMutation = (
  options?: MutationHookOptions<PaymentHistoryItemDto, RecordManualAdjustmentVariables>,
) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ receiptId, payload, idempotencyKey }: RecordManualAdjustmentVariables) =>
      paymentInvoiceApi.adjust(receiptId, payload, idempotencyKey),
    ...options,
    meta: { globalLoading: true, ...options?.meta },
    onSuccess: (data, variables, onMutateResult, context) => {
      void queryClient.invalidateQueries({ queryKey: INVOICE_PAYMENT_QUERY_KEYS.SUMMARY(variables.invoiceId) });
      void queryClient.invalidateQueries({ queryKey: INVOICE_PAYMENT_QUERY_KEYS.HISTORY(variables.invoiceId) });
      return options?.onSuccess?.(data, variables, onMutateResult, context);
    },
  });
};
