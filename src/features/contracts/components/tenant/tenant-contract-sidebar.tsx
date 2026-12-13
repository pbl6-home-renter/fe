import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { ChevronRight, DoorOpen, Eye, FileSignature, Receipt, Wrench } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/feedback/skeleton';
import { ROUTES } from '@/config/routes.config';
import { useMediaObjectUrl } from '@/features/media/hooks/use-media-object-url-query';
import { ContractSignedPreviewDialog } from '../detail/contract-signed-preview-dialog';
import type { ContractDetailDto } from '../../types/contract.dto';

interface TenantContractSidebarProps {
  contract: ContractDetailDto;
}

export const TenantContractSidebar = ({ contract }: TenantContractSidebarProps) => {
  const { t } = useTranslation('contracts');
  const navigate = useNavigate();
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);

  const signedMediaUrl = contract.signedContractMediaId ? `/api/v1/media/${contract.signedContractMediaId}` : null;
  const signedDocument = useMediaObjectUrl(signedMediaUrl);
  const isImage = Boolean(signedDocument.mimeType?.startsWith('image/'));

  return (
    <div className="space-y-6">
      {/* Signed Contract Document */}
      <Card className="space-y-4 p-5">
        <div className="flex items-center gap-2 border-b border-rentify-divider pb-3">
          <FileSignature className="h-5 w-5 text-rentify-primary" aria-hidden="true" />
          <h2 className="font-semibold text-rentify-text-primary">{t('tenant.signedDocumentTitle')}</h2>
        </div>

        {contract.signedContractMediaId ? (
          signedDocument.isLoading ? (
            <Skeleton className="h-32 w-full rounded-xl" />
          ) : signedDocument.src ? (
            <div className="space-y-3">
              {isImage ? (
                <button
                  type="button"
                  onClick={() => setIsPreviewOpen(true)}
                  className="group relative block w-full overflow-hidden rounded-xl border border-rentify-divider bg-surface-container-low focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rentify-primary"
                >
                  <img
                    src={signedDocument.src}
                    alt={t('detail.step3ViewSigned')}
                    className="h-44 w-full object-cover transition-transform duration-200 group-hover:scale-[1.02]"
                  />
                  <span className="absolute inset-0 flex items-center justify-center bg-rentify-text-primary/0 transition-colors group-hover:bg-rentify-text-primary/30">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-rentify-surface/95 px-3 py-1.5 text-xs font-semibold text-rentify-text-primary opacity-0 shadow-xs transition-opacity group-hover:opacity-100">
                      <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{t('detail.step3ViewSigned')}</span>
                    </span>
                  </span>
                </button>
              ) : (
                <p className="text-xs text-rentify-text-secondary">{t('tenant.signedDocumentReady')}</p>
              )}

              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setIsPreviewOpen(true)}
                className="w-full gap-2 border-rentify-primary/30 text-rentify-primary hover:bg-rentify-primary/5"
              >
                <FileSignature className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{t('detail.step3ViewSigned')}</span>
              </Button>
            </div>
          ) : (
            <p className="text-xs text-rentify-text-secondary">{t('tenant.signedDocumentUnavailable')}</p>
          )
        ) : (
          <div className="rounded-xl border border-dashed border-rentify-divider bg-surface-container-low p-4 text-center">
            <FileSignature className="mx-auto mb-2 h-6 w-6 text-rentify-outline" aria-hidden="true" />
            <p className="text-xs text-rentify-text-secondary">{t('tenant.signedDocumentEmpty')}</p>
          </div>
        )}
      </Card>

      {/* Related Shortcuts */}
      <Card className="space-y-3 p-5">
        <h2 className="border-b border-rentify-divider pb-3 text-sm font-semibold text-rentify-text-primary">
          {t('tenant.quickLinksTitle')}
        </h2>

        <div className="space-y-2">
          <button
            type="button"
            onClick={() => navigate(ROUTES.TENANT.INVOICES)}
            className="flex w-full items-center justify-between rounded-xl border border-rentify-divider bg-rentify-background px-3.5 py-2.5 text-left text-sm font-medium text-rentify-text-primary transition-colors hover:border-rentify-primary/40 hover:bg-surface-container-low"
          >
            <span className="flex items-center gap-2.5">
              <Receipt className="h-4 w-4 text-rentify-primary" aria-hidden="true" />
              <span>{t('tenant.quickLinkInvoices')}</span>
            </span>
            <ChevronRight className="h-4 w-4 text-rentify-text-secondary" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => navigate(ROUTES.ISSUES)}
            className="flex w-full items-center justify-between rounded-xl border border-rentify-divider bg-rentify-background px-3.5 py-2.5 text-left text-sm font-medium text-rentify-text-primary transition-colors hover:border-rentify-primary/40 hover:bg-surface-container-low"
          >
            <span className="flex items-center gap-2.5">
              <Wrench className="h-4 w-4 text-rentify-primary" aria-hidden="true" />
              <span>{t('tenant.quickLinkIssues')}</span>
            </span>
            <ChevronRight className="h-4 w-4 text-rentify-text-secondary" aria-hidden="true" />
          </button>

          {contract.roomId && (
            <button
              type="button"
              onClick={() =>
                navigate(ROUTES.ROOM_DETAIL(contract.roomId), {
                  state: { from: ROUTES.TENANT.CONTRACT_DETAIL(contract.id) },
                })
              }
              className="flex w-full items-center justify-between rounded-xl border border-rentify-divider bg-rentify-background px-3.5 py-2.5 text-left text-sm font-medium text-rentify-text-primary transition-colors hover:border-rentify-primary/40 hover:bg-surface-container-low"
            >
              <span className="flex items-center gap-2.5">
                <DoorOpen className="h-4 w-4 text-rentify-primary" aria-hidden="true" />
                <span>{t('actions.viewRoomDetail')}</span>
              </span>
              <ChevronRight className="h-4 w-4 text-rentify-text-secondary" aria-hidden="true" />
            </button>
          )}
        </div>
      </Card>

      <ContractSignedPreviewDialog
        open={isPreviewOpen}
        onClose={() => setIsPreviewOpen(false)}
        src={signedDocument.src}
        mimeType={signedDocument.mimeType}
      />
    </div>
  );
};
