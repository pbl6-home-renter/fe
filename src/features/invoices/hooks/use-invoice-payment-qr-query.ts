import { useQuery } from '@tanstack/react-query';
import type { QueryHookOptions } from '@/lib/query/types';
import { paymentInvoiceApi } from '../api/payment-invoice.api';
import { INVOICE_PAYMENT_QUERY_KEYS } from '../constants/invoices.constants';
import type { InvoicePaymentQrDto } from '../types/payment-invoice.dto';

export const useInvoicePaymentQrQuery = (invoiceId: string, options?: QueryHookOptions<InvoicePaymentQrDto>) =>
  useQuery({
    queryKey: INVOICE_PAYMENT_QUERY_KEYS.QR(invoiceId),
    queryFn: () => paymentInvoiceApi.qr(invoiceId),
    retry: false,
    staleTime: 0,
    ...options,
  });
