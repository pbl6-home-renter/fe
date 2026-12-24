import { useEffect } from 'react';
import landlordLogo from '@/assets/landlord-logo.png';
import tenantLogo from '@/assets/tenant-logo.png';
import { useAuthStore } from '@/stores/auth-store';
import { Role } from '@/types/role';

export const useRoleFavicon = () => {
  const role = useAuthStore((state) => state.user?.role);

  useEffect(() => {
    const href = role === Role.LANDLORD ? landlordLogo : tenantLogo;
    let link = document.querySelector<HTMLLinkElement>('link[rel="icon"]');

    if (!link) {
      link = document.createElement('link');
      link.rel = 'icon';
      document.head.appendChild(link);
    }

    link.type = 'image/png';
    link.href = href;
  }, [role]);
};
