import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { MutationHookOptions } from '@/lib/query/types';
import { paymentInvoiceApi } from '../api/payment-invoice.api';
import { INVOICE_PAYMENT_QUERY_KEYS } from '../constants/invoices.constants';
import type { ManualReceiptRequestDto, PaymentReceiptResponseDto } from '../types/payment-invoice.dto';

export interface RecordManualReceiptVariables {
  invoiceId: string;
  payload: ManualReceiptRequestDto;
  idempotencyKey: string;
}

export const useRecordManualReceiptMutation = (
  options?: MutationHookOptions<PaymentReceiptResponseDto, RecordManualReceiptVariables>,
) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ invoiceId, payload, idempotencyKey }: RecordManualReceiptVariables) =>
      paymentInvoiceApi.manual(invoiceId, payload, idempotencyKey),
    ...options,
    meta: { globalLoading: true, ...options?.meta },
    onSuccess: (data, variables, onMutateResult, context) => {
      void queryClient.invalidateQueries({ queryKey: INVOICE_PAYMENT_QUERY_KEYS.SUMMARY(variables.invoiceId) });
      void queryClient.invalidateQueries({ queryKey: INVOICE_PAYMENT_QUERY_KEYS.HISTORY(variables.invoiceId) });
      return options?.onSuccess?.(data, variables, onMutateResult, context);
    },
  });
};
