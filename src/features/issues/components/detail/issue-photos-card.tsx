import { useRef, useState, type ChangeEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { Image as ImageIcon, Upload, X } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ImagePreviewDialog } from '@/components/ui/image-preview-dialog';
import { ProgressMeterTrack } from '@/components/ui/progress-meter';
import { getMediaAccept } from '@/features/media/constants/media.constants';
import { MediaPurpose } from '@/features/media/types/media.dto';
import { IssuePhoto } from '../issue-photo';

interface IssuePhotosCardProps {
  photoIds: string[];
  canUpload: boolean;
  isUploading: boolean;
  uploadProgress: number;
  onUploadFile: (event: ChangeEvent<HTMLInputElement>) => void;
  onCancelUpload: () => void;
}

export const IssuePhotosCard = ({
  photoIds,
  canUpload,
  isUploading,
  uploadProgress,
  onUploadFile,
  onCancelUpload,
}: IssuePhotosCardProps) => {
  const { t } = useTranslation('issues');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  return (
    <Card className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-rentify-divider pb-3">
        <div className="flex items-center gap-2">
          <ImageIcon className="h-5 w-5 text-rentify-primary" aria-hidden="true" />
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-semibold text-rentify-text-primary">{t('photos')}</h2>
              <Badge variant="secondary" className="tabular-nums">
                {photoIds.length}
              </Badge>
            </div>
            <p className="text-xs text-rentify-text-secondary">{t('detail.photosSubtitle')}</p>
          </div>
        </div>

        {canUpload && (
          <>
            <input
              ref={fileInputRef}
              type="file"
              className="sr-only"
              accept={getMediaAccept(MediaPurpose.ISSUE_PHOTO)}
              disabled={isUploading}
              onChange={onUploadFile}
              aria-label={t('addPhoto')}
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={isUploading}
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload className="h-4 w-4" aria-hidden="true" />
              <span>{t('addPhoto')}</span>
            </Button>
          </>
        )}
      </div>

      {isUploading && (
        <div className="flex flex-col gap-3 rounded-xl border border-rentify-divider bg-rentify-surface-container-low/60 p-3 sm:flex-row sm:items-center">
          <ProgressMeterTrack
            value={uploadProgress}
            label={t('uploading', { progress: uploadProgress })}
            showValue
            size="sm"
            className="flex-1"
          />
          <Button type="button" variant="outline" size="sm" onClick={onCancelUpload} className="shrink-0">
            <X className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t('cancelUpload')}</span>
          </Button>
        </div>
      )}

      {photoIds.length > 0 ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {photoIds.map((id) => (
            <IssuePhoto key={id} id={id} onPreview={setPreviewUrl} />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-rentify-divider bg-rentify-surface-container-low/50 px-4 py-8 text-center">
          <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-full bg-rentify-surface text-rentify-text-secondary shadow-xs">
            <ImageIcon className="h-5 w-5" aria-hidden="true" />
          </div>
          <p className="text-sm font-medium text-rentify-text-primary">{t('noPhotos')}</p>
          {canUpload && <p className="mt-1 text-xs text-rentify-text-secondary">{t('detail.noPhotosHint')}</p>}
        </div>
      )}

      <ImagePreviewDialog
        open={Boolean(previewUrl)}
        onClose={() => setPreviewUrl(null)}
        imageUrl={previewUrl}
        alt={t('photoAlt')}
        variant="lightbox"
        downloadable
      />
    </Card>
  );
};
