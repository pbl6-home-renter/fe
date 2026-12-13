import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import type { ColumnDef } from '@tanstack/react-table';
import { Badge } from '@/components/ui/badge';
import { formatDate } from '@/lib/utils/format';
import { ISSUE_STATUS_BADGE_VARIANT, ISSUE_URGENCY_BADGE_VARIANT } from '../constants/issue.constants';
import type { IssueListItem } from '../types/issue.dto';

export const useIssueListColumns = (): ColumnDef<IssueListItem, unknown>[] => {
  const { t } = useTranslation('issues');

  return useMemo<ColumnDef<IssueListItem, unknown>[]>(
    () => [
      {
        accessorKey: 'title',
        header: t('titleField'),
        size: 260,
        minSize: 180,
        enableSorting: false,
        enableHiding: false,
        meta: { label: t('titleField'), pinnable: true },
        cell: ({ row }) => (
          <span className="block truncate font-semibold text-rentify-text-primary" title={row.original.title}>
            {row.original.title}
          </span>
        ),
      },
      {
        id: 'room',
        header: t('room'),
        size: 200,
        minSize: 140,
        enableSorting: false,
        meta: { label: t('room') },
        cell: ({ row }) => {
          const location = `${row.original.buildingName} · ${row.original.roomName}`;
          return (
            <span className="block truncate text-sm text-rentify-text-secondary" title={location}>
              {location}
            </span>
          );
        },
      },
      {
        accessorKey: 'category',
        header: t('category'),
        size: 130,
        minSize: 100,
        enableSorting: false,
        meta: { label: t('category') },
        cell: ({ row }) => {
          const categoryLabel = t(`categories.${row.original.category}`);
          return (
            <span className="block truncate text-sm" title={categoryLabel}>
              {categoryLabel}
            </span>
          );
        },
      },
      {
        accessorKey: 'urgency',
        header: t('urgency'),
        size: 140,
        minSize: 100,
        enableSorting: false,
        meta: { label: t('urgency') },
        cell: ({ row }) => (
          <Badge variant={ISSUE_URGENCY_BADGE_VARIANT[row.original.urgency]}>
            {t(`urgencies.${row.original.urgency}`)}
          </Badge>
        ),
      },
      {
        accessorKey: 'status',
        header: t('statusLabel'),
        size: 130,
        minSize: 100,
        enableSorting: false,
        meta: { label: t('statusLabel') },
        cell: ({ row }) => (
          <Badge variant={ISSUE_STATUS_BADGE_VARIANT[row.original.status]}>
            {t(`statuses.${row.original.status}`)}
          </Badge>
        ),
      },
      {
        accessorKey: 'createdAt',
        header: t('createdAt'),
        size: 130,
        minSize: 100,
        enableSorting: false,
        meta: { label: t('createdAt') },
        cell: ({ row }) => (
          <span className="block truncate text-sm tabular-nums text-rentify-text-secondary">
            {formatDate(row.original.createdAt)}
          </span>
        ),
      },
    ],
    [t],
  );
};
