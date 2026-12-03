import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ChevronLeft, ChevronRight, RefreshCw } from 'lucide-react';
import { LoadingSpinner } from '@/components/feedback/loading-spinner';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { IconButton } from '@/components/ui/icon-button';
import { useMediaObjectUrl } from '@/features/media/hooks/use-media-object-url-query';

export interface InvoiceEvidencePreviewDialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  mediaIds: string[];
}

export const InvoiceEvidencePreviewDialog = ({ open, onClose, title, mediaIds }: InvoiceEvidencePreviewDialogProps) => {
  const { t } = useTranslation('invoices');
  const [activeIndex, setActiveIndex] = useState(0);

  const safeIndex = activeIndex < mediaIds.length ? activeIndex : 0;
  const activeMediaId = open ? (mediaIds[safeIndex] ?? null) : null;
  const mediaPath = activeMediaId ? `/api/v1/media/${activeMediaId}` : null;
  const { src, isLoading, error, refetch } = useMediaObjectUrl(mediaPath);

  const hasMultiple = mediaIds.length > 1;

  const handleClose = () => {
    setActiveIndex(0);
    onClose();
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      title={title}
      maxWidth="md"
      footer={
        <div className="flex w-full items-center justify-between gap-2">
          {hasMultiple ? (
            <div className="flex items-center gap-1.5">
              <IconButton
                type="button"
                variant="outline"
                size="sm"
                aria-label={t('detail.prevPhoto')}
                disabled={safeIndex === 0}
                onClick={() => setActiveIndex((prev) => Math.max(0, prev - 1))}
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </IconButton>
              <span className="text-xs font-medium tabular-nums text-rentify-text-secondary">
                {safeIndex + 1} / {mediaIds.length}
              </span>
              <IconButton
                type="button"
                variant="outline"
                size="sm"
                aria-label={t('detail.nextPhoto')}
                disabled={safeIndex >= mediaIds.length - 1}
                onClick={() => setActiveIndex((prev) => Math.min(mediaIds.length - 1, prev + 1))}
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </IconButton>
            </div>
          ) : (
            <span />
          )}
          <Button type="button" variant="outline" size="sm" onClick={handleClose}>
            {t('actions.close')}
          </Button>
        </div>
      }
    >
      <div className="flex min-h-56 items-center justify-center p-2">
        {isLoading ? (
          <LoadingSpinner size="md" color="primary" />
        ) : error ? (
          <div className="flex flex-col items-center gap-3 py-6 text-center">
            <p className="text-sm text-rentify-text-secondary">{t('detail.evidenceLoadError')}</p>
            <Button type="button" variant="outline" size="sm" onClick={() => void refetch()} className="gap-1.5">
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t('actions.retry')}</span>
            </Button>
          </div>
        ) : src ? (
          <img
            src={src}
            alt={title}
            className="max-h-[65vh] max-w-full rounded-xl border border-rentify-divider object-contain shadow-xs"
          />
        ) : (
          <p className="py-8 text-sm text-rentify-text-secondary">{t('detail.noEvidencePhoto')}</p>
        )}
      </div>
    </Dialog>
  );
};
