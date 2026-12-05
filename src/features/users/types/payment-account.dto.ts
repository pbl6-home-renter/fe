import type { PaymentReceivingAccountStatus } from '../enums/payment-receiving-account-status.enum';

export interface PaymentReceivingAccountResponseDto {
  id: string;
  bankCode: string;
  accountNumber: string;
  accountName: string;
  status: PaymentReceivingAccountStatus;
}

export interface ConfigurePaymentReceivingAccountRequestDto {
  bankCode: string;
  accountNumber: string;
}
