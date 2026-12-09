import type { InvoiceCancelOperationDto, InvoiceCancelResultDto } from '../types/invoices.dto';

const STORAGE_PREFIX = 'rentify:invoice-cancel-pending:';

export const isInvoiceCancelOperation = (result: InvoiceCancelResultDto): result is InvoiceCancelOperationDto =>
  'requestId' in result;

export const readPendingCancelRequestId = (invoiceId: string): string | null => {
  if (!invoiceId) return null;
  try {
    return window.sessionStorage.getItem(`${STORAGE_PREFIX}${invoiceId}`);
  } catch {
    return null;
  }
};

export const writePendingCancelRequestId = (invoiceId: string, requestId: string): void => {
  if (!invoiceId || !requestId) return;
  try {
    window.sessionStorage.setItem(`${STORAGE_PREFIX}${invoiceId}`, requestId);
  } catch {
    // Ignore storage errors when sessionStorage is restricted.
  }
};

export const clearPendingCancelRequestId = (invoiceId: string): void => {
  if (!invoiceId) return;
  try {
    window.sessionStorage.removeItem(`${STORAGE_PREFIX}${invoiceId}`);
  } catch {
    // Ignore storage errors when sessionStorage is restricted.
  }
};
