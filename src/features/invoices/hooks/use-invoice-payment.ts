import { useEffect, useRef, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { useNotify } from '@/lib/notifications/use-notify';
import { createUuid } from '@/lib/utils/uuid';
import { paymentInvoiceApi } from '../api/payment-invoice.api';

export interface UseInvoicePaymentOptions {
  hidePaymentQr?: boolean;
  isAccountLocked?: boolean;
}

export const useInvoicePayment = (invoiceId: string, isLandlord: boolean, options: UseInvoicePaymentOptions = {}) => {
  const { hidePaymentQr = false, isAccountLocked = false } = options;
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
  const summary = useQuery({
    queryKey: ['payment', invoiceId, 'summary'],
    queryFn: () => paymentInvoiceApi.summary(invoiceId),
    retry: false,
    refetchInterval: (query) => (query.state.status === 'error' ? false : 10_000),
  });
  const history = useQuery({
    queryKey: ['payment', invoiceId, 'history'],
    queryFn: () => paymentInvoiceApi.history(invoiceId),
    retry: false,
  });
  const qr = useQuery({
    queryKey: ['payment', invoiceId, 'qr'],
    queryFn: () => paymentInvoiceApi.qr(invoiceId),
    enabled: qrOpen && !hidePaymentQr,
    retry: false,
  });
  const review = useQuery({
    queryKey: ['payment', 'review'],
    queryFn: paymentInvoiceApi.review,
    enabled: isLandlord && !isAccountLocked,
    retry: false,
  });
  useEffect(() => {
    if (qrOpen && !hidePaymentQr && summary.data?.remainingAmount !== undefined)
      void client.invalidateQueries({ queryKey: ['payment', invoiceId, 'qr'] });
  }, [client, hidePaymentQr, invoiceId, qrOpen, summary.data?.remainingAmount]);
  const refresh = () => {
    void client.invalidateQueries({ queryKey: ['payment', invoiceId] });
    void client.invalidateQueries({ queryKey: ['payment', 'review'] });
  };
  const manual = useMutation({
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
    mutationFn: (receiptId: string) => paymentInvoiceApi.allocate(receiptId, invoiceId, reviewReason),
    onSuccess: () => {
      setReviewReason('');
      refresh();
      notify.success(t('payment.allocated'));
    },
  });
  const adjust = useMutation({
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
  return {
    summary,
    history,
    qr,
    qrOpen,
    setQrOpen,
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
