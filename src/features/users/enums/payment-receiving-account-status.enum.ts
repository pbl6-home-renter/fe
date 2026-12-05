export const PaymentReceivingAccountStatus = {
  ACTIVE: 'active',
} as const;

export type PaymentReceivingAccountStatus =
  (typeof PaymentReceivingAccountStatus)[keyof typeof PaymentReceivingAccountStatus];
