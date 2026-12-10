import type { ReactNode } from 'react';

export interface PaginationProps {
  /** 1-based current page. */
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  /** Left-side text. Defaults to "Page X of Y". */
  summary?: ReactNode;
  /** Extra controls rendered before the page buttons (e.g. rows-per-page). */
  children?: ReactNode;
  disabled?: boolean;
  className?: string;
}
