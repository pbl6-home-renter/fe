import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { getApiErrorCode } from '@/lib/api/errors';
import { isValidGender } from '@/types/gender';
import { ROOMMATE_PROFILE_API_ERROR_FIELD_MAP } from '../constants/roommate.constants';
import { roommateProfileSchema, type RoommateProfileFormData } from '../forms/roommate-profile.schema';
import { useMyRoommateProfileQuery } from './use-my-roommate-profile-query';
import { useSaveRoommateProfileMutation } from './use-save-roommate-profile-mutation';

export const useRoommateProfileForm = (onSuccessCallback?: () => void) => {
  const { data: profile, isLoading: isFetchingProfile } = useMyRoommateProfileQuery();

  const form = useForm<RoommateProfileFormData>({
    resolver: zodResolver(roommateProfileSchema),
    mode: 'onTouched',
    defaultValues: {
      isVisible: true,
      bio: '',
      gender: null,
      birthYear: null,
      occupation: '',
      preferredProvince: '',
      preferredDistrict: '',
      preferredArea: '',
      budgetMin: null,
      budgetMax: null,
      moveInOn: '',
      lifestyle: {
        cleanAndTidy: false,
        earlyBird: false,
        nightOwl: false,
        petFriendly: false,
        smoking: false,
        cooking: false,
        guestsAllowed: false,
      },
    },
  });

  const saveMutation = useSaveRoommateProfileMutation({
    onSuccess: () => {
      onSuccessCallback?.();
    },
    onError: (error) => {
      const code = getApiErrorCode(error);
      const mapping = code ? ROOMMATE_PROFILE_API_ERROR_FIELD_MAP[code] : undefined;
      if (mapping) {
        form.setError(mapping.field, { type: 'manual', message: mapping.messageKey }, { shouldFocus: true });
      }
    },
  });

  useEffect(() => {
    if (profile) {
      form.reset({
        isVisible: profile.isVisible,
        bio: profile.bio ?? '',
        gender: isValidGender(profile.gender) ? profile.gender : null,
        birthYear: profile.birthYear,
        occupation: profile.occupation ?? '',
        preferredProvince: profile.preferredProvince ?? '',
        preferredDistrict: profile.preferredDistrict ?? '',
        preferredArea: profile.preferredArea ?? '',
        budgetMin: profile.budgetMin,
        budgetMax: profile.budgetMax,
        moveInOn: profile.moveInOn ?? '',
        lifestyle: {
          cleanAndTidy: Boolean(profile.lifestyle?.cleanAndTidy),
          earlyBird: Boolean(profile.lifestyle?.earlyBird),
          nightOwl: Boolean(profile.lifestyle?.nightOwl),
          petFriendly: Boolean(profile.lifestyle?.petFriendly),
          smoking: Boolean(profile.lifestyle?.smoking),
          cooking: Boolean(profile.lifestyle?.cooking),
          guestsAllowed: Boolean(profile.lifestyle?.guestsAllowed),
        },
      });
    }
  }, [profile, form]);

  const onSubmit = form.handleSubmit((data) => {
    const bio = data.bio?.trim();
    const occupation = data.occupation?.trim();
    const preferredProvince = data.preferredProvince?.trim();
    const preferredDistrict = data.preferredDistrict?.trim();
    const preferredArea = data.preferredArea?.trim();
    const moveInOn = data.moveInOn?.trim();

    // Omit empty optional fields instead of sending `null` because BE `@Type(() => Number)`
    // coerces `null` to `0`, failing `@Min(1900)` on `birthYear` and budget range checks.
    saveMutation.mutate({
      isVisible: data.isVisible,
      ...(bio ? { bio } : {}),
      ...(isValidGender(data.gender) ? { gender: data.gender } : {}),
      ...(data.birthYear != null && !Number.isNaN(Number(data.birthYear)) ? { birthYear: Number(data.birthYear) } : {}),
      ...(occupation ? { occupation } : {}),
      ...(preferredProvince ? { preferredProvince } : {}),
      ...(preferredDistrict ? { preferredDistrict } : {}),
      ...(preferredArea ? { preferredArea } : {}),
      ...(data.budgetMin != null && !Number.isNaN(Number(data.budgetMin)) ? { budgetMin: Number(data.budgetMin) } : {}),
      ...(data.budgetMax != null && !Number.isNaN(Number(data.budgetMax)) ? { budgetMax: Number(data.budgetMax) } : {}),
      ...(moveInOn ? { moveInOn } : {}),
      ...(data.lifestyle ? { lifestyle: data.lifestyle } : {}),
    });
  });

  return {
    form,
    profile,
    isFetchingProfile,
    isSaving: saveMutation.isPending,
    onSubmit,
  };
};
