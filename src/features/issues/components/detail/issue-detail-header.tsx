import { useTranslation } from 'react-i18next';
import { Building2, Calendar, CheckCircle2, Edit3, Play, XCircle } from 'lucide-react';
import { BackLink } from '@/components/ui/back-link';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ROUTES } from '@/config/routes.config';
import { formatDateTime } from '@/lib/utils/format';
import { ISSUE_STATUS_BADGE_VARIANT, ISSUE_URGENCY_BADGE_VARIANT } from '../../constants/issue.constants';
import type { IssueDetail } from '../../types/issue.dto';

interface IssueDetailHeaderProps {
  issue: IssueDetail;
  isUpdating: boolean;
  onEdit: () => void;
  onAdvance: (status: 'in_progress' | 'resolved') => void;
  onCancel: () => void;
}

export const IssueDetailHeader = ({ issue, isUpdating, onEdit, onAdvance, onCancel }: IssueDetailHeaderProps) => {
  const { t } = useTranslation('issues');
  const hasActions = issue.canUpdate || issue.canCancel;

  return (
    <div className="space-y-4">
      <BackLink to={ROUTES.ISSUES}>{t('back')}</BackLink>

      <Card className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div className="min-w-0 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="min-w-0 text-2xl font-bold tracking-tight text-rentify-text-primary wrap-anywhere sm:text-3xl">
              {issue.title}
            </h1>
            <Badge variant={ISSUE_STATUS_BADGE_VARIANT[issue.status]}>{t(`statuses.${issue.status}`)}</Badge>
            <Badge variant={ISSUE_URGENCY_BADGE_VARIANT[issue.urgency]}>{t(`urgencies.${issue.urgency}`)}</Badge>
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-rentify-text-secondary">
            <span className="inline-flex min-w-0 items-center gap-1.5">
              <Building2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="wrap-anywhere">
                {issue.buildingName} · {issue.roomName}
              </span>
            </span>
            <span className="inline-flex items-center gap-1.5 tabular-nums">
              <Calendar className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>
                {t('createdAt')}: {formatDateTime(issue.createdAt)}
              </span>
            </span>
          </div>
        </div>

        {hasActions && (
          <div className="flex flex-wrap items-center gap-2 self-start shrink-0 md:self-auto">
            {issue.canUpdate && issue.status === 'open' && (
              <Button type="button" isLoading={isUpdating} onClick={() => onAdvance('in_progress')}>
                <Play className="h-4 w-4" aria-hidden="true" />
                <span>{t('start')}</span>
              </Button>
            )}

            {issue.canUpdate && issue.status === 'in_progress' && (
              <Button type="button" isLoading={isUpdating} onClick={() => onAdvance('resolved')}>
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                <span>{t('resolve')}</span>
              </Button>
            )}

            {issue.canUpdate && (
              <Button type="button" variant="outline" onClick={onEdit}>
                <Edit3 className="h-4 w-4" aria-hidden="true" />
                <span>{t('edit')}</span>
              </Button>
            )}

            {issue.canCancel && (
              <Button
                type="button"
                variant="outline"
                onClick={onCancel}
                className="border-rentify-error/30 text-rentify-error hover:bg-rentify-error/10"
              >
                <XCircle className="h-4 w-4" aria-hidden="true" />
                <span>{t('cancelIssue')}</span>
              </Button>
            )}
          </div>
        )}
      </Card>
    </div>
  );
};
