import { useQuery } from '@tanstack/react-query';
import type { QueryHookOptions } from '@/lib/query/types';
import { paymentInvoiceApi } from '../api/payment-invoice.api';
import { INVOICE_PAYMENT_QUERY_KEYS } from '../constants/invoices.constants';
import type { InvoicePaymentSummaryDto } from '../types/payment-invoice.dto';

export const useInvoicePaymentSummaryQuery = (
  invoiceId: string,
  options?: QueryHookOptions<InvoicePaymentSummaryDto>,
) =>
  useQuery({
    queryKey: INVOICE_PAYMENT_QUERY_KEYS.SUMMARY(invoiceId),
    queryFn: () => paymentInvoiceApi.summary(invoiceId),
    retry: false,
    ...options,
  });
