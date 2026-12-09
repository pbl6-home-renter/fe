import { useCallback, useState } from 'react';
import type { PaymentReviewItemDto } from '../types/payment-invoice.dto';
import { usePaymentReviewReceiptsQuery } from './use-payment-review-receipts-query';

const EMPTY_REVIEW_ITEMS: PaymentReviewItemDto[] = [];

export const useUnmatchedReceiptsReview = () => {
  const [allocateTarget, setAllocateTarget] = useState<PaymentReviewItemDto | null>(null);
  const { data, isLoading, isFetching, isError, refetch } = usePaymentReviewReceiptsQuery();

  const handleRefresh = useCallback(() => {
    void refetch();
  }, [refetch]);

  const handleCloseAllocateDialog = useCallback(() => {
    setAllocateTarget(null);
  }, []);

  return {
    items: data?.items ?? EMPTY_REVIEW_ITEMS,
    isLoading,
    isFetching,
    isError,
    allocateTarget,
    setAllocateTarget,
    handleRefresh,
    handleCloseAllocateDialog,
  };
};
