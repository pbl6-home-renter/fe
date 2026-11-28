import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { zodResolver } from '@hookform/resolvers/zod';
import { useNotify } from '@/lib/notifications/use-notify';
import { profileSchema, type ProfileFormData } from '../forms/profile.schema';
import type { UserMeResponseDto, UserUpdateMeRequestDto } from '../types/users.dto';
import { useUpdateMeMutation } from './use-update-me-mutation';

const toFormValues = (user?: UserMeResponseDto): ProfileFormData => ({
  name: user?.name ?? '',
  phone: user?.phone ?? '',
});

export const useProfileForm = (user?: UserMeResponseDto) => {
  const { t } = useTranslation('users');
  const notify = useNotify();
  const updateMutation = useUpdateMeMutation();

  const serverValues = toFormValues(user);
  const serverSnapshot = JSON.stringify(serverValues);
  const [baselineSnapshot, setBaselineSnapshot] = useState(serverSnapshot);

  const form = useForm<ProfileFormData>({
    resolver: zodResolver(profileSchema),
    values: serverValues,
    resetOptions: {
      keepDirtyValues: true,
    },
    mode: 'onTouched',
  });

  const { isDirty } = form.formState;

  if (!isDirty && serverSnapshot !== baselineSnapshot) {
    setBaselineSnapshot(serverSnapshot);
  }

  const hasServerConflict = isDirty && serverSnapshot !== baselineSnapshot;

  useEffect(() => {
    if (!isDirty) return;
    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [isDirty]);

  const handleResetToServer = () => {
    form.reset(serverValues);
    setBaselineSnapshot(serverSnapshot);
  };

  const onSubmit = form.handleSubmit((values) => {
    if (!user) return;
    if (!isDirty && !hasServerConflict) {
      notify.info(t('profile.messages.noChanges'));
      return;
    }

    const payload: UserUpdateMeRequestDto = {
      name: values.name.trim(),
      phone: values.phone.trim(),
    };

    updateMutation.mutate(payload, {
      onSuccess: (updated) => {
        const syncedValues: ProfileFormData = {
          name: updated.name,
          phone: updated.phone,
        };
        setBaselineSnapshot(JSON.stringify(syncedValues));
        form.reset(syncedValues);
      },
    });
  });

  return {
    form,
    isDirty,
    hasServerConflict,
    isSubmitting: updateMutation.isPending,
    handleResetToServer,
    onSubmit,
  };
};
