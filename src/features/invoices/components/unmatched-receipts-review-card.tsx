import { useTranslation } from 'react-i18next';
import { ArrowRightLeft, Inbox, RefreshCw, SearchCheck } from 'lucide-react';
import { EmptyState } from '@/components/feedback/empty-state';
import { ErrorState } from '@/components/feedback/error-state';
import { Skeleton } from '@/components/feedback/skeleton';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { formatDateTime, formatVnd } from '@/lib/utils/format';
import { useUnmatchedReceiptsReview } from '../hooks/use-unmatched-receipts-review';
import { ReceiptAllocateDialog } from './receipt-allocate-dialog';

export interface UnmatchedReceiptsReviewCardProps {
  isReadOnly?: boolean;
}

export const UnmatchedReceiptsReviewCard = ({ isReadOnly = false }: UnmatchedReceiptsReviewCardProps) => {
  const { t } = useTranslation('invoices');
  const {
    items,
    isLoading,
    isFetching,
    isError,
    allocateTarget,
    setAllocateTarget,
    handleRefresh,
    handleCloseAllocateDialog,
  } = useUnmatchedReceiptsReview();

  return (
    <>
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <CardTitle className="flex items-center gap-2 text-base font-semibold text-rentify-text-primary">
                <SearchCheck className="h-5 w-5 text-rentify-primary" aria-hidden="true" />
                <span>{t('payment.reviewTitle')}</span>
              </CardTitle>
              {!isLoading && !isError && (
                <Badge variant={items.length > 0 ? 'warning' : 'secondary'}>{items.length}</Badge>
              )}
            </div>

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleRefresh}
              disabled={isLoading || isFetching}
              isLoading={isFetching && !isLoading}
              className="gap-1.5"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t('payment.reviewQueue.refresh')}</span>
            </Button>
          </div>
          <CardDescription>{t('payment.reviewQueue.subtitle')}</CardDescription>
        </CardHeader>

        <CardContent className="pt-2">
          {isLoading ? (
            <div className="space-y-2.5">
              <Skeleton className="h-20 w-full rounded-xl" />
              <Skeleton className="h-20 w-full rounded-xl" />
            </div>
          ) : isError ? (
            <ErrorState
              title={t('payment.reviewQueue.errorTitle')}
              message={t('payment.reviewQueue.errorDesc')}
              retryText={t('actions.retry')}
              onRetry={handleRefresh}
            />
          ) : items.length === 0 ? (
            <EmptyState
              icon={Inbox}
              title={t('payment.reviewQueue.emptyTitle')}
              description={t('payment.reviewQueue.emptyDesc')}
            />
          ) : (
            <div className="space-y-3">
              {items.map((receipt) => (
                <div
                  key={receipt.id}
                  className="flex flex-col gap-3 rounded-xl border border-rentify-divider bg-rentify-surface-container-low/50 p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="primary">{receipt.bankCode}</Badge>
                      <span className="text-base font-bold tabular-nums text-rentify-text-primary">
                        {formatVnd(receipt.amount)}
                      </span>
                    </div>
                    <p className="break-words text-sm text-rentify-text-primary">
                      {receipt.content || t('payment.reviewQueue.noContent')}
                    </p>
                    <p className="text-xs tabular-nums text-rentify-text-secondary">
                      {formatDateTime(receipt.occurredAt)}
                    </p>
                  </div>

                  {!isReadOnly && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setAllocateTarget(receipt)}
                      className="shrink-0 gap-1.5"
                    >
                      <ArrowRightLeft className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{t('payment.reviewQueue.allocateAction')}</span>
                    </Button>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <ReceiptAllocateDialog
        open={Boolean(allocateTarget)}
        receipt={allocateTarget}
        onClose={handleCloseAllocateDialog}
      />
    </>
  );
};
