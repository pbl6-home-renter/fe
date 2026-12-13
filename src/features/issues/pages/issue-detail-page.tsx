import { useTranslation } from 'react-i18next';
import { AlertBanner } from '@/components/feedback/alert-banner';
import { ErrorState } from '@/components/feedback/error-state';
import { Skeleton } from '@/components/feedback/skeleton';
import { Button } from '@/components/ui/button';
import { formatDateTime } from '@/lib/utils/format';
import { IssueEditDialog } from '../components/issue-edit-dialog';
import { IssueCancelDialog } from '../components/detail/issue-cancel-dialog';
import { IssueDetailHeader } from '../components/detail/issue-detail-header';
import { IssueOverviewCard } from '../components/detail/issue-overview-card';
import { IssuePhotosCard } from '../components/detail/issue-photos-card';
import { IssueResolutionCard } from '../components/detail/issue-resolution-card';
import { useIssueDetailPage } from '../hooks/use-issue-detail-page';

export const IssueDetailPage = () => {
  const { t } = useTranslation('issues');
  const state = useIssueDetailPage();

  if (state.query.isLoading) {
    return (
      <div className="space-y-6" role="status" aria-label={t('title')}>
        <Skeleton className="h-5 w-36 rounded-lg" />
        <Skeleton className="h-28 w-full rounded-2xl" />
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            <Skeleton className="h-64 w-full rounded-2xl" />
            <Skeleton className="h-56 w-full rounded-2xl" />
          </div>
          <Skeleton className="h-72 w-full rounded-2xl lg:col-span-1" />
        </div>
      </div>
    );
  }

  if (!state.query.data) {
    return (
      <div className="py-12">
        <ErrorState title={t('loadError')} retryText={t('retry')} onRetry={() => void state.query.refetch()}>
          <Button type="button" variant="outline" onClick={state.goBack}>
            {t('back')}
          </Button>
        </ErrorState>
      </div>
    );
  }

  const issue = state.query.data;

  return (
    <div className="space-y-6">
      <IssueDetailHeader
        issue={issue}
        isUpdating={state.isUpdating}
        onEdit={() => state.setEditOpen(true)}
        onAdvance={state.advance}
        onCancel={() => state.setCancelOpen(true)}
      />

      {issue.status === 'resolved' && (
        <AlertBanner variant="success" title={t('detail.resolvedBannerTitle')}>
          {issue.closedAt
            ? t('detail.resolvedBannerMessage', { time: formatDateTime(issue.closedAt) })
            : t('detail.resolvedBannerFallback')}
        </AlertBanner>
      )}

      {issue.status === 'cancelled' && (
        <AlertBanner variant="warning" title={t('detail.cancelledBannerTitle')}>
          {issue.closedAt
            ? t('detail.cancelledBannerMessage', { time: formatDateTime(issue.closedAt) })
            : t('detail.cancelledBannerFallback')}
        </AlertBanner>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <IssueOverviewCard issue={issue} />
          <IssuePhotosCard
            photoIds={issue.issuePhotoMediaIds}
            canUpload={issue.canUploadPhotos}
            isUploading={state.upload.isUploading}
            uploadProgress={state.upload.progress}
            onUploadFile={state.uploadFile}
            onCancelUpload={state.upload.cancel}
          />
        </div>

        <div className="space-y-6 lg:col-span-1">
          <IssueResolutionCard issue={issue} onEdit={() => state.setEditOpen(true)} />
        </div>
      </div>

      {state.editOpen && <IssueEditDialog issue={issue} onClose={() => state.setEditOpen(false)} />}

      <IssueCancelDialog
        open={state.cancelOpen}
        issueTitle={issue.title}
        isCancelling={state.isCancelling}
        onClose={() => state.setCancelOpen(false)}
        onConfirm={state.confirmCancel}
      />
    </div>
  );
};
