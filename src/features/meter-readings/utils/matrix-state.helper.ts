import { MeterType } from '../enums/meter-type.enum';
import { calculateConsumption } from './meter-reading.helper';
import type { MeterReadingDto, RoomReadingRowState, MeterCellState } from '../types/meter-reading.dto';

interface RoomItem {
  id: string;
  name: string;
}

export type UserEditsMap = Record<string, Partial<Record<MeterType, Partial<MeterCellState>>>>;

const resolveCell = (
  currentPeriodReading?: MeterReadingDto,
  prevServer?: MeterReadingDto,
  edit?: Partial<MeterCellState>,
): MeterCellState => {
  // A handover baseline is the opening value, not the billable closing reading.
  const baseline = currentPeriodReading?.isBaseline ? currentPeriodReading : undefined;
  const currentServer = baseline ? undefined : currentPeriodReading;
  const hasPreviousReading = Boolean(baseline || prevServer || currentServer);
  const previousReading =
    baseline?.currentReading ?? currentServer?.previousReading ?? prevServer?.currentReading ?? '0';
  const currentReading = edit?.currentReading !== undefined ? edit.currentReading : currentServer?.currentReading || '';

  const serverMediaId = currentServer?.evidenceMediaId || currentServer?.evidenceMediaIds?.[0] || null;
  const serverMediaUrl =
    currentServer?.evidenceMediaUrls?.[0] || (serverMediaId ? `/api/v1/media/${serverMediaId}` : null);

  const evidenceMediaId = edit?.evidenceMediaId !== undefined ? edit.evidenceMediaId : serverMediaId;
  const evidenceFile = edit?.evidenceFile ?? null;
  const evidencePreviewUrl = edit?.evidencePreviewUrl !== undefined ? edit.evidencePreviewUrl : serverMediaUrl;

  const hasPendingEdit =
    (edit?.currentReading !== undefined && edit.currentReading !== (currentServer?.currentReading || '')) ||
    Boolean(edit?.evidenceFile);
  const isSaved = Boolean(currentServer?.id) && !hasPendingEdit;

  return {
    existingId: currentServer?.id || null,
    hasPreviousReading,
    isBaseline: Boolean(baseline),
    previousReading,
    currentReading,
    consumption: calculateConsumption(currentReading, previousReading),
    evidenceMediaId,
    evidenceFile,
    evidencePreviewUrl,
    source: edit?.source || 'manual',
    ocrValue: edit?.ocrValue,
    ocrConfidence: edit?.ocrConfidence,
    isUploading: edit?.isUploading || false,
    isSaved,
    error: edit?.error,
  };
};

export const buildMatrixState = (
  rooms: RoomItem[],
  currentReadings: MeterReadingDto[],
  previousReadings: MeterReadingDto[],
  userEdits: UserEditsMap,
): Record<string, RoomReadingRowState> => {
  const currentMap = indexReadings(currentReadings);
  const prevMap = indexReadings(previousReadings);

  const next: Record<string, RoomReadingRowState> = {};
  for (const room of rooms) {
    const electCurr = currentMap.get(`${room.id}:${MeterType.ELECTRICITY}`);
    const electPrev = prevMap.get(`${room.id}:${MeterType.ELECTRICITY}`);
    const waterCurr = currentMap.get(`${room.id}:${MeterType.WATER}`);
    const waterPrev = prevMap.get(`${room.id}:${MeterType.WATER}`);

    const roomEdits = userEdits[room.id];

    next[room.id] = {
      roomId: room.id,
      roomName: room.name,
      hasActiveContract: true,
      electricity: resolveCell(electCurr, electPrev, roomEdits?.[MeterType.ELECTRICITY]),
      water: resolveCell(waterCurr, waterPrev, roomEdits?.[MeterType.WATER]),
    };
  }
  return next;
};

const indexReadings = (readings: MeterReadingDto[]): Map<string, MeterReadingDto> => {
  const byMeter = new Map<string, MeterReadingDto>();
  for (const reading of readings) {
    const key = `${reading.roomId}:${reading.type}`;
    // Both records can exist in the first period; API order must not select the baseline over the closing value.
    if (!byMeter.has(key) || !reading.isBaseline) byMeter.set(key, reading);
  }
  return byMeter;
};
