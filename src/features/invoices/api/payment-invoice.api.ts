import { http } from '@/lib/api/http';
import type {
  InvoicePaymentQrDto,
  InvoicePaymentSummaryDto,
  InvoiceRefundRequestDto,
  ManualReceiptRequestDto,
  PaymentHistoryQueryParams,
  PaymentHistoryResponseDto,
  PaymentReceiptResponseDto,
  ReviewReceiptDto,
} from '../types/payment-invoice.dto';

export const paymentInvoiceApi = {
  summary: (invoiceId: string): Promise<InvoicePaymentSummaryDto> =>
    http.get<InvoicePaymentSummaryDto>(`/payments/invoices/${invoiceId}/summary`),

  qr: (invoiceId: string): Promise<InvoicePaymentQrDto> =>
    http.get<InvoicePaymentQrDto>(`/payments/invoices/${invoiceId}/qr`),

  history: (invoiceId: string, params?: PaymentHistoryQueryParams): Promise<PaymentHistoryResponseDto> =>
    http.get<PaymentHistoryResponseDto>(`/payments/invoices/${invoiceId}/history`, { params }),

  manual: (invoiceId: string, payload: ManualReceiptRequestDto, key: string): Promise<PaymentReceiptResponseDto> =>
    http.post<PaymentReceiptResponseDto>(`/payments/invoices/${invoiceId}/manual-receipts`, payload, {
      headers: { 'Idempotency-Key': key },
    }),

  refund: (invoiceId: string, payload: InvoiceRefundRequestDto, key: string) =>
    http.post(`/payments/invoices/${invoiceId}/refunds`, payload, { headers: { 'Idempotency-Key': key } }),

  review: (): Promise<ReviewReceiptDto[]> => http.get<ReviewReceiptDto[]>('/payments/receipts/review'),

  allocate: (receiptId: string, invoiceId: string, reason: string) =>
    http.post(`/payments/receipts/${receiptId}/allocations`, { invoiceId, reason }),

  adjust: (receiptId: string, delta: string, reason: string, key: string) =>
    http.post(
      `/payments/manual-receipts/${receiptId}/adjustments`,
      { delta, reason },
      { headers: { 'Idempotency-Key': key } },
    ),
};
