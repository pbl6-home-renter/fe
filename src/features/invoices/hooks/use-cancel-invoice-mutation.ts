import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { MutationHookOptions } from '@/lib/query/types';
import { invoicesApi } from '../api/invoices.api';
import { INVOICE_PAYMENT_QUERY_KEYS, INVOICES_QUERY_KEYS } from '../constants/invoices.constants';
import { InvoiceCancelOperationStatus } from '../enums/invoice-cancel-status.enum';
import type { InvoiceCancelRequestDto, InvoiceCancelResultDto } from '../types/invoices.dto';
import { isInvoiceCancelOperation } from '../utils/invoice-cancel-storage';

export interface CancelInvoiceVariables {
  invoiceId: string;
  payload: InvoiceCancelRequestDto;
  idempotencyKey: string;
}

export const useCancelInvoiceMutation = (
  options?: MutationHookOptions<InvoiceCancelResultDto, CancelInvoiceVariables>,
) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ invoiceId, payload, idempotencyKey }: CancelInvoiceVariables) =>
      invoicesApi.cancelInvoice(invoiceId, payload, idempotencyKey),
    networkMode: 'always',
    ...options,
    meta: { globalLoading: true, ...options?.meta },
    onSuccess: (data, variables, onMutateResult, context) => {
      const isPending = isInvoiceCancelOperation(data) && data.status === InvoiceCancelOperationStatus.PENDING;
      if (!isPending) {
        void queryClient.invalidateQueries({ queryKey: INVOICES_QUERY_KEYS.ALL });
      }
      void queryClient.invalidateQueries({ queryKey: INVOICE_PAYMENT_QUERY_KEYS.BY_INVOICE(variables.invoiceId) });
      return options?.onSuccess?.(data, variables, onMutateResult, context);
    },
  });
};
