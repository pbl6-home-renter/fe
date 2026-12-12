import { useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslation } from 'react-i18next';
import { useNotify } from '@/lib/notifications/use-notify';
import { getErrorMessage } from '@/lib/api/errors';
import { uploadMedia, validateMediaFile } from '@/features/media/utils/upload-media';
import { MediaOwnerType, MediaPurpose } from '@/features/media/types/media.dto';
import { useUpdateRoomMutation } from './use-update-room-mutation';
import { roomUpdateSchema, type RoomUpdateFormData } from '../forms/room.schema';
import { GenderPolicy } from '../enums/gender-policy.enum';
import type { ExistingRoomPhoto } from '../components/room-photos-uploader';
import type { RoomDetailDto, RoomUpdateRequestDto } from '../types/room.dto';

export interface UseRoomEditFormOptions {
  open: boolean;
  room?: RoomDetailDto;
  onSuccess?: (room: RoomDetailDto) => void;
  onCancel?: () => void;
}

const buildExistingPhotos = (room?: RoomDetailDto): ExistingRoomPhoto[] => {
  if (!room?.photoMediaIds?.length) return [];
  return room.photoMediaIds
    .map((id, index) => ({ id, url: room.photoUrls?.[index] ?? '' }))
    .filter((photo) => Boolean(photo.url));
};

export const useRoomEditForm = ({ open, room, onSuccess, onCancel }: UseRoomEditFormOptions) => {
  const { t } = useTranslation('rooms');
  const notify = useNotify();
  const updateMutation = useUpdateRoomMutation();

  const sessionKey = `${open ? '1' : '0'}:${room?.id ?? ''}:${(room?.photoMediaIds ?? []).join(',')}`;
  const [photoDraft, setPhotoDraft] = useState<{
    key: string;
    removedIds: string[];
    newPhotos: File[];
  }>({ key: sessionKey, removedIds: [], newPhotos: [] });
  const [isUploading, setIsUploading] = useState(false);
  const [uploadStep, setUploadStep] = useState<{ current: number; total: number } | null>(null);

  const removedIds = useMemo(
    () => (photoDraft.key === sessionKey ? photoDraft.removedIds : []),
    [photoDraft, sessionKey],
  );
  const newPhotos = useMemo(
    () => (photoDraft.key === sessionKey ? photoDraft.newPhotos : []),
    [photoDraft, sessionKey],
  );
  const existingPhotos = useMemo(() => {
    const removedSet = new Set(removedIds);
    return buildExistingPhotos(room).filter((photo) => !removedSet.has(photo.id));
  }, [room, removedIds]);

  const form = useForm<RoomUpdateFormData>({
    resolver: zodResolver(roomUpdateSchema),
    defaultValues: {
      name: '',
      rentPrice: 0,
      area: '',
      genderPolicy: GenderPolicy.ANY,
    },
    mode: 'onTouched',
  });

  useEffect(() => {
    if (open && room) {
      form.reset({
        name: room.name,
        rentPrice: room.rentPrice,
        area: room.area ?? '',
        genderPolicy: room.genderPolicy,
      });
    }
  }, [open, room, form]);

  const addPhotos = (files: FileList | File[]) => {
    const fileArray = Array.from(files);
    const validFiles: File[] = [];

    for (const file of fileArray) {
      const errCode = validateMediaFile(file, MediaPurpose.GALLERY_PHOTO);
      if (errCode) {
        notify.error(t('errors.photoInvalidType'));
        return;
      }
      validFiles.push(file);
    }

    if (validFiles.length > 0) {
      setPhotoDraft((prev) => ({
        key: sessionKey,
        removedIds: prev.key === sessionKey ? prev.removedIds : [],
        newPhotos: [...(prev.key === sessionKey ? prev.newPhotos : []), ...validFiles],
      }));
    }
  };

  const removeExistingPhoto = (photoId: string) => {
    setPhotoDraft((prev) => ({
      key: sessionKey,
      removedIds: [...(prev.key === sessionKey ? prev.removedIds : []), photoId],
      newPhotos: prev.key === sessionKey ? prev.newPhotos : [],
    }));
  };

  const removeNewPhoto = (index: number) => {
    setPhotoDraft((prev) => ({
      key: sessionKey,
      removedIds: prev.key === sessionKey ? prev.removedIds : [],
      newPhotos: (prev.key === sessionKey ? prev.newPhotos : []).filter((_, i) => i !== index),
    }));
  };

  const onSubmit = form.handleSubmit(async (values) => {
    if (!room) return;

    const payload: RoomUpdateRequestDto = {};

    const trimmedName = values.name?.trim();
    if (trimmedName !== undefined && trimmedName !== room.name) {
      payload.name = trimmedName;
    }
    if (values.rentPrice !== undefined && values.rentPrice !== room.rentPrice) {
      payload.rentPrice = values.rentPrice;
    }
    const normalizedArea = values.area?.trim() || null;
    if (normalizedArea !== (room.area ?? null)) {
      payload.area = normalizedArea;
    }
    if (values.genderPolicy !== undefined && values.genderPolicy !== room.genderPolicy) {
      payload.genderPolicy = values.genderPolicy;
    }

    const initialPhotoIds = room.photoMediaIds ?? [];
    const remainingPhotoIds = existingPhotos.map((photo) => photo.id);
    const photosChanged =
      newPhotos.length > 0 ||
      remainingPhotoIds.length !== initialPhotoIds.length ||
      remainingPhotoIds.some((id, index) => id !== initialPhotoIds[index]);

    if (Object.keys(payload).length === 0 && !photosChanged) {
      onSuccess?.(room);
      return;
    }

    if (photosChanged) {
      setIsUploading(true);
      try {
        const uploadedIds: string[] = [];
        for (let i = 0; i < newPhotos.length; i += 1) {
          setUploadStep({ current: i + 1, total: newPhotos.length });
          const uploaded = await uploadMedia({
            file: newPhotos[i],
            ownerType: MediaOwnerType.ROOM,
            ownerId: room.id,
            purpose: MediaPurpose.GALLERY_PHOTO,
            skipSuccessToast: true,
            skipErrorToast: true,
          });
          uploadedIds.push(uploaded.id);
        }
        payload.photoMediaIds = [...remainingPhotoIds, ...uploadedIds];
      } catch (uploadErr: unknown) {
        notify.error(getErrorMessage(uploadErr));
        return;
      } finally {
        setIsUploading(false);
        setUploadStep(null);
      }
    }

    try {
      const updated = await updateMutation.mutateAsync({ id: room.id, payload });
      onSuccess?.(updated);
    } catch {
      // Error toast is handled by the API interceptor.
    }
  });

  return {
    form,
    existingPhotos,
    newPhotos,
    uploadStep,
    addPhotos,
    removeExistingPhoto,
    removeNewPhoto,
    onSubmit,
    onCancel,
    isSubmitting: isUploading || updateMutation.isPending,
  };
};
