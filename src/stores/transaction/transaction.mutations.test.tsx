import { act, renderHook, waitFor } from '@testing-library/react-native';

import { useRecurringRules } from '@/stores/recurring';
import { AppProviders } from '@/test/app-providers';
import { installFakeApi } from '@/test/fake-api';
import {
  useCreateTransaction,
  useCreateTransfer,
  useUpdateTransaction,
} from './transaction.mutations';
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

describe('a new recurring rule', () => {
  const payload = {
    amount: 10,
    date: '2026-01-15T00:00:00.000Z',
    description: 'Rent',
    note: '',
    recurrent: true,
    frequency: 'MONTHLY' as const,
  };

  it.each([
    {
      created: 'a transaction',
      useCreate: () => {
        const { mutateAsync } = useCreateTransaction();
        return () => mutateAsync({ ...payload, type: 'EXPENSE' });
      },
    },
    {
      created: 'a transfer',
      useCreate: () => {
        const { mutateAsync } = useCreateTransfer();
        return () =>
          mutateAsync({ ...payload, fromAccountId: 1, toAccountId: 2 });
      },
    },
  ])('appears in the list after $created creates it', async ({ useCreate }) => {
    let rules: { id: number }[] = [];
    installFakeApi(({ method }) => {
      if (method === 'post') {
        rules = [{ id: 5 }];
        return { id: 1 };
      }
      return { data: rules, meta: { total: rules.length } };
    });
    const { result } = renderHook(
      () => ({
        list: useRecurringRules({ isActive: true }),
        create: useCreate(),
      }),
      { wrapper: AppProviders },
    );
    await waitFor(() => expect(result.current.list.data?.rules).toEqual([]));

    await act(async () => {
      await result.current.create();
    });

    await waitFor(() =>
      expect(result.current.list.data?.rules).toHaveLength(1),
    );
  });
});
