import { http } from '@/lib/api/http';
import type {
  ConfigurePaymentReceivingAccountRequestDto,
  PaymentReceivingAccountResponseDto,
} from '../types/payment-account.dto';

export const paymentAccountApi = {
  getReceivingAccount: (): Promise<PaymentReceivingAccountResponseDto | null> =>
    http.get<PaymentReceivingAccountResponseDto | null>('/payments/receiving-account'),

  configureReceivingAccount: (
    payload: ConfigurePaymentReceivingAccountRequestDto,
  ): Promise<PaymentReceivingAccountResponseDto> =>
    http.put<PaymentReceivingAccountResponseDto>('/payments/receiving-account', payload),
};
