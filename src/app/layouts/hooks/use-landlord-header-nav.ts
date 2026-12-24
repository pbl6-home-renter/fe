import { useCallback, useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { AlertTriangle, FileText, Gauge, Receipt, Users, type LucideIcon } from 'lucide-react';
import { ROUTES } from '@/config/routes.config';
import { useLockedNavFilter } from '@/app/routes/use-locked-nav-filter';

export interface LandlordNavLinkItem {
  to: string;
  label: string;
  isActive: boolean;
  badge?: string | number;
}

export interface LandlordOperationNavItem {
  to: string;
  label: string;
  icon: LucideIcon;
  isActive: boolean;
}

const CLOSE_DELAY_MS = 140;

export const useLandlordHeaderNav = (unreadChatCount: number) => {
  const { t } = useTranslation('common');
  const location = useLocation();
  const isNavAllowed = useLockedNavFilter();

  const [isOpsOpen, setIsOpsOpen] = useState(false);
  const opsContainerRef = useRef<HTMLDivElement>(null);
  const closeTimerRef = useRef<number | null>(null);

  const clearCloseTimer = useCallback(() => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  const handleOpenOps = useCallback(() => {
    clearCloseTimer();
    setIsOpsOpen(true);
  }, [clearCloseTimer]);

  const handleScheduleCloseOps = useCallback(() => {
    clearCloseTimer();
    closeTimerRef.current = window.setTimeout(() => {
      setIsOpsOpen(false);
    }, CLOSE_DELAY_MS);
  }, [clearCloseTimer]);

  const handleCloseOpsImmediately = useCallback(() => {
    clearCloseTimer();
    setIsOpsOpen(false);
  }, [clearCloseTimer]);

  const handleToggleOps = useCallback(() => {
    if (isOpsOpen) {
      handleCloseOpsImmediately();
    } else {
      handleOpenOps();
    }
  }, [handleCloseOpsImmediately, handleOpenOps, isOpsOpen]);

  useEffect(() => {
    return () => clearCloseTimer();
  }, [clearCloseTimer]);

  useEffect(() => {
    if (!isOpsOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        handleCloseOpsImmediately();
      }
    };

    const handlePointerDown = (event: MouseEvent) => {
      if (opsContainerRef.current && !opsContainerRef.current.contains(event.target as Node)) {
        handleCloseOpsImmediately();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handlePointerDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handlePointerDown);
    };
  }, [isOpsOpen, handleCloseOpsImmediately]);

  const operationItems: LandlordOperationNavItem[] = [
    {
      to: ROUTES.LANDLORD.METER_READINGS,
      label: t('navigation.meterReadings'),
      icon: Gauge,
      isActive: location.pathname.startsWith(ROUTES.LANDLORD.METER_READINGS),
    },
    {
      to: ROUTES.LANDLORD.INVOICES,
      label: t('navigation.invoices'),
      icon: Receipt,
      isActive: location.pathname.startsWith(ROUTES.LANDLORD.INVOICES),
    },
    {
      to: ROUTES.LANDLORD.ISSUES,
      label: t('navigation.issues'),
      icon: AlertTriangle,
      isActive: location.pathname.startsWith(ROUTES.LANDLORD.ISSUES),
    },
    {
      to: ROUTES.LANDLORD.CONTRACTS,
      label: t('navigation.contracts'),
      icon: FileText,
      isActive: location.pathname.startsWith(ROUTES.LANDLORD.CONTRACTS),
    },
    {
      to: ROUTES.LANDLORD.TENANTS,
      label: t('navigation.tenants'),
      icon: Users,
      isActive: location.pathname.startsWith(ROUTES.LANDLORD.TENANTS),
    },
  ].filter((item) => isNavAllowed(item.to));

  const isOpsActive = operationItems.some((item) => item.isActive);

  const leadingItems: LandlordNavLinkItem[] = [
    {
      to: ROUTES.LANDLORD.DASHBOARD,
      label: t('navigation.home'),
      isActive: location.pathname === ROUTES.LANDLORD.DASHBOARD,
    },
    {
      to: ROUTES.LANDLORD.ANALYTICS,
      label: t('navigation.dashboard'),
      isActive: location.pathname.startsWith(ROUTES.LANDLORD.ANALYTICS),
    },
  ].filter((item) => isNavAllowed(item.to));

  const trailingItems: LandlordNavLinkItem[] = [
    {
      to: ROUTES.LANDLORD.BUILDINGS,
      label: t('navigation.buildingManagement'),
      isActive: location.pathname.startsWith(ROUTES.LANDLORD.BUILDINGS),
    },
    {
      to: ROUTES.LANDLORD.CHAT,
      label: t('navigation.chat'),
      isActive: location.pathname.startsWith(ROUTES.LANDLORD.CHAT),
      badge: unreadChatCount > 0 ? (unreadChatCount > 99 ? '99+' : unreadChatCount) : undefined,
    },
  ].filter((item) => isNavAllowed(item.to));

  return {
    operationsLabel: t('navigation.operations'),
    leadingItems,
    operationItems,
    trailingItems,
    isOpsOpen,
    isOpsActive,
    opsContainerRef,
    handleOpenOps,
    handleScheduleCloseOps,
    handleCloseOpsImmediately,
    handleToggleOps,
  };
};
