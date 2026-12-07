import { useQuery } from '@tanstack/react-query';
import type { QueryHookOptions } from '@/lib/query/types';
import { paymentInvoiceApi } from '../api/payment-invoice.api';
import { INVOICE_PAYMENT_QUERY_KEYS } from '../constants/invoices.constants';
import type { PaymentHistoryQueryParams, PaymentHistoryResponseDto } from '../types/payment-invoice.dto';

export const useInvoicePaymentHistoryQuery = (
  invoiceId: string,
  params?: PaymentHistoryQueryParams,
  options?: QueryHookOptions<PaymentHistoryResponseDto>,
) =>
  useQuery({
    queryKey: INVOICE_PAYMENT_QUERY_KEYS.HISTORY(invoiceId, params),
    queryFn: () => paymentInvoiceApi.history(invoiceId, params),
    retry: false,
    ...options,
  });
