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

  const { clearCellEdit, selectedPeriod } = matrix;
  const { checkAfterReadingUpdated } = draftInvoiceHint;

  useEffect(() => {
    checkDraftInvoiceRef.current = (roomId?: string) => {
      checkAfterReadingUpdated(roomId);
    };
  }, [checkAfterReadingUpdated]);

  const handleSingleModalSuccess = useCallback(
    (roomId: string, type: MeterType, isUpdate: boolean) => {
      clearCellEdit(roomId, type);
      if (isUpdate) {
        checkAfterReadingUpdated(roomId);
      }
    },
    [checkAfterReadingUpdated, clearCellEdit],
  );

  const singleModal = useSingleMeterReadingModal(handleSingleModalSuccess);
  const { openModal: openSingleModal } = singleModal;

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
      openSingleModal({
        roomId: row.roomId,
        roomName: row.roomName,
        type,
        period: selectedPeriod,
        previousReading: readingItem.previousReading,
        currentReading: readingItem.currentReading,
        evidenceMediaId: readingItem.evidenceMediaId,
        previewUrl: readingItem.evidencePreviewUrl,
        row,
      });
    },
    [openSingleModal, selectedPeriod],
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
