import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Image as ImageIcon, ReceiptText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { formatDate, formatVnd } from '@/lib/utils/format';
import type { InvoiceDetailDto } from '../types/invoices.dto';
import { getRentProrateDays } from '../utils/rent-prorate';
import { InvoiceEvidencePreviewDialog } from './invoice-evidence-preview-dialog';

export interface InvoiceBreakdownCardProps {
  invoice: InvoiceDetailDto;
}

const EMPTY_MEDIA_IDS: string[] = [];

export const InvoiceBreakdownCard = ({ invoice }: InvoiceBreakdownCardProps) => {
  const { t } = useTranslation('invoices');
  const [previewTarget, setPreviewTarget] = useState<{ title: string; mediaIds: string[] } | null>(null);

  const rentUnitPrice = invoice.rentUnitPrice ?? invoice.rentAmount;
  const rentProrateRatio = invoice.rentProrateRatio ?? '1';
  const rentProrateDays = invoice.rentUnitPrice ? getRentProrateDays(invoice.period, invoice.rentProrateRatio) : null;

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base font-semibold text-rentify-text-primary">
            <ReceiptText className="h-5 w-5 text-rentify-primary" aria-hidden="true" />
            <span>{t('detail.breakdownTitle')}</span>
          </CardTitle>
          <CardDescription>{t('detail.breakdownRoundingHint')}</CardDescription>
        </CardHeader>

        <CardContent className="pt-2">
          <Table className="min-w-130">
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead>{t('detail.breakdownCols.item')}</TableHead>
                <TableHead>{t('detail.breakdownCols.quantity')}</TableHead>
                <TableHead className="text-right">{t('detail.breakdownCols.unitPrice')}</TableHead>
                <TableHead className="text-right">{t('detail.breakdownCols.prorate')}</TableHead>
                <TableHead className="text-right">{t('detail.breakdownCols.amount')}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow>
                <TableCell>
                  <p className="font-medium text-rentify-text-primary">{t('detail.rentLabel')}</p>
                  {rentProrateDays && (
                    <p className="text-xs tabular-nums text-rentify-text-secondary">
                      {t('detail.rentProrateFormula', {
                        unitPrice: formatVnd(rentUnitPrice),
                        activeDays: rentProrateDays.activeDays,
                        daysInMonth: rentProrateDays.daysInMonth,
                        amount: formatVnd(invoice.rentAmount),
                      })}
                    </p>
                  )}
                </TableCell>
                <TableCell className="text-rentify-text-secondary">1</TableCell>
                <TableCell className="text-right tabular-nums text-rentify-text-secondary">
                  {formatVnd(rentUnitPrice)}
                </TableCell>
                <TableCell className="text-right tabular-nums text-rentify-text-secondary">
                  {rentProrateRatio}
                </TableCell>
                <TableCell className="text-right font-semibold tabular-nums text-rentify-text-primary">
                  {formatVnd(invoice.rentAmount)}
                </TableCell>
              </TableRow>

              {invoice.breakdown.map((line, index) => {
                const hasMeterReadings =
                  line.previousReading !== null &&
                  line.previousReading !== undefined &&
                  line.currentReading !== null &&
                  line.currentReading !== undefined;
                const evidenceIds = line.evidenceMediaIds ?? [];
                const unitLabel = t(`billingUnits.${line.unit}` as 'billingUnits.kwh');

                return (
                  <TableRow key={`${line.type}-${line.name}-${index}`}>
                    <TableCell>
                      <p className="font-medium text-rentify-text-primary">{line.name}</p>
                      <p className="text-xs text-rentify-text-secondary">
                        {t(`rateKinds.${line.rateKind}` as 'rateKinds.flat')} · {formatDate(line.serviceStart)} –{' '}
                        {formatDate(line.serviceEnd)}
                      </p>
                      {hasMeterReadings && (
                        <div className="mt-1 flex flex-wrap items-center gap-2">
                          <span className="text-xs tabular-nums text-rentify-text-primary">
                            {t('detail.meterReadingRange', {
                              previous: line.previousReading,
                              current: line.currentReading,
                              quantity: line.quantity,
                              unit: unitLabel,
                            })}
                          </span>
                          {evidenceIds.length > 0 && (
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={() =>
                                setPreviewTarget({
                                  title: t('detail.evidenceDialogTitle', { name: line.name }),
                                  mediaIds: evidenceIds,
                                })
                              }
                              className="h-auto min-h-0 px-1.5 py-0.5 text-xs text-rentify-primary"
                            >
                              <ImageIcon className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>
                                {evidenceIds.length > 1
                                  ? t('detail.viewEvidenceCount', { count: evidenceIds.length })
                                  : t('detail.viewEvidence')}
                              </span>
                            </Button>
                          )}
                        </div>
                      )}
                      {line.tierDetail && line.tierDetail.length > 0 && (
                        <ul className="mt-1 space-y-0.5 text-xs text-rentify-text-secondary">
                          {line.tierDetail.map((step) => (
                            <li key={step.step} className="tabular-nums">
                              {t('detail.tierStep', {
                                step: step.step,
                                from: step.from,
                                to: step.to ?? '∞',
                                qty: step.quantity,
                                price: formatVnd(step.price),
                                amount: formatVnd(step.amount),
                              })}
                            </li>
                          ))}
                        </ul>
                      )}
                    </TableCell>
                    <TableCell className="tabular-nums text-rentify-text-primary">
                      {line.quantity} {unitLabel}
                    </TableCell>
                    <TableCell className="text-right tabular-nums text-rentify-text-secondary">
                      {line.unitPrice !== null ? formatVnd(line.unitPrice) : t('detail.tieredLabel')}
                    </TableCell>
                    <TableCell className="text-right tabular-nums text-rentify-text-secondary">
                      {line.prorateRatio}
                    </TableCell>
                    <TableCell className="text-right font-semibold tabular-nums text-rentify-text-primary">
                      {formatVnd(line.amount)}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <InvoiceEvidencePreviewDialog
        open={Boolean(previewTarget)}
        onClose={() => setPreviewTarget(null)}
        title={previewTarget?.title ?? ''}
        mediaIds={previewTarget?.mediaIds ?? EMPTY_MEDIA_IDS}
      />
    </>
  );
};
