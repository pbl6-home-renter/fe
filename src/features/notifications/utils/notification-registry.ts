import type { ParseKeys, TFunction } from 'i18next';
import { ROUTES } from '@/config/routes.config';
import type { Role } from '@/types/role';
import { Role as UserRole } from '@/types/role';
import { formatDate, formatMonth, formatVnd } from '@/lib/utils/format';

type NotificationData = Record<string, unknown>;
type NotificationI18nKey = ParseKeys<'notifications'>;

export interface RenderableNotification {
  title: string;
  body: string;
  deepLink: string | null;
  data: NotificationData | null;
}

interface NotificationDefinition {
  titleKey: NotificationI18nKey;
  bodyKey: NotificationI18nKey;
  /** Extra interpolation values; string/number fields of `data` are always passed through. */
  params?: (data: NotificationData, t: TFunction<'notifications'>) => Record<string, string>;
  /** Page to open on click, resolved from `data` so the backend does not need to know web routes. */
  route?: (data: NotificationData, role: Role | null) => string | null;
}

const readString = (data: NotificationData, key: string) => {
  const value = data[key];
  return typeof value === 'string' && value.trim() ? value.trim() : null;
};

const readNumber = (data: NotificationData, key: string) => {
  const value = data[key];
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (typeof value === 'string' && value.trim()) {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : null;
  }
  return null;
};

const formatSignedVnd = (amount: number | null) => {
  if (amount === null) return formatVnd(0);
  return amount > 0 ? `+${formatVnd(amount)}` : formatVnd(amount);
};

const issueRoute = (data: NotificationData) => {
  const issueId = readString(data, 'issueId');
  return issueId ? ROUTES.ISSUE_DETAIL(issueId) : null;
};

const pendingBuildingRoute = (data: NotificationData) => {
  const buildingId = readString(data, 'buildingId');
  return buildingId ? ROUTES.ADMIN.BUILDING_DETAIL(buildingId) : null;
};

const landlordBuildingRoute = (data: NotificationData) => {
  const buildingId = readString(data, 'buildingId');
  return buildingId ? ROUTES.LANDLORD.BUILDING_DETAIL(buildingId) : null;
};

const buildingReviewParams = (data: NotificationData, t: TFunction<'notifications'>) => ({
  buildingName: readString(data, 'buildingName') ?? t('buildingEvents.unknownBuilding'),
  note: readString(data, 'note') ?? t('buildingEvents.noReason'),
});

const invoiceRoute = (data: NotificationData, role: Role | null) => {
  const invoiceId = readString(data, 'invoiceId');
  if (!invoiceId) return null;
  return role === UserRole.TENANT ? ROUTES.TENANT.INVOICE_DETAIL(invoiceId) : ROUTES.LANDLORD.INVOICE_DETAIL(invoiceId);
};

const invoiceParams = (data: NotificationData, t: TFunction<'notifications'>) => ({
  period: formatMonth(readString(data, 'period')),
  reason: readString(data, 'reason') ?? t('invoiceEvents.noReason'),
});

const paymentParams = (data: NotificationData) => ({
  amount: formatVnd(readNumber(data, 'amount')),
  signedDelta: formatSignedVnd(readNumber(data, 'delta')),
});

const matchRequestRoute = (data: NotificationData) => {
  const matchRequestId = readString(data, 'matchRequestId');
  return matchRequestId ? `${ROUTES.ROOMMATES}?matchRequestId=${encodeURIComponent(matchRequestId)}` : ROUTES.ROOMMATES;
};

const matchRequestParams = (data: NotificationData, t: TFunction<'notifications'>) => ({
  actorName: readString(data, 'actorDisplayName') ?? t('matchRequestEvents.unknownActor'),
});

const contractMemberRoute = (data: NotificationData, role: Role | null) => {
  const contractId = readString(data, 'contractId');
  if (!contractId) return null;
  return role === UserRole.TENANT
    ? ROUTES.TENANT.CONTRACT_DETAIL(contractId)
    : ROUTES.LANDLORD.CONTRACT_DETAIL(contractId);
};

const contractMemberParams = (data: NotificationData, t: TFunction<'notifications'>) => ({
  memberName: readString(data, 'memberName') ?? t('contractMemberEvents.unknownMember'),
  roomName: readString(data, 'roomName') ?? t('contractMemberEvents.unknownRoom'),
  buildingName: readString(data, 'buildingName') ?? t('contractMemberEvents.unknownBuilding'),
  startDate: formatDate(readString(data, 'startDate')),
  endDate: formatDate(readString(data, 'endDate')),
  leftOn: formatDate(readString(data, 'leftOn')),
});

/** Fallback lookup when an older notification record stores raw title codes without `data.messageKey`. */
const TITLE_CODE_TO_MESSAGE_KEY: Record<string, string> = {
  BUILDING_APPROVED_TITLE: 'building.approved',
  BUILDING_REJECTED_TITLE: 'building.rejected',
  BUILDING_PENDING_REVIEW_TITLE: 'building.pending_review',
  CONTRACT_ACTIVATED_TITLE: 'contract.activated',
  CONTRACT_CHECKED_OUT_TITLE: 'contract.checked_out',
  CONTRACT_MEMBER_ADDED_TITLE: 'contract.member_added',
  CONTRACT_MEMBER_LINKED_TITLE: 'contract.member_linked',
  CONTRACT_MEMBER_LEFT_TITLE: 'contract.member_left',
  INVOICE_ISSUED_TITLE: 'invoice.issued',
  INVOICE_VOIDED_TITLE: 'invoice.voided',
};

/**
 * One entry per `data.messageKey` (see community-service `docs/notifications.md`).
 * Adding a notification = add an entry here + its `vi`/`en` keys in `notifications.json`.
 */
export const NOTIFICATION_REGISTRY: Record<string, NotificationDefinition> = {
  'contract.activated': {
    titleKey: 'contractMemberEvents.activated.title',
    bodyKey: 'contractMemberEvents.activated.body',
    params: contractMemberParams,
    route: contractMemberRoute,
  },
  'contract.checked_out': {
    titleKey: 'contractMemberEvents.checkedOut.title',
    bodyKey: 'contractMemberEvents.checkedOut.body',
    params: contractMemberParams,
    route: contractMemberRoute,
  },
  'contract.member_added': {
    titleKey: 'contractMemberEvents.added.title',
    bodyKey: 'contractMemberEvents.added.body',
    params: contractMemberParams,
    route: contractMemberRoute,
  },
  'contract.member_linked': {
    titleKey: 'contractMemberEvents.linked.title',
    bodyKey: 'contractMemberEvents.linked.body',
    params: contractMemberParams,
    route: contractMemberRoute,
  },
  'contract.member_left': {
    titleKey: 'contractMemberEvents.left.title',
    bodyKey: 'contractMemberEvents.left.body',
    params: contractMemberParams,
    route: contractMemberRoute,
  },
  'building.pending_review': {
    titleKey: 'buildingEvents.pendingReview.title',
    bodyKey: 'buildingEvents.pendingReview.body',
    route: pendingBuildingRoute,
  },
  'building.approved': {
    titleKey: 'buildingEvents.approved.title',
    bodyKey: 'buildingEvents.approved.body',
    params: buildingReviewParams,
    route: landlordBuildingRoute,
  },
  'building.rejected': {
    titleKey: 'buildingEvents.rejected.title',
    bodyKey: 'buildingEvents.rejected.body',
    params: buildingReviewParams,
    route: landlordBuildingRoute,
  },
  'invoice.issued': {
    titleKey: 'invoiceEvents.issued.title',
    bodyKey: 'invoiceEvents.issued.body',
    params: invoiceParams,
    route: invoiceRoute,
  },
  'invoice.voided': {
    titleKey: 'invoiceEvents.voided.title',
    bodyKey: 'invoiceEvents.voided.body',
    params: invoiceParams,
    route: invoiceRoute,
  },
  'payment.received': {
    titleKey: 'paymentEvents.received.title',
    bodyKey: 'paymentEvents.received.body',
    params: paymentParams,
    route: invoiceRoute,
  },
  'payment.refunded': {
    titleKey: 'paymentEvents.refunded.title',
    bodyKey: 'paymentEvents.refunded.body',
    params: paymentParams,
    route: invoiceRoute,
  },
  'payment.adjusted': {
    titleKey: 'paymentEvents.adjusted.title',
    bodyKey: 'paymentEvents.adjusted.body',
    params: paymentParams,
    route: invoiceRoute,
  },
  'user.locked': {
    titleKey: 'userEvents.locked.title',
    bodyKey: 'userEvents.locked.body',
  },
  'user.unlocked': {
    titleKey: 'userEvents.unlocked.title',
    bodyKey: 'userEvents.unlocked.body',
  },
  'appeal.rejected': {
    titleKey: 'appealEvents.rejected.title',
    bodyKey: 'appealEvents.rejected.body',
    route: () => ROUTES.ACCOUNT_LOCKED,
  },
  'issue.created': {
    titleKey: 'issueEvents.created.title',
    bodyKey: 'issueEvents.created.body',
    route: issueRoute,
  },
  'issue.updated': {
    titleKey: 'issueEvents.updated.title',
    bodyKey: 'issueEvents.updated.body',
    route: issueRoute,
  },
  'issue.cancelled': {
    titleKey: 'issueEvents.cancelled.title',
    bodyKey: 'issueEvents.cancelled.body',
    route: issueRoute,
  },
  'match_request.created': {
    titleKey: 'matchRequestEvents.created.title',
    bodyKey: 'matchRequestEvents.created.body',
    params: matchRequestParams,
    route: matchRequestRoute,
  },
  'match_request.accepted': {
    titleKey: 'matchRequestEvents.accepted.title',
    bodyKey: 'matchRequestEvents.accepted.body',
    params: matchRequestParams,
    route: matchRequestRoute,
  },
  'match_request.rejected': {
    titleKey: 'matchRequestEvents.rejected.title',
    bodyKey: 'matchRequestEvents.rejected.body',
    params: matchRequestParams,
    route: matchRequestRoute,
  },
  'match_request.withdrawn': {
    titleKey: 'matchRequestEvents.withdrawn.title',
    bodyKey: 'matchRequestEvents.withdrawn.body',
    params: matchRequestParams,
    route: matchRequestRoute,
  },
};

const resolveDefinition = (notification: RenderableNotification) => {
  const data = notification.data ?? {};
  const messageKey = readString(data, 'messageKey') ?? TITLE_CODE_TO_MESSAGE_KEY[notification.title];
  if (messageKey && NOTIFICATION_REGISTRY[messageKey]) {
    return NOTIFICATION_REGISTRY[messageKey];
  }
  return undefined;
};

const toInterpolationValues = (data: NotificationData) =>
  Object.fromEntries(
    Object.entries(data).flatMap(([key, value]) =>
      typeof value === 'string' || typeof value === 'number' ? [[key, String(value)]] : [],
    ),
  );

/** Translated title/body; falls back to the server text for unknown notifications. */
export const getNotificationContent = (notification: RenderableNotification, t: TFunction<'notifications'>) => {
  const definition = resolveDefinition(notification);
  if (!definition) return { title: notification.title, body: notification.body };
  const data = notification.data ?? {};
  const values = { ...toInterpolationValues(data), ...definition.params?.(data, t) };
  // Keys are type-checked in the registry; i18next cannot type interpolation over a union of keys.
  const translate = t as unknown as (key: NotificationI18nKey, options: Record<string, string>) => string;
  return { title: translate(definition.titleKey, values), body: translate(definition.bodyKey, values) };
};

const toSameOriginPath = (deepLink: string | null) => {
  if (!deepLink) return null;
  try {
    const url = new URL(deepLink, window.location.origin);
    return url.origin === window.location.origin ? `${url.pathname}${url.search}${url.hash}` : null;
  } catch {
    return null;
  }
};

/** Page to open for a notification: registry route → same-origin `deepLink` → `null` (stay). */
export const getNotificationDestination = (notification: RenderableNotification, role: Role | null) =>
  resolveDefinition(notification)?.route?.(notification.data ?? {}, role) ?? toSameOriginPath(notification.deepLink);
