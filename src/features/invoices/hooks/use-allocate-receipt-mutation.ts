import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { MutationHookOptions } from '@/lib/query/types';
import { paymentInvoiceApi } from '../api/payment-invoice.api';
import { INVOICE_PAYMENT_QUERY_KEYS } from '../constants/invoices.constants';
import type { PaymentReceiptResponseDto, ReceiptAllocateRequestDto } from '../types/payment-invoice.dto';

export interface AllocateReceiptVariables {
  receiptId: string;
  payload: ReceiptAllocateRequestDto;
}

export const useAllocateReceiptMutation = (
  options?: MutationHookOptions<PaymentReceiptResponseDto, AllocateReceiptVariables>,
) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ receiptId, payload }: AllocateReceiptVariables) => paymentInvoiceApi.allocate(receiptId, payload),
    ...options,
    meta: { globalLoading: true, ...options?.meta },
    onSuccess: (data, variables, onMutateResult, context) => {
      void queryClient.invalidateQueries({ queryKey: INVOICE_PAYMENT_QUERY_KEYS.REVIEW() });
      void queryClient.invalidateQueries({ queryKey: INVOICE_PAYMENT_QUERY_KEYS.SUMMARY(variables.payload.invoiceId) });
      void queryClient.invalidateQueries({ queryKey: INVOICE_PAYMENT_QUERY_KEYS.HISTORY(variables.payload.invoiceId) });
      return options?.onSuccess?.(data, variables, onMutateResult, context);
    },
  });
};
