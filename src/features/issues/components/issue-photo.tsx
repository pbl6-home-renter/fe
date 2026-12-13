import { useTranslation } from 'react-i18next';
import { ImageOff, ZoomIn } from 'lucide-react';
import { Skeleton } from '@/components/feedback/skeleton';
import { MEDIA_API_ROUTES } from '@/features/media/constants/media.constants';
import { useMediaObjectUrl } from '@/features/media/hooks/use-media-object-url-query';

interface IssuePhotoProps {
  id: string;
  onPreview?: (src: string) => void;
}

export const IssuePhoto = ({ id, onPreview }: IssuePhotoProps) => {
  const { t } = useTranslation('issues');
  const photo = useMediaObjectUrl(MEDIA_API_ROUTES.BY_ID(id));

  if (photo.isLoading) {
    return <Skeleton className="aspect-4/3 w-full rounded-xl" />;
  }

  if (!photo.src) {
    return (
      <div className="flex aspect-4/3 w-full flex-col items-center justify-center gap-1.5 rounded-xl border border-rentify-divider bg-rentify-surface-container-low/60 p-3 text-center">
        <ImageOff className="h-5 w-5 text-rentify-error" aria-hidden="true" />
        <p className="text-xs text-rentify-error">{t('photoError')}</p>
      </div>
    );
  }

  const photoSrc = photo.src;

  if (onPreview) {
    return (
      <button
        type="button"
        onClick={() => onPreview(photoSrc)}
        aria-label={t('detail.previewPhoto')}
        className="group relative aspect-4/3 w-full cursor-pointer overflow-hidden rounded-xl border border-rentify-divider bg-rentify-surface-container-low focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rentify-primary focus-visible:ring-offset-2"
      >
        <img
          src={photoSrc}
          alt={t('photoAlt')}
          className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-105"
        />
        <span className="pointer-events-none absolute inset-0 flex items-center justify-center bg-rentify-text-primary/0 transition-colors duration-200 group-hover:bg-rentify-text-primary/25">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-rentify-surface/90 text-rentify-text-primary opacity-0 shadow-xs transition-opacity duration-200 group-hover:opacity-100">
            <ZoomIn className="h-4 w-4" aria-hidden="true" />
          </span>
        </span>
      </button>
    );
  }

  return (
    <img
      src={photoSrc}
      alt={t('photoAlt')}
      className="aspect-4/3 w-full rounded-xl border border-rentify-divider object-cover"
    />
  );
};
