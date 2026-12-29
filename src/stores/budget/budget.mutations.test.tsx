import { onlineManager } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react-native';

import { useDeleteBankAccount } from '@/stores/bank-account';
import { useDeleteCard } from '@/stores/card';
import {
  useCategories,
  useDeleteCategory,
  useUpdateCategory,
} from '@/stores/category';
import {
  useCreateTransaction,
  useDeleteTransaction,
  useUpdateTransaction,
} from '@/stores/transaction';
import { AppProviders } from '@/test/app-providers';
import { FakeApiFailure, holdAnswer, installFakeApi } from '@/test/fake-api';
import {
  useCreateBudget,
  useDeleteBudget,
  useUpdateBudget,
} from './budget.mutations';
import { useBudgets } from './budget.queries';

const BUDGET_WRITES = [
  {
    write: 'a creation',
    useWrite: () => {
      const { mutateAsync } = useCreateBudget();
      return () => mutateAsync({ categoryId: 3, amount: 10 });
    },
  },
  {
    write: 'a change of the amount',
    useWrite: () => {
      const { mutateAsync } = useUpdateBudget();
      return () => mutateAsync({ id: 5, payload: { amount: 10 } });
    },
  },
  {
    write: 'a deletion',
    useWrite: () => {
      const { mutateAsync } = useDeleteBudget();
      return () => mutateAsync(5);
    },
  },
];

const EXPENSE = {
  amount: 10,
  date: '2026-03-15T00:00:00.000Z',
  description: 'Bread',
  note: '',
  recurrent: false,
  type: 'EXPENSE' as const,
};

const WRITES_ELSEWHERE = [
  {
    write: 'a new expense',
    useWrite: () => {
      const { mutateAsync } = useCreateTransaction();
      return () => mutateAsync(EXPENSE);
    },
  },
  {
    write: 'a changed expense',
    useWrite: () => {
      const { mutateAsync } = useUpdateTransaction();
      return () => mutateAsync({ id: 1, payload: { amount: 20 } });
    },
  },
  {
    write: 'a deleted expense',
    useWrite: () => {
      const { mutateAsync } = useDeleteTransaction();
      return () => mutateAsync(1);
    },
  },
  {
    write: 'an edited category',
    useWrite: () => {
      const { mutateAsync } = useUpdateCategory();
      return () =>
        mutateAsync({
          id: 3,
          payload: { name: 'Food', colorId: 1, iconId: 1, type: 'EXPENSE' },
        });
    },
  },
  {
    write: 'a deleted category',
    useWrite: () => {
      const { mutateAsync } = useDeleteCategory();
      return () => mutateAsync(3);
    },
  },
  {
    write: 'a deleted account',
    useWrite: () => {
      const { mutateAsync } = useDeleteBankAccount();
      return () => mutateAsync(1);
    },
  },
  {
    write: 'a deleted card',
    useWrite: () => {
      const { mutateAsync } = useDeleteCard();
      return () => mutateAsync(1);
    },
  },
];

const renderMonthsWith = (useWrite: () => () => Promise<unknown>) =>
  renderHook(
    () => ({
      march: useBudgets('2026-03'),
      april: useBudgets('2026-04'),
      send: useWrite(),
    }),
    { wrapper: AppProviders },
  );

afterEach(() => onlineManager.setOnline(true));

describe('a month that is still at its first reading', () => {
  it('does not keep the old answer after a creation', async () => {
    const { waitForRelease, release } = holdAnswer();
    let isFirstReading = true;
    installFakeApi(async ({ method }) => {
      if (method !== 'get') return undefined;
      if (!isFirstReading) return [{ id: 5 }];
      await waitForRelease();
      return [];
    });
    const { result } = renderMonthsWith(BUDGET_WRITES[0].useWrite);
    await act(async () => undefined);
    isFirstReading = false;

    await act(async () => {
      result.current.send();
    });
    await release();

    await waitFor(() => expect(result.current.april.data).toEqual([{ id: 5 }]));
  });
});

describe('the months that the app already read', () => {
  it.each([...BUDGET_WRITES, ...WRITES_ELSEWHERE])(
    'are read again after $write',
    async ({ useWrite }) => {
      let spent = 0;
      installFakeApi(({ method }) => {
        if (method === 'get') return [{ id: 5, spent }];
        spent = 10;
        return { id: 1 };
      });
      const { result } = renderMonthsWith(useWrite);
      await waitFor(() => {
        expect(result.current.march.data).toEqual([{ id: 5, spent: 0 }]);
        expect(result.current.april.data).toEqual([{ id: 5, spent: 0 }]);
      });

      await act(async () => {
        await result.current.send();
      });

      await waitFor(() => {
        expect(result.current.march.data).toEqual([{ id: 5, spent: 10 }]);
        expect(result.current.april.data).toEqual([{ id: 5, spent: 10 }]);
      });
    },
  );

  it.each(BUDGET_WRITES)(
    'are read again after $write that the API refuses',
    async ({ useWrite }) => {
      let budgets = [{ id: 5 }];
      installFakeApi(({ method }) => {
        if (method === 'get') return budgets;
        throw new FakeApiFailure(404);
      });
      const { result } = renderMonthsWith(useWrite);
      await waitFor(() =>
        expect(result.current.march.data).toEqual([{ id: 5 }]),
      );
      budgets = [];

      await act(async () => {
        await expect(result.current.send()).rejects.toBeDefined();
      });

      await waitFor(() => expect(result.current.march.data).toEqual([]));
    },
  );
});

describe('useCreateBudget', () => {
  it('takes away a category that no longer exists on the server', async () => {
    let categories = [{ id: 3 }];
    installFakeApi(({ method }) => {
      if (method === 'post') throw new FakeApiFailure(404);
      return categories;
    });
    const { result } = renderHook(
      () => ({ categories: useCategories(), createBudget: useCreateBudget() }),
      { wrapper: AppProviders },
    );
    await waitFor(() =>
      expect(result.current.categories.data).toEqual([{ id: 3 }]),
    );
    categories = [];

    act(() => result.current.createBudget.mutate({ categoryId: 3, amount: 1 }));

    await waitFor(() => expect(result.current.categories.data).toEqual([]));
  });
});

describe('without a network', () => {
  it.each(BUDGET_WRITES)('$write fails immediately', async ({ useWrite }) => {
    onlineManager.setOnline(false);
    installFakeApi(() => {
      throw new Error('No network');
    });
    const { result } = renderHook(useWrite, { wrapper: AppProviders });

    await act(async () => {
      await expect(result.current()).rejects.toBeDefined();
    });
  });
});
