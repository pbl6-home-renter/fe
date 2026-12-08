export const CollectionStatus = {
  UNPAID: 'unpaid',
  PARTIAL: 'partial',
  PAID: 'paid',
} as const;

export type CollectionStatus = (typeof CollectionStatus)[keyof typeof CollectionStatus];

export const PaymentHistoryKind = {
  RECEIPT: 'receipt',
  ADJUSTMENT: 'adjustment',
  REFUND: 'refund',
} as const;

export type PaymentHistoryKind = (typeof PaymentHistoryKind)[keyof typeof PaymentHistoryKind];

export const PaymentReceiptMethod = {
  SEPAY: 'sepay',
  CASH: 'cash',
  EXTERNAL_TRANSFER: 'external_transfer',
} as const;

export type PaymentReceiptMethod = (typeof PaymentReceiptMethod)[keyof typeof PaymentReceiptMethod];

export type ManualReceiptMethod = typeof PaymentReceiptMethod.CASH | typeof PaymentReceiptMethod.EXTERNAL_TRANSFER;
