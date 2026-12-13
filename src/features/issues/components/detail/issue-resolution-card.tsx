import { useTranslation } from 'react-i18next';
import { Banknote, Clock, Edit3, FileText, UserCheck, Wrench } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { formatDateTime, formatVnd } from '@/lib/utils/format';
import type { IssueDetail } from '../../types/issue.dto';

interface IssueResolutionCardProps {
  issue: IssueDetail;
  onEdit?: () => void;
}

export const IssueResolutionCard = ({ issue, onEdit }: IssueResolutionCardProps) => {
  const { t } = useTranslation('issues');
  const hasResolutionData = Boolean(issue.assignedTo || issue.repairCost !== null || issue.resolutionNote);

  return (
    <Card className="space-y-5">
      <div className="flex items-center justify-between gap-2 border-b border-rentify-divider pb-3">
        <div className="flex items-center gap-2">
          <Wrench className="h-5 w-5 text-rentify-primary" aria-hidden="true" />
          <div>
            <h2 className="font-semibold text-rentify-text-primary">{t('detail.resolutionTitle')}</h2>
            <p className="text-xs text-rentify-text-secondary">{t('detail.resolutionSubtitle')}</p>
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-rentify-divider bg-rentify-surface-container-low/70 p-4">
        <div className="flex items-center gap-1.5 text-xs text-rentify-text-secondary">
          <Banknote className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{t('repairCost')}</span>
        </div>
        <p className="mt-1 text-xl font-bold tabular-nums text-rentify-text-primary">
          {issue.repairCost !== null ? formatVnd(issue.repairCost) : t('detail.notUpdated')}
        </p>
      </div>

      <div className="space-y-4">
        <div className="space-y-1">
          <div className="flex items-center gap-1.5 text-xs text-rentify-text-secondary">
            <UserCheck className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t('assignedTo')}</span>
          </div>
          <p className="text-sm font-semibold text-rentify-text-primary">
            {issue.assignedTo || (
              <span className="font-normal italic text-rentify-text-secondary">{t('detail.notAssigned')}</span>
            )}
          </p>
        </div>

        {issue.closedAt && (
          <div className="space-y-1">
            <div className="flex items-center gap-1.5 text-xs text-rentify-text-secondary">
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t('detail.closedAt')}</span>
            </div>
            <p className="text-sm font-semibold tabular-nums text-rentify-text-primary">
              {formatDateTime(issue.closedAt)}
            </p>
          </div>
        )}

        <div className="space-y-1.5">
          <div className="flex items-center gap-1.5 text-xs text-rentify-text-secondary">
            <FileText className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t('resolutionNote')}</span>
          </div>
          {issue.resolutionNote ? (
            <div className="rounded-xl border border-rentify-divider/70 bg-rentify-surface-container-low/50 p-3">
              <p className="whitespace-pre-wrap text-sm leading-relaxed text-rentify-text-primary">
                {issue.resolutionNote}
              </p>
            </div>
          ) : (
            <p className="text-sm italic text-rentify-text-secondary">{t('detail.noResolutionNote')}</p>
          )}
        </div>
      </div>

      {!hasResolutionData && issue.canUpdate && onEdit && (
        <Button type="button" variant="outline" onClick={onEdit} className="w-full">
          <Edit3 className="h-4 w-4" aria-hidden="true" />
          <span>{t('edit')}</span>
        </Button>
      )}
    </Card>
  );
};
