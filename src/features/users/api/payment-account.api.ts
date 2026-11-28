import { http } from '@/lib/api/http';

export interface PaymentAccountDto {
  id: string;
  bankCode: string;
  accountNumber: string;
  accountName: string;
  active: boolean;
}

export const paymentAccountApi = {
  get: (): Promise<PaymentAccountDto | null> => http.get('/payments/receiving-account'),
  configure: (payload: { bankCode: string; accountNumber: string }): Promise<PaymentAccountDto> =>
    http.put('/payments/receiving-account', payload),
};
