export const InvoiceCancelOperationStatus = {
  PENDING: 'pending',
  SUCCEEDED: 'succeeded',
  FAILED: 'failed',
} as const;

export type InvoiceCancelOperationStatus =
  (typeof InvoiceCancelOperationStatus)[keyof typeof InvoiceCancelOperationStatus];
