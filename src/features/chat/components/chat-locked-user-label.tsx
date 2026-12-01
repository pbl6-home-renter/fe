import { useTranslation } from 'react-i18next';
import { Badge } from '@/components/ui/badge';

export const ChatLockedUserLabel = () => {
  const { t } = useTranslation('chat');
  return (
    <Badge variant="error" className="shrink-0 px-1.5 py-0.5">
      {t('accountLocked')}
    </Badge>
  );
};
