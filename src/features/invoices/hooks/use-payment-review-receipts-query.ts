import { useQuery } from '@tanstack/react-query';
import type { QueryHookOptions } from '@/lib/query/types';
import { paymentInvoiceApi } from '../api/payment-invoice.api';
import { INVOICE_PAYMENT_QUERY_KEYS } from '../constants/invoices.constants';
import type { PaymentReviewListResponseDto, PaymentReviewQueryParams } from '../types/payment-invoice.dto';

export const usePaymentReviewReceiptsQuery = (
  params?: PaymentReviewQueryParams,
  options?: QueryHookOptions<PaymentReviewListResponseDto>,
) =>
  useQuery({
    queryKey: INVOICE_PAYMENT_QUERY_KEYS.REVIEW(params),
    queryFn: () => paymentInvoiceApi.review(params),
    retry: false,
    ...options,
  });
