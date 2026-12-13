import { useTranslation } from 'react-i18next';
import { AlertTriangle, Building2, Calendar, ClipboardList, FileText, Tag } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { formatDateTime } from '@/lib/utils/format';
import { ISSUE_URGENCY_BADGE_VARIANT } from '../../constants/issue.constants';
import type { IssueDetail } from '../../types/issue.dto';

interface IssueOverviewCardProps {
  issue: IssueDetail;
}

export const IssueOverviewCard = ({ issue }: IssueOverviewCardProps) => {
  const { t } = useTranslation('issues');

  return (
    <Card className="space-y-5">
      <div className="flex items-center gap-2 border-b border-rentify-divider pb-3">
        <ClipboardList className="h-5 w-5 text-rentify-primary" aria-hidden="true" />
        <div>
          <h2 className="font-semibold text-rentify-text-primary">{t('detail.overviewTitle')}</h2>
          <p className="text-xs text-rentify-text-secondary">{t('detail.overviewSubtitle')}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-1">
          <div className="flex items-center gap-1.5 text-xs text-rentify-text-secondary">
            <Building2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t('room')}</span>
          </div>
          <p className="text-sm font-semibold text-rentify-text-primary">
            {issue.buildingName} · {issue.roomName}
          </p>
        </div>

        <div className="space-y-1">
          <div className="flex items-center gap-1.5 text-xs text-rentify-text-secondary">
            <Tag className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t('category')}</span>
          </div>
          <p className="text-sm font-semibold text-rentify-text-primary">{t(`categories.${issue.category}`)}</p>
        </div>

        <div className="space-y-1">
          <div className="flex items-center gap-1.5 text-xs text-rentify-text-secondary">
            <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t('urgency')}</span>
          </div>
          <div>
            <Badge variant={ISSUE_URGENCY_BADGE_VARIANT[issue.urgency]}>{t(`urgencies.${issue.urgency}`)}</Badge>
          </div>
        </div>

        <div className="space-y-1">
          <div className="flex items-center gap-1.5 text-xs text-rentify-text-secondary">
            <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t('createdAt')}</span>
          </div>
          <p className="text-sm font-semibold tabular-nums text-rentify-text-primary">
            {formatDateTime(issue.createdAt)}
          </p>
        </div>
      </div>

      <div className="space-y-2 border-t border-rentify-divider pt-4">
        <div className="flex items-center gap-1.5 text-xs font-medium text-rentify-text-secondary">
          <FileText className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{t('description')}</span>
        </div>

        {issue.description ? (
          <div className="rounded-xl border border-rentify-divider/70 bg-rentify-surface-container-low/60 p-4">
            <p className="whitespace-pre-wrap text-sm leading-relaxed text-rentify-text-primary">{issue.description}</p>
          </div>
        ) : (
          <p className="text-sm italic text-rentify-text-secondary">{t('detail.noDescription')}</p>
        )}
      </div>
    </Card>
  );
};
