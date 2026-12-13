import { useState, type ReactNode } from 'react';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import { Download, ImageOff, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Dialog, type DialogProps } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils/cn';

export interface ImagePreviewDialogProps {
  open: boolean;
  onClose: () => void;
  imageUrl: string | null;
  title?: ReactNode;
  alt?: string;
  emptyText?: ReactNode;
  closeText?: ReactNode;
  maxWidth?: DialogProps['maxWidth'];
  variant?: 'dialog' | 'lightbox';
  downloadable?: boolean;
  downloadLabel?: string;
  className?: string;
  imageClassName?: string;
}

export const ImagePreviewDialog = ({
  open,
  onClose,
  imageUrl,
  title,
  alt,
  emptyText,
  closeText,
  maxWidth = 'md',
  variant = 'dialog',
  downloadable = false,
  downloadLabel,
  className,
  imageClassName,
}: ImagePreviewDialogProps) => {
  const { t } = useTranslation('common');
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const resolvedAlt = alt || (typeof title === 'string' ? title : t('imagePreview'));
  const hasLoadError = Boolean(imageUrl && failedUrl === imageUrl);

  if (variant === 'lightbox') {
    return (
      <DialogPrimitive.Root open={open} onOpenChange={(next) => !next && onClose()}>
        <DialogPrimitive.Portal>
          <DialogPrimitive.Overlay className="chat-lightbox-fade fixed inset-0 z-50 bg-rentify-text-primary/90 backdrop-blur-sm" />
          <DialogPrimitive.Content
            className={cn(
              'chat-lightbox-zoom fixed inset-0 z-50 flex items-center justify-center p-4 outline-none sm:p-10',
              className,
            )}
            onClick={onClose}
          >
            <DialogPrimitive.Title className="sr-only">{resolvedAlt}</DialogPrimitive.Title>
            <DialogPrimitive.Description className="sr-only">{resolvedAlt}</DialogPrimitive.Description>
            {imageUrl && !hasLoadError ? (
              <img
                src={imageUrl}
                alt={resolvedAlt}
                onClick={(event) => event.stopPropagation()}
                onError={() => setFailedUrl(imageUrl)}
                className={cn('max-h-full max-w-full rounded-xl object-contain shadow-modal', imageClassName)}
              />
            ) : (
              <div
                onClick={(event) => event.stopPropagation()}
                className="flex flex-col items-center gap-2 rounded-2xl bg-rentify-surface/10 px-6 py-8 text-center text-rentify-on-primary"
              >
                <ImageOff className="h-6 w-6 opacity-80" aria-hidden="true" />
                <p className="text-sm">{hasLoadError ? t('imageLoadError') : emptyText || t('emptyData')}</p>
              </div>
            )}
            <div className="absolute right-4 top-4 flex gap-2" onClick={(event) => event.stopPropagation()}>
              {downloadable && imageUrl && (
                <a
                  href={imageUrl}
                  download
                  aria-label={downloadLabel || t('download')}
                  title={downloadLabel || t('download')}
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-rentify-surface/15 text-rentify-on-primary transition-colors hover:bg-rentify-surface/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rentify-on-primary"
                >
                  <Download className="h-5 w-5" aria-hidden="true" />
                </a>
              )}
              <DialogPrimitive.Close
                aria-label={typeof closeText === 'string' ? closeText : t('closeDialog')}
                title={typeof closeText === 'string' ? closeText : t('closeDialog')}
                className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-rentify-surface/15 text-rentify-on-primary transition-colors hover:bg-rentify-surface/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rentify-on-primary"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </DialogPrimitive.Close>
            </div>
          </DialogPrimitive.Content>
        </DialogPrimitive.Portal>
      </DialogPrimitive.Root>
    );
  }

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={title}
      accessibleTitle={resolvedAlt}
      maxWidth={maxWidth}
      className={className}
      footer={
        <div className="flex justify-end w-full">
          <Button type="button" variant="outline" size="sm" onClick={onClose}>
            {closeText || t('closeDialog')}
          </Button>
        </div>
      }
    >
      <div className="flex items-center justify-center p-2">
        {imageUrl && !hasLoadError ? (
          <img
            src={imageUrl}
            alt={resolvedAlt}
            onError={() => setFailedUrl(imageUrl)}
            className={cn(
              'max-h-[65vh] max-w-full rounded-xl object-contain border border-rentify-divider shadow-xs',
              imageClassName,
            )}
          />
        ) : (
          <div className="flex flex-col items-center gap-2 py-8 text-center text-rentify-text-secondary">
            <ImageOff className="h-5 w-5" aria-hidden="true" />
            <p className="text-xs">{hasLoadError ? t('imageLoadError') : emptyText || t('emptyData')}</p>
          </div>
        )}
      </div>
    </Dialog>
  );
};
