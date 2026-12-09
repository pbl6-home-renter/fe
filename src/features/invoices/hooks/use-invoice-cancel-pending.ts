import { useCallback, useEffect, useRef, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { getApiErrorMessage } from '@/lib/api/api-messages';
import { useNotify } from '@/lib/notifications/use-notify';
import { INVOICE_PAYMENT_QUERY_KEYS, INVOICES_QUERY_KEYS } from '../constants/invoices.constants';
import { InvoiceCancelOperationStatus } from '../enums/invoice-cancel-status.enum';
import { InvoiceStatus } from '../enums/invoice-status.enum';
import {
  clearPendingCancelRequestId,
  readPendingCancelRequestId,
  writePendingCancelRequestId,
} from '../utils/invoice-cancel-storage';
import { useInvoiceCancelRequestQuery } from './use-invoice-cancel-request-query';

export const useInvoiceCancelPending = (invoiceId: string, invoiceStatus?: InvoiceStatus) => {
  const { t } = useTranslation('invoices');
  const notify = useNotify();
  const queryClient = useQueryClient();
  const [pendingByInvoice, setPendingByInvoice] = useState<Record<string, string | null>>({});
  const settledRequestRef = useRef<string | null>(null);

  const isAlreadyVoid = invoiceStatus === InvoiceStatus.VOID;
  const storedRequestId = invoiceId ? readPendingCancelRequestId(invoiceId) : null;
  const candidateRequestId =
    !isAlreadyVoid && invoiceId
      ? invoiceId in pendingByInvoice
        ? pendingByInvoice[invoiceId]
        : storedRequestId
      : null;

  const statusQuery = useInvoiceCancelRequestQuery(invoiceId, candidateRequestId ?? '', {
    enabled: Boolean(invoiceId && candidateRequestId),
  });

  const { data, isFetching, isError, refetch } = statusQuery;
  const isSettled = Boolean(
    candidateRequestId &&
    data &&
    data.requestId === candidateRequestId &&
    data.status !== InvoiceCancelOperationStatus.PENDING,
  );
  const activeRequestId = isSettled ? null : candidateRequestId;

  const startPending = useCallback(
    (requestId: string) => {
      if (!invoiceId || !requestId) return;
      settledRequestRef.current = null;
      writePendingCancelRequestId(invoiceId, requestId);
      setPendingByInvoice((prev) => ({ ...prev, [invoiceId]: requestId }));
    },
    [invoiceId],
  );

  const handleCheckStatus = useCallback(() => {
    void refetch();
  }, [refetch]);

  useEffect(() => {
    if (isAlreadyVoid && invoiceId && storedRequestId) {
      clearPendingCancelRequestId(invoiceId);
    }
  }, [invoiceId, isAlreadyVoid, storedRequestId]);

  useEffect(() => {
    if (!candidateRequestId || !isSettled || !data) return;
    if (settledRequestRef.current === candidateRequestId) return;

    settledRequestRef.current = candidateRequestId;
    clearPendingCancelRequestId(invoiceId);

    void queryClient.invalidateQueries({ queryKey: INVOICES_QUERY_KEYS.ALL });
    void queryClient.invalidateQueries({ queryKey: INVOICE_PAYMENT_QUERY_KEYS.BY_INVOICE(invoiceId) });

    if (data.status === InvoiceCancelOperationStatus.SUCCEEDED) {
      notify.success(t('apiSuccess.INVOICE_CANCELLED'));
      return;
    }

    if (data.status === InvoiceCancelOperationStatus.FAILED) {
      notify.error(getApiErrorMessage(data.failureCode ?? '', 'invoices:cancelPending.failedFallback'));
    }
  }, [candidateRequestId, data, invoiceId, isSettled, notify, queryClient, t]);

  return {
    pendingRequestId: activeRequestId,
    isPending: Boolean(activeRequestId),
    isChecking: isFetching,
    hasPollError: isError,
    startPending,
    handleCheckStatus,
  };
};
