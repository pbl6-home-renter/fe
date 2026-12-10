import { ChevronLeft, ChevronRight, MoreHorizontal } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { IconButton } from '@/components/ui/icon-button';
import { cn } from '@/lib/utils/cn';
import { getPageTokens } from './get-page-tokens';
import type { PaginationProps } from './pagination.types';

export const Pagination = ({
  page,
  totalPages,
  onPageChange,
  summary,
  children,
  disabled = false,
  className,
}: PaginationProps) => {
  const { t } = useTranslation();
  const pageCount = Math.max(1, totalPages);
  const current = Math.min(Math.max(1, page), pageCount);
  const tokens = getPageTokens(current, pageCount);

  const goTo = (target: number) => {
    if (target < 1 || target > pageCount || target === current) return;
    onPageChange(target);
  };

  return (
    <nav
      aria-label={t('pagination.label')}
      className={cn(
        'flex flex-col gap-3 text-xs text-rentify-text-secondary sm:flex-row sm:items-center sm:justify-between',
        className,
      )}
    >
      <p className="tabular-nums" aria-live="polite">
        {summary ?? t('pagination.pageInfo', { page: current, total: pageCount })}
      </p>

      <div className="flex flex-wrap items-center justify-between gap-3 sm:justify-end">
        {children}

        <div className="flex items-center gap-1">
          <IconButton
            variant="outline"
            size="sm"
            aria-label={t('pagination.previousPage')}
            disabled={disabled || current <= 1}
            onClick={() => goTo(current - 1)}
          >
            <ChevronLeft className="h-4 w-4" />
          </IconButton>

          <div className="hidden items-center gap-1 sm:flex">
            {tokens.map((token, index) =>
              token === 'ellipsis' ? (
                <span key={`ellipsis-${index}`} className="flex h-8 w-8 items-center justify-center">
                  <MoreHorizontal className="h-4 w-4" />
                </span>
              ) : (
                <Button
                  key={token}
                  type="button"
                  variant={token === current ? 'secondary' : 'ghost'}
                  size="sm"
                  className="h-8 min-w-8 px-2 tabular-nums"
                  aria-current={token === current ? 'page' : undefined}
                  disabled={disabled}
                  onClick={() => goTo(token)}
                >
                  {token}
                </Button>
              ),
            )}
          </div>

          <span className="min-w-16 text-center tabular-nums sm:hidden">
            {current} / {pageCount}
          </span>

          <IconButton
            variant="outline"
            size="sm"
            aria-label={t('pagination.nextPage')}
            disabled={disabled || current >= pageCount}
            onClick={() => goTo(current + 1)}
          >
            <ChevronRight className="h-4 w-4" />
          </IconButton>
        </div>
      </div>
    </nav>
  );
};
