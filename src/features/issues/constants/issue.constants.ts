import type { ColumnPinningState } from '@tanstack/react-table';
import type { BadgeVariant } from '@/components/ui/badge';
import type { IssueListParams, IssueStatus, IssueUrgency } from '../types/issue.dto';

export const ISSUE_QUERY_KEYS = {
  ALL: ['issues'] as const,
  LIST: (role: string, params?: IssueListParams) => ['issues', 'list', role, params] as const,
  DETAIL: (id: string) => ['issues', 'detail', id] as const,
};

export const ISSUE_COLUMN_IDS = ['title', 'room', 'category', 'urgency', 'status', 'createdAt'];

export const REQUIRED_ISSUE_COLUMN_IDS = ['title'];

export const DEFAULT_ISSUE_COLUMN_PINNING: ColumnPinningState = { left: ['title'], right: [] };

export const DEFAULT_ISSUE_FILTERS = { status: '' };

export const ISSUE_STATUSES: IssueStatus[] = ['open', 'in_progress', 'resolved', 'cancelled'];

export const ISSUE_STATUS_BADGE_VARIANT: Record<IssueStatus, BadgeVariant> = {
  open: 'warning',
  in_progress: 'primary',
  resolved: 'success',
  cancelled: 'default',
};

export const ISSUE_URGENCY_BADGE_VARIANT: Record<IssueUrgency, BadgeVariant> = {
  LOW: 'secondary',
  MEDIUM: 'default',
  HIGH: 'warning',
  EMERGENCY: 'error',
};
