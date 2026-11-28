import { useTranslation } from 'react-i18next';
import { RotateCcw, Save, User as UserIcon } from 'lucide-react';
import { AlertBanner } from '@/components/feedback/alert-banner';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { FormField } from '@/components/ui/form-field';
import { Input } from '@/components/ui/input';
import { getFieldError } from '@/lib/form';
import { UserStatus } from '@/types/user';
import { useProfileForm } from '../hooks/use-profile-form';
import type { UserMeResponseDto } from '../types/users.dto';

export interface ProfileFormCardProps {
  user: UserMeResponseDto;
}

export const ProfileFormCard = ({ user }: ProfileFormCardProps) => {
  const { t } = useTranslation('users');
  const isLocked = user.status === UserStatus.LOCKED;
  const { form, isDirty, hasServerConflict, isSubmitting, handleResetToServer, onSubmit } = useProfileForm(user);

  const isFieldDisabled = isSubmitting || isLocked;

  const {
    register,
    formState: { errors },
  } = form;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base font-semibold text-rentify-text-primary">
          <UserIcon className="h-5 w-5 text-rentify-primary" aria-hidden="true" />
          <span>{t('profile.sections.personalInfo')}</span>
        </CardTitle>
        <CardDescription>{t('profile.sections.personalInfoDesc')}</CardDescription>
      </CardHeader>

      <CardContent className="pt-2">
        <form onSubmit={onSubmit} className="space-y-5">
          {hasServerConflict && (
            <AlertBanner
              variant="warning"
              title={t('profile.conflict.title')}
              action={
                <Button type="button" variant="outline" size="sm" onClick={handleResetToServer}>
                  {t('profile.conflict.reloadAction')}
                </Button>
              }
            >
              <span className="text-sm">{t('profile.conflict.description')}</span>
            </AlertBanner>
          )}

          <FormField
            label={t('fields.email')}
            htmlFor="profile-email"
            helperText={t('profile.fields.emailReadOnlyHint')}
          >
            <Input id="profile-email" value={user.email} disabled readOnly />
          </FormField>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField label={t('fields.name')} required htmlFor="profile-name" error={getFieldError(errors.name, t)}>
              <Input
                id="profile-name"
                placeholder={t('profile.placeholders.name')}
                disabled={isFieldDisabled}
                {...register('name')}
              />
            </FormField>

            <FormField
              label={t('fields.phone')}
              required
              htmlFor="profile-phone"
              error={getFieldError(errors.phone, t)}
            >
              <Input
                id="profile-phone"
                placeholder={t('profile.placeholders.phone')}
                disabled={isFieldDisabled}
                {...register('phone')}
              />
            </FormField>
          </div>

          <div className="flex flex-col-reverse gap-3 border-t border-rentify-divider pt-4 sm:flex-row sm:items-center sm:justify-end">
            <Button
              type="button"
              variant="outline"
              onClick={handleResetToServer}
              disabled={!isDirty || isSubmitting}
              className="gap-2"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>{t('profile.actions.discardChanges')}</span>
            </Button>

            <Button type="submit" variant="primary" isLoading={isSubmitting} disabled={isSubmitting} className="gap-2">
              <Save className="h-4 w-4" aria-hidden="true" />
              <span>{t('profile.actions.saveChanges')}</span>
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
};
