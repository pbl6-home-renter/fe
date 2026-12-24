import { Outlet, Link, useLocation } from 'react-router-dom';
import { ROUTES } from '@/config/routes.config';
import { RentifyLogo } from '@/components/ui/rentify-logo';
import { RouteFade } from '@/components/ui/route-fade';
import { Role } from '@/types/role';

export const AuthLayout = () => {
  const location = useLocation();

  const isTenantRoute = location.search.includes('role=tenant');
  const role = isTenantRoute ? Role.TENANT : Role.LANDLORD;

  return (
    <div className="min-h-screen bg-rentify-background flex flex-col justify-between antialiased font-sans text-rentify-text-primary">
      {/* Top Header: Simple Brand Logo & Title */}
      <header className="w-full px-6 sm:px-8 py-6 flex items-center justify-between">
        <Link to={ROUTES.HOME} className="group transition-transform hover:scale-102">
          <RentifyLogo role={role} size="lg" />
        </Link>
      </header>

      {/* Main Content Card */}
      <main className="flex-1 flex items-center justify-center p-4 sm:p-6 my-auto">
        <RouteFade pathname={location.pathname} className="w-full flex justify-center">
          <Outlet />
        </RouteFade>
      </main>
    </div>
  );
};
