import { useTranslation } from 'react-i18next';
import { Download, ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { ImagePreviewDialog } from '@/components/ui/image-preview-dialog';

interface ContractSignedPreviewDialogProps {
  open: boolean;
  onClose: () => void;
  src?: string;
  mimeType: string | null;
}

export const ContractSignedPreviewDialog = ({ open, onClose, src, mimeType }: ContractSignedPreviewDialogProps) => {
  const { t } = useTranslation('contracts');
  const { t: tCommon } = useTranslation('common');
  const isImage = Boolean(mimeType?.startsWith('image/'));

  if (isImage) {
    return (
      <ImagePreviewDialog
        open={open}
        onClose={onClose}
        imageUrl={src ?? null}
        alt={t('detail.step3ViewSigned')}
        variant="lightbox"
        downloadable
      />
    );
  }

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={t('detail.step3ViewSigned')}
      maxWidth="xl"
      footer={
        <div className="flex w-full flex-wrap items-center justify-end gap-2">
          {src && (
            <>
              <a
                href={src}
                download
                className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-rentify-divider bg-rentify-surface px-3 text-xs font-semibold text-rentify-text-primary transition-colors hover:border-rentify-primary/40 hover:bg-surface-container-low"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{tCommon('download')}</span>
              </a>
              <a
                href={src}
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-rentify-divider bg-rentify-surface px-3 text-xs font-semibold text-rentify-text-primary transition-colors hover:border-rentify-primary/40 hover:bg-surface-container-low"
              >
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t('tenant.openInNewTab')}</span>
              </a>
            </>
          )}
          <Button type="button" variant="outline" size="sm" onClick={onClose}>
            {tCommon('closeDialog')}
          </Button>
        </div>
      }
    >
      {src ? (
        <iframe
          src={src}
          title={t('detail.step3ViewSigned')}
          className="h-[70vh] w-full rounded-xl border border-rentify-divider bg-surface-container-low"
        />
      ) : (
        <p className="py-8 text-center text-xs text-rentify-text-secondary">{tCommon('emptyData')}</p>
      )}
    </Dialog>
  );
};
