import type { CollectionStatus, PaymentHistoryKind, PaymentReceiptMethod } from '../enums/payment-collection.enum';

export interface InvoicePaymentSummaryDto {
  totalAmount: string;
  collectedAmount: string;
  remainingAmount: string;
  excessAmount: string;
  refundedAmount: string;
  collectionStatus: CollectionStatus;
}

export interface InvoicePaymentQrDto {
  code: string;
  amount: string;
  bankCode: string;
  accountNumber: string;
  accountName: string;
  qrUrl: string;
}

export interface PaymentHistoryItemDto {
  id: string;
  kind: PaymentHistoryKind;
  amount: string;
  method?: PaymentReceiptMethod | string;
  receiptId?: string;
  reason?: string;
  note?: string | null;
  occurredAt: string;
}

export interface PaymentHistoryResponseDto {
  items: PaymentHistoryItemDto[];
  nextCursor: string | null;
}

export interface PaymentHistoryQueryParams {
  limit?: number;
  cursor?: string;
}

export interface ReviewReceiptDto {
  id: string;
  amount: string;
  occurredAt: string;
  note: string | null;
}

export interface ManualReceiptRequestDto {
  amount: string;
  method: 'cash' | 'external_transfer';
  occurredAt: string;
  note: string;
  externalBankCode?: string;
  externalAccountNumber?: string;
}

export interface InvoiceRefundRequestDto {
  amount: string;
  occurredAt: string;
  reason: string;
}
