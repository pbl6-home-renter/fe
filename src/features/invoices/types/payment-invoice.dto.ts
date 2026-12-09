import type {
  CollectionStatus,
  ManualReceiptMethod,
  PaymentHistoryKind,
  PaymentReceiptMethod,
} from '../enums/payment-collection.enum';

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

export interface PaymentReviewItemDto {
  id: string;
  amount: string;
  occurredAt: string;
  bankCode: string;
  content: string | null;
}

export interface PaymentReviewListResponseDto {
  items: PaymentReviewItemDto[];
  nextCursor: string | null;
}

export interface PaymentReviewQueryParams {
  limit?: number;
  cursor?: string;
}

export interface ReceiptAllocateRequestDto {
  invoiceId: string;
  reason: string;
}

export interface ManualReceiptRequestDto {
  amount: string;
  method: ManualReceiptMethod;
  occurredAt: string;
  note: string;
  acknowledgedOutsideSepay?: true;
}

export interface PaymentReceiptResponseDto {
  id: string;
  invoiceId: string;
  amount: string;
  method: PaymentReceiptMethod;
  occurredAt: string;
  status: 'allocated';
}

export interface InvoiceRefundRequestDto {
  amount: string;
  occurredAt: string;
  reason: string;
}

export interface ManualAdjustmentRequestDto {
  delta: string;
  reason: string;
}
