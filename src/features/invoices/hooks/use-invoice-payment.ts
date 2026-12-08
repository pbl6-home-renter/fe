import { useCallback, useEffect, useRef, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { getApiErrorMessage } from '@/lib/api/api-messages';
import { getApiErrorCode } from '@/lib/api/errors';
import { useNotify } from '@/lib/notifications/use-notify';
import { createUuid } from '@/lib/utils/uuid';
import { paymentInvoiceApi } from '../api/payment-invoice.api';
import { INVOICE_PAYMENT_QUERY_KEYS } from '../constants/invoices.constants';
import { InvoiceStatus } from '../enums/invoice-status.enum';
import { CollectionStatus } from '../enums/payment-collection.enum';
import { useInvoicePaymentHistoryQuery } from './use-invoice-payment-history-query';
import { useInvoicePaymentQrQuery } from './use-invoice-payment-qr-query';
import { useInvoicePaymentSummaryQuery } from './use-invoice-payment-summary-query';

export interface UseInvoicePaymentOptions {
  invoiceStatus: InvoiceStatus;
  hidePaymentQr?: boolean;
  isAccountLocked?: boolean;
}

export const useInvoicePayment = (invoiceId: string, isLandlord: boolean, options: UseInvoicePaymentOptions) => {
  const { invoiceStatus, hidePaymentQr = false, isAccountLocked = false } = options;
  const { t } = useTranslation('invoices');
  const notify = useNotify();
  const client = useQueryClient();

  const [qrOpen, setQrOpen] = useState(false);
  const [amount, setAmount] = useState('');
  const [method, setMethod] = useState<'cash' | 'external_transfer'>('cash');
  const [note, setNote] = useState('');
  const [externalBankCode, setExternalBankCode] = useState('');
  const [externalAccountNumber, setExternalAccountNumber] = useState('');
  const [refundAmount, setRefundAmount] = useState('');
  const [refundReason, setRefundReason] = useState('');
  const [reviewReason, setReviewReason] = useState('');
  const [adjustingReceiptId, setAdjustingReceiptId] = useState<string | null>(null);
  const [adjustmentDelta, setAdjustmentDelta] = useState('');
  const [adjustmentReason, setAdjustmentReason] = useState('');

  const manualKey = useRef(createUuid());
  const refundKey = useRef(createUuid());
  const adjustmentKey = useRef(createUuid());
  const prevCollectedRef = useRef<string | undefined>(undefined);
  const prevRemainingRef = useRef<string | undefined>(undefined);

  const isIssued = invoiceStatus === InvoiceStatus.ISSUED;
  const isPending = invoiceStatus === InvoiceStatus.PENDING;
  const isVoid = invoiceStatus === InvoiceStatus.VOID;

  const summary = useInvoicePaymentSummaryQuery(invoiceId, {
    refetchInterval: (query) => {
      if (!isIssued || !qrOpen || hidePaymentQr || query.state.status === 'error') return false;
      const data = query.state.data;
      if (data?.collectionStatus === CollectionStatus.PAID || data?.remainingAmount === '0') return false;
      return 10_000;
    },
  });

  const history = useInvoicePaymentHistoryQuery(invoiceId, undefined, {
    enabled: !isPending,
  });

  const isFullyPaid = summary.data?.collectionStatus === CollectionStatus.PAID || summary.data?.remainingAmount === '0';
  const canShowQr = isIssued && !hidePaymentQr && !isFullyPaid;
  const canManagePayments = isLandlord && !isAccountLocked && isIssued;

  const qr = useInvoicePaymentQrQuery(invoiceId, {
    enabled: qrOpen && canShowQr,
  });

  const review = useQuery({
    queryKey: INVOICE_PAYMENT_QUERY_KEYS.REVIEW(),
    queryFn: paymentInvoiceApi.review,
    enabled: canManagePayments,
    retry: false,
  });

  const collectedAmount = summary.data?.collectedAmount;
  const remainingAmount = summary.data?.remainingAmount;

  useEffect(() => {
    if (collectedAmount === undefined) return;
    if (prevCollectedRef.current !== undefined && prevCollectedRef.current !== collectedAmount) {
      void client.invalidateQueries({ queryKey: INVOICE_PAYMENT_QUERY_KEYS.HISTORY(invoiceId) });
    }
    prevCollectedRef.current = collectedAmount;
  }, [client, collectedAmount, invoiceId]);

  useEffect(() => {
    if (remainingAmount === undefined) return;
    if (prevRemainingRef.current !== undefined && prevRemainingRef.current !== remainingAmount && qrOpen && canShowQr) {
      void client.invalidateQueries({ queryKey: INVOICE_PAYMENT_QUERY_KEYS.QR(invoiceId) });
    }
    prevRemainingRef.current = remainingAmount;
  }, [canShowQr, client, invoiceId, qrOpen, remainingAmount]);

  const refresh = useCallback(() => {
    void client.invalidateQueries({ queryKey: INVOICE_PAYMENT_QUERY_KEYS.SUMMARY(invoiceId) });
    void client.invalidateQueries({ queryKey: INVOICE_PAYMENT_QUERY_KEYS.HISTORY(invoiceId) });
    void client.invalidateQueries({ queryKey: INVOICE_PAYMENT_QUERY_KEYS.REVIEW() });
  }, [client, invoiceId]);

  const handleToggleQr = useCallback(() => {
    setQrOpen((prev) => !prev);
  }, []);

  const handleCopyTransferCode = useCallback(
    async (code: string) => {
      try {
        await navigator.clipboard.writeText(code);
        notify.success(t('payment.codeCopied'));
      } catch {
        notify.error(t('payment.copyFailed'));
      }
    },
    [notify, t],
  );

  const manual = useMutation({
    meta: { globalLoading: true },
    mutationFn: () =>
      paymentInvoiceApi.manual(
        invoiceId,
        {
          amount,
          method,
          occurredAt: new Date().toISOString(),
          note,
          ...(method === 'external_transfer' ? { externalBankCode, externalAccountNumber } : {}),
        },
        manualKey.current,
      ),
    onSuccess: () => {
      manualKey.current = createUuid();
      setAmount('');
      setNote('');
      setExternalBankCode('');
      setExternalAccountNumber('');
      refresh();
      notify.success(t('payment.recorded'));
    },
  });

  const refund = useMutation({
    meta: { globalLoading: true },
    mutationFn: () =>
      paymentInvoiceApi.refund(
        invoiceId,
        { amount: refundAmount, reason: refundReason, occurredAt: new Date().toISOString() },
        refundKey.current,
      ),
    onSuccess: () => {
      refundKey.current = createUuid();
      setRefundAmount('');
      setRefundReason('');
      refresh();
      notify.success(t('payment.refundRecorded'));
    },
  });

  const allocate = useMutation({
    meta: { globalLoading: true },
    mutationFn: (receiptId: string) => paymentInvoiceApi.allocate(receiptId, invoiceId, reviewReason),
    onSuccess: () => {
      setReviewReason('');
      refresh();
      notify.success(t('payment.allocated'));
    },
  });

  const adjust = useMutation({
    meta: { globalLoading: true },
    mutationFn: () =>
      paymentInvoiceApi.adjust(adjustingReceiptId!, adjustmentDelta, adjustmentReason, adjustmentKey.current),
    onSuccess: () => {
      adjustmentKey.current = createUuid();
      setAdjustingReceiptId(null);
      setAdjustmentDelta('');
      setAdjustmentReason('');
      refresh();
      notify.success(t('payment.adjusted'));
    },
  });

  const qrErrorCode = qr.isError ? getApiErrorCode(qr.error) : null;
  const qrErrorMessage = qr.isError
    ? qrErrorCode
      ? getApiErrorMessage(qrErrorCode, 'invoices:payment.noQr')
      : t('payment.noQr')
    : null;

  return {
    invoiceStatus,
    isPending,
    isVoid,
    isFullyPaid,
    canShowQr,
    canManagePayments,
    summary,
    history,
    qr,
    qrOpen: qrOpen && canShowQr,
    qrErrorMessage,
    handleToggleQr,
    handleCopyTransferCode,
    review,
    amount,
    setAmount,
    method,
    setMethod,
    note,
    setNote,
    externalBankCode,
    setExternalBankCode,
    externalAccountNumber,
    setExternalAccountNumber,
    manual,
    refundAmount,
    setRefundAmount,
    refundReason,
    setRefundReason,
    refund,
    reviewReason,
    setReviewReason,
    allocate,
    adjustingReceiptId,
    setAdjustingReceiptId,
    adjustmentDelta,
    setAdjustmentDelta,
    adjustmentReason,
    setAdjustmentReason,
    adjust,
  };
};
