import { useTranslation } from 'react-i18next';
import { Calendar, DoorOpen, User } from 'lucide-react';
import { Checkbox } from '@/components/ui/checkbox';
import { formatMonth, formatVnd } from '@/lib/utils/format';
import type { InvoiceListItemDto } from '../types/invoices.dto';
import { InvoiceStatusBadge } from './invoice-status-badge';

export interface InvoiceListMobileRowProps {
  invoice: InvoiceListItemDto;
  canSelect: boolean;
  isSelected: boolean;
  onToggleSelected: (checked: boolean) => void;
}

export const InvoiceListMobileRow = ({
  invoice,
  canSelect,
  isSelected,
  onToggleSelected,
}: InvoiceListMobileRowProps) => {
  const { t } = useTranslation('invoices');

  return (
    <div className="space-y-3">
      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2.5">
          {canSelect && (
            <div onClick={(event) => event.stopPropagation()}>
              <Checkbox
                aria-label={t('columns.selectRow', { code: invoice.code })}
                checked={isSelected}
                onChange={(event) => onToggleSelected(event.target.checked)}
              />
            </div>
          )}
          <div className="flex min-w-0 items-center gap-1.5">
            <DoorOpen className="h-4 w-4 shrink-0 text-rentify-primary" aria-hidden="true" />
            <span className="truncate text-sm font-bold text-rentify-text-primary">{invoice.roomName}</span>
          </div>
        </div>
        <InvoiceStatusBadge status={invoice.invoiceStatus} className="shrink-0" />
      </div>

      <div className="flex items-center justify-between gap-2 text-xs text-rentify-text-secondary">
        <div className="flex min-w-0 items-center gap-1.5">
          <User className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span className="truncate">{invoice.tenantName || '—'}</span>
        </div>
        <div className="flex shrink-0 items-center gap-1.5 tabular-nums">
          <Calendar className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{formatMonth(invoice.period)}</span>
        </div>
      </div>

      <div className="flex items-center justify-end border-t border-rentify-divider pt-2">
        <span className="shrink-0 text-sm font-bold tabular-nums text-rentify-primary">
          {formatVnd(invoice.totalAmount)}
        </span>
      </div>
    </div>
  );
};
