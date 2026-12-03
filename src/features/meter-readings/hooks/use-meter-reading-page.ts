import { useState, useCallback, useEffect, useRef } from 'react';
import { useDisclosure } from '@/hooks/use-disclosure';
import { useDraftInvoiceRegenerateHint } from './use-draft-invoice-regenerate-hint';
import { useMeterReadingMatrix } from './use-meter-reading-matrix';
import { useSingleMeterReadingModal } from './use-single-meter-reading-modal';
import { MeterType } from '../enums/meter-type.enum';
import type { RoomReadingRowState } from '../types/meter-reading.dto';

export const useMeterReadingPage = () => {
  const checkDraftInvoiceRef = useRef<(roomId?: string) => void>(() => {});

  const matrix = useMeterReadingMatrix({
    onExistingReadingUpdated: () => checkDraftInvoiceRef.current(),
  });

  const draftInvoiceHint = useDraftInvoiceRegenerateHint({
    buildingId: matrix.selectedBuildingId,
    period: matrix.selectedPeriod,
  });

  useEffect(() => {
    checkDraftInvoiceRef.current = (roomId?: string) => {
      draftInvoiceHint.checkAfterReadingUpdated(roomId);
    };
  }, [draftInvoiceHint]);

  const handleSingleModalSuccess = useCallback(
    (roomId: string, type: MeterType, isUpdate: boolean) => {
      matrix.clearCellEdit(roomId, type);
      if (isUpdate) {
        draftInvoiceHint.checkAfterReadingUpdated(roomId);
      }
    },
    [draftInvoiceHint, matrix],
  );

  const singleModal = useSingleMeterReadingModal(handleSingleModalSuccess);

  const [previewImageUrl, setPreviewImageUrl] = useState<string | null>(null);
  const { isOpen: isPreviewOpen, open: openPreviewDialog, close: closePreviewDialog } = useDisclosure(false);

  const handleOpenPreview = useCallback(
    (url: string) => {
      setPreviewImageUrl(url);
      openPreviewDialog();
    },
    [openPreviewDialog],
  );

  const handleClosePreview = useCallback(() => {
    closePreviewDialog();
    setPreviewImageUrl(null);
  }, [closePreviewDialog]);

  const handleOpenSingleModal = useCallback(
    (row: RoomReadingRowState, type: MeterType) => {
      const readingItem = type === MeterType.ELECTRICITY ? row.electricity : row.water;
      singleModal.openModal({
        roomId: row.roomId,
        roomName: row.roomName,
        type,
        period: matrix.selectedPeriod,
        previousReading: readingItem.previousReading,
        currentReading: readingItem.currentReading,
        evidenceMediaId: readingItem.evidenceMediaId,
        previewUrl: readingItem.evidencePreviewUrl,
        row,
      });
    },
    [matrix.selectedPeriod, singleModal],
  );

  return {
    ...matrix,
    draftInvoiceHint,
    singleModal,
    previewImageUrl,
    isPreviewOpen,
    handleOpenPreview,
    handleClosePreview,
    handleOpenSingleModal,
  };
};
