import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { RotateCcw, Home } from 'lucide-react';
import { useAuth } from '@/features/auth/hooks/use-auth';
import { getHomePathByRole } from '@/app/routes/route-utils';
import { Button } from '@/components/ui/button';
import { ErrorPageShell } from './error-page-shell';

export const RouteErrorPage = () => {
  const navigate = useNavigate();
  const { role } = useAuth();
  const { t } = useTranslation('common');

  const homePath = getHomePathByRole(role);

  return (
    <ErrorPageShell
      variant="unexpected"
      code={t('errors.unexpected.code')}
      title={t('errors.unexpected.title')}
      description={t('errors.unexpected.description')}
      actions={
        <>
          <Button
            type="button"
            variant="outline"
            size="lg"
            className="w-full sm:w-auto whitespace-nowrap px-7"
            onClick={() => window.location.reload()}
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>{t('errors.unexpected.reload')}</span>
          </Button>
          <Button
            type="button"
            variant="primary"
            size="lg"
            className="w-full sm:w-auto whitespace-nowrap px-7"
            onClick={() => navigate(homePath)}
          >
            <Home className="h-4 w-4" aria-hidden="true" />
            <span>{t('errors.unexpected.backHome')}</span>
          </Button>
        </>
      }
    />
  );
};
