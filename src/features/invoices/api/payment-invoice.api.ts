import { http } from '@/lib/api/http';
import type {
  InvoicePaymentQrDto,
  InvoicePaymentSummaryDto,
  InvoiceRefundRequestDto,
  ManualAdjustmentRequestDto,
  ManualReceiptRequestDto,
  PaymentHistoryItemDto,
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

  refund: (invoiceId: string, payload: InvoiceRefundRequestDto, key: string): Promise<PaymentHistoryItemDto> =>
    http.post<PaymentHistoryItemDto>(`/payments/invoices/${invoiceId}/refunds`, payload, {
      headers: { 'Idempotency-Key': key },
    }),

  review: (): Promise<ReviewReceiptDto[]> => http.get<ReviewReceiptDto[]>('/payments/receipts/review'),

  allocate: (receiptId: string, invoiceId: string, reason: string) =>
    http.post(`/payments/receipts/${receiptId}/allocations`, { invoiceId, reason }),

  adjust: (receiptId: string, payload: ManualAdjustmentRequestDto, key: string): Promise<PaymentHistoryItemDto> =>
    http.post<PaymentHistoryItemDto>(`/payments/manual-receipts/${receiptId}/adjustments`, payload, {
      headers: { 'Idempotency-Key': key },
    }),
};
