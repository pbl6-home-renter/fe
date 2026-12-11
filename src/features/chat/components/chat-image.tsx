import { useState } from 'react';
import { ImageOff, ZoomIn } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { ImagePreviewDialog } from '@/components/ui/image-preview-dialog';
import { Skeleton } from '@/components/feedback/skeleton';
import { cn } from '@/lib/utils/cn';
import { useChatImage } from '../hooks/use-chat-image';

interface ChatImageProps {
  mediaId: string;
  /** Corner classes so the image follows the bubble cluster shape. */
  className?: string;
}

export const ChatImage = ({ mediaId, className }: ChatImageProps) => {
  const { src, isLoading, error, isPreviewOpen, openPreview, closePreview } = useChatImage(mediaId);
  const { t } = useTranslation('chat');
  const [loaded, setLoaded] = useState(false);
  const frame = cn('overflow-hidden rounded-2xl', className);

  if (isLoading) return <Skeleton className={cn('h-48 w-64 max-w-full', frame)} />;
  if (error || !src) {
    return (
      <div
        className={cn(
          'flex h-32 w-56 max-w-full flex-col items-center justify-center gap-2 bg-rentify-surface text-xs text-rentify-text-secondary ring-1 ring-rentify-divider',
          frame,
        )}
      >
        <ImageOff className="h-5 w-5" aria-hidden="true" />
        {t('imageUnavailable')}
      </div>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={openPreview}
        aria-label={t('viewImage')}
        className={cn(
          'group/image relative block cursor-zoom-in bg-rentify-surface ring-1 ring-rentify-divider/60 outline-none focus-visible:ring-2 focus-visible:ring-rentify-primary',
          frame,
        )}
      >
        {!loaded && <Skeleton className="absolute inset-0 rounded-none" />}
        <img
          src={src}
          alt={t('photoSent')}
          onLoad={() => setLoaded(true)}
          className={cn(
            'block h-auto max-h-80 w-auto max-w-[min(18rem,60vw)] min-w-32 object-cover transition-opacity duration-300',
            loaded ? 'opacity-100' : 'min-h-40 opacity-0',
          )}
        />
        <span className="pointer-events-none absolute inset-0 flex items-center justify-center bg-rentify-text-primary/0 transition-colors duration-200 group-hover/image:bg-rentify-text-primary/20">
          <ZoomIn
            className="h-7 w-7 text-rentify-on-primary opacity-0 drop-shadow transition-opacity duration-200 group-hover/image:opacity-100"
            aria-hidden="true"
          />
        </span>
      </button>
      <ImagePreviewDialog
        open={isPreviewOpen}
        onClose={closePreview}
        imageUrl={src}
        alt={t('photoSent')}
        variant="lightbox"
        downloadable
        downloadLabel={t('downloadImage')}
        closeText={t('closeImage')}
      />
    </>
  );
};
