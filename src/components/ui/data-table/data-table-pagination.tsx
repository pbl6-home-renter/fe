import { ChevronDown } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { Table } from '@tanstack/react-table';
import { Button } from '@/components/ui/button';
import { Pagination } from '@/components/ui/pagination/pagination';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface DataTablePaginationProps<TData> {
  table: Table<TData>;
}

export const DataTablePagination = <TData,>({ table }: DataTablePaginationProps<TData>) => {
  const { t } = useTranslation();
  const { pageIndex, pageSize } = table.getState().pagination;
  const totalItems = table.options.rowCount ?? table.getPrePaginationRowModel().rows.length;
  const from = totalItems === 0 ? 0 : pageIndex * pageSize + 1;
  const to = Math.min((pageIndex + 1) * pageSize, totalItems);

  return (
    <Pagination
      className="border-t border-rentify-divider px-4 py-3"
      page={pageIndex + 1}
      totalPages={table.getPageCount()}
      onPageChange={(page) => table.setPageIndex(page - 1)}
      summary={t('pagination.range', { from, to, total: totalItems })}
    >
      <div className="hidden items-center gap-2 md:flex">
        <span>{t('dataTable.rowsPerPage')}</span>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="outline"
              size="sm"
              className="h-8 min-w-20 justify-between gap-2 px-3 tabular-nums"
              aria-label={`${t('dataTable.rowsPerPage')}: ${pageSize}`}
            >
              {pageSize}
              <ChevronDown className="h-3.5 w-3.5" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent side="top" align="end" className="min-w-20">
            <DropdownMenuRadioGroup
              value={String(pageSize)}
              onValueChange={(value) => table.setPageSize(Number(value))}
            >
              {[10, 20, 50, 100].map((value) => (
                <DropdownMenuRadioItem key={value} value={String(value)} className="tabular-nums">
                  {value}
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </Pagination>
  );
};
