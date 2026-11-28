import { http } from '@/lib/api/http';

export interface PaymentSummaryDto {
  totalAmount: string;
  collectedAmount: string;
  remainingAmount: string;
  excessAmount: string;
  refundedAmount: string;
  collectionStatus: 'unpaid' | 'partial' | 'paid';
}

export interface PaymentQrDto extends PaymentSummaryDto {
  code: string;
  bankCode: string;
  accountNumber: string;
  accountName: string;
  qrUrl: string;
}

export interface ReviewReceiptDto {
  id: string;
  amount: string;
  occurredAt: string;
  note: string | null;
}

export interface PaymentHistoryDto {
  receipts: Array<{
    id: string;
    method: string;
    originalAmount: string;
    effectiveAmount: string;
    occurredAt: string;
    note: string | null;
    adjustments: Array<{ id: string; delta: string; reason: string; createdAt: string }>;
  }>;
  refunds: Array<{ id: string; amount: string; reason: string; occurredAt: string }>;
}

export const paymentInvoiceApi = {
  summary: (invoiceId: string): Promise<PaymentSummaryDto> => http.get(`/payments/invoices/${invoiceId}/summary`),
  qr: (invoiceId: string): Promise<PaymentQrDto> => http.get(`/payments/invoices/${invoiceId}/qr`),
  history: (invoiceId: string): Promise<PaymentHistoryDto> => http.get(`/payments/invoices/${invoiceId}/history`),
  manual: (
    invoiceId: string,
    payload: {
      amount: string;
      method: 'cash' | 'external_transfer';
      occurredAt: string;
      note: string;
      externalBankCode?: string;
      externalAccountNumber?: string;
    },
    key: string,
  ) => http.post(`/payments/invoices/${invoiceId}/manual-receipts`, payload, { headers: { 'Idempotency-Key': key } }),
  refund: (invoiceId: string, payload: { amount: string; occurredAt: string; reason: string }, key: string) =>
    http.post(`/payments/invoices/${invoiceId}/refunds`, payload, { headers: { 'Idempotency-Key': key } }),
  review: (): Promise<ReviewReceiptDto[]> => http.get('/payments/receipts/review'),
  allocate: (receiptId: string, invoiceId: string, reason: string) =>
    http.post(`/payments/receipts/${receiptId}/allocations`, { invoiceId, reason }),
  adjust: (receiptId: string, delta: string, reason: string, key: string) =>
    http.post(
      `/payments/manual-receipts/${receiptId}/adjustments`,
      { delta, reason },
      { headers: { 'Idempotency-Key': key } },
    ),
};
