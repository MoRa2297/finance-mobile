import { act, renderHook, waitFor } from '@testing-library/react-native';

import { AppProviders } from '@/test/app-providers';
import { installFakeApi } from '@/test/fake-api';
import { useUpdateTransaction } from './transaction.mutations';
import { useTransactions } from './transaction.queries';

describe('useUpdateTransaction', () => {
  it('takes the transaction out of the month that it leaves', async () => {
    let januaryTransactions = [{ id: 5 }];
    installFakeApi(({ method }) => {
      if (method === 'put') {
        januaryTransactions = [];
        return { id: 5 };
      }
      return { data: januaryTransactions, meta: { totalPages: 1 } };
    });
    const { result } = renderHook(
      () => ({
        january: useTransactions({ month: 1, year: 2026 }),
        update: useUpdateTransaction(),
      }),
      { wrapper: AppProviders },
    );
    await waitFor(() =>
      expect(result.current.january.data?.transactions).toHaveLength(1),
    );

    await act(async () => {
      await result.current.update.mutateAsync({
        id: 5,
        payload: { date: '2026-02-10T00:00:00.000Z' },
      });
    });

    await waitFor(() =>
      expect(result.current.january.data?.transactions).toEqual([]),
    );
  });
});
