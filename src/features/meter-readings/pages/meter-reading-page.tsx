import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Gauge, Receipt, RefreshCw } from 'lucide-react';
import { AlertBanner } from '@/components/feedback/alert-banner';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/feedback/empty-state';
import { ErrorState } from '@/components/feedback/error-state';
import { PageHeader } from '@/components/ui/page-header';
import { ROUTES } from '@/config/routes.config';
import { InvoiceStatus } from '@/features/invoices/enums/invoice-status.enum';
import { useMeterReadingPage } from '../hooks/use-meter-reading-page';
import { MeterReadingFilterBar } from '../components/meter-reading-filter-bar';
import { MeterReadingTable } from '../components/meter-reading-table';
import { SingleMeterReadingModal } from '../components/single-meter-reading-modal';
import { MeterReadingImagePreviewDialog } from '../components/meter-reading-image-preview-dialog';

export const MeterReadingPage = () => {
  const { t } = useTranslation('meterReadings');
  const navigate = useNavigate();

  const {
    buildings,
    selectedBuildingId,
    selectedPeriod,
    rows,
    isLoading,
    isFetching,
    isError,
    isSaving,
    handleBuildingChange,
    handlePeriodChange,
    handleRefresh,
    handleReadingChange,
    handleCellOcrSuccess,
    handleSaveBulk,
    draftInvoiceHint,
    singleModal,
    previewImageUrl,
    isPreviewOpen,
    handleOpenPreview,
    handleClosePreview,
    handleOpenSingleModal,
  } = useMeterReadingPage();

  const handleOpenDraftInvoices = () => {
    const search = new URLSearchParams({ status: InvoiceStatus.PENDING });
    if (selectedBuildingId) search.set('buildingId', selectedBuildingId);
    if (selectedPeriod) search.set('period', selectedPeriod);
    navigate(`${ROUTES.LANDLORD.INVOICES}?${search.toString()}`);
  };

  if (!isLoading && isError && buildings.length === 0) {
    return (
      <div className="space-y-6">
        <PageHeader title={t('page.title')} description={t('page.subtitle')} />
        <ErrorState onRetry={handleRefresh} />
      </div>
    );
  }

  if (!isLoading && !isError && buildings.length === 0) {
    return (
      <div className="space-y-6">
        <PageHeader title={t('page.title')} description={t('page.subtitle')} />
        <EmptyState icon={Gauge} title={t('warnings.noBuildingsTitle')} description={t('warnings.noBuildingsDesc')} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <PageHeader
        title={t('page.title')}
        description={t('page.subtitle')}
        actions={
          <Button
            type="button"
            variant="outline"
            size="md"
            onClick={handleRefresh}
            disabled={isLoading}
            isLoading={isFetching && !isLoading}
            className="gap-1.5 border-rentify-divider"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>{t('actions.refresh')}</span>
          </Button>
        }
      />

      {/* Filter Bar */}
      <MeterReadingFilterBar
        buildings={buildings}
        selectedBuildingId={selectedBuildingId}
        selectedPeriod={selectedPeriod}
        onBuildingChange={handleBuildingChange}
        onPeriodChange={handlePeriodChange}
        onSaveBulk={handleSaveBulk}
        isSaving={isSaving}
      />

      {draftInvoiceHint.isVisible && (
        <AlertBanner
          variant="warning"
          title={t('warnings.draftInvoiceRegenerateTitle')}
          dismissible
          onDismiss={draftInvoiceHint.dismiss}
          action={
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleOpenDraftInvoices}
              className="gap-1.5 bg-rentify-surface"
            >
              <Receipt className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t('actions.openDraftInvoices')}</span>
            </Button>
          }
        >
          <span className="text-sm">{t('messages.draftInvoiceNeedsRegenerate')}</span>
        </AlertBanner>
      )}

      {/* Body Table */}
      <MeterReadingTable
        rows={rows}
        selectedPeriod={selectedPeriod}
        isLoading={isLoading}
        isFetching={isFetching}
        isError={isError}
        onRetry={handleRefresh}
        onReadingChange={handleReadingChange}
        onCellOcrSuccess={handleCellOcrSuccess}
        onOpenSingleModal={handleOpenSingleModal}
        onViewImage={handleOpenPreview}
      />

      {/* Single Room Reading Modal */}
      <SingleMeterReadingModal
        open={singleModal.isOpen}
        onClose={singleModal.closeModal}
        target={singleModal.target}
        currentReading={singleModal.currentReading}
        onCurrentReadingChange={singleModal.setCurrentReading}
        isBaseline={singleModal.isBaseline}
        onIsBaselineChange={singleModal.setIsBaseline}
        isEditing={singleModal.isEditing}
        evidenceMediaId={singleModal.evidenceMediaId}
        previewUrl={singleModal.previewUrl}
        onOcrSuccess={singleModal.handleOcrSuccess}
        onSubmit={singleModal.handleSubmit}
        isSubmitting={singleModal.isSubmitting}
        formError={singleModal.formError}
        consumption={singleModal.consumption}
        onSwitchType={singleModal.handleSwitchType}
      />

      {/* Full Image Preview Dialog */}
      <MeterReadingImagePreviewDialog
        open={isPreviewOpen}
        onClose={handleClosePreview}
        imageUrl={previewImageUrl}
        title={t('modal.previewImageTitle')}
      />
    </div>
  );
};
