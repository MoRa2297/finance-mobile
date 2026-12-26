import { act, renderHook, waitFor } from '@testing-library/react-native';

import '@/i18n';
import { AppProviders } from '@/test/app-providers';
import { FakeApiFailure, getWrites, installFakeApi } from '@/test/fake-api';
import type { BankAccount } from '@/types';
import { useBankCardForm } from './useBankCardForm';

const mockRouteParams = { id: '5' };
jest.mock('expo-router', () => ({
  useLocalSearchParams: () => mockRouteParams,
  useRouter: () => ({ back: jest.fn() }),
}));

describe('useBankCardForm, on an existing card', () => {
  it('never creates a card, even when the record did not load', async () => {
    const requests = installFakeApi(({ method, url }) => {
      if (method === 'get' && url === '/cards/5') throw new FakeApiFailure(500);
      return method === 'get' ? [] : { id: 5, cardLimit: 1000 };
    });
    const { result } = renderHook(() => useBankCardForm(), {
      wrapper: AppProviders,
    });
    await waitFor(() => expect(result.current.loadState).toBe('error'));

    await act(async () => {
      await result.current.formik.setValues({
        name: 'Visa',
        cardLimit: '1000',
        monthExpiry: 1,
        yearExpiry: 2030,
        cardType: { id: 1, name: 'Visa', imageUrl: '' },
        bankAccount: { id: 1 } as BankAccount,
      });
    });
    await act(() => result.current.handleSubmit());

    await waitFor(() => expect(getWrites(requests)).toHaveLength(1));
    expect(getWrites(requests)[0]).toMatchObject({
      method: 'put',
      url: '/cards/5',
    });
  });
});
