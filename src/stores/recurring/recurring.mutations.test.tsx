import { onlineManager } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react-native';

import {
  useDeleteBankAccount,
  useUpdateBankAccount,
} from '@/stores/bank-account/bank-account.mutations';
import { useDeleteCard, useUpdateCard } from '@/stores/card/card.mutations';
import {
  useDeleteCategory,
  useUpdateCategory,
} from '@/stores/category/category.mutations';
import { AppProviders } from '@/test/app-providers';
import { FakeApiFailure, installFakeApi } from '@/test/fake-api';
import {
  useDeleteRecurringRule,
  useUpdateRecurringRule,
} from './recurring.mutations';
import { useRecurringRule, useRecurringRules } from './recurring.queries';

const RULE_ID = 5;

const toPage = <TRule,>(rules: TRule[]) => ({
  data: rules,
  meta: { total: rules.length },
});

const renderListWithDelete = () =>
  renderHook(
    () => ({
      list: useRecurringRules({ isActive: true }),
      deleteRule: useDeleteRecurringRule(),
    }),
    { wrapper: AppProviders },
  );

afterEach(() => onlineManager.setOnline(true));

describe('useUpdateRecurringRule', () => {
  it('moves a rule to the paused list when it is paused', async () => {
    const rule = { id: RULE_ID, isActive: true };
    installFakeApi(({ method, params, body }) => {
      if (method === 'put') return Object.assign(rule, body);
      return toPage(
        [rule].filter(({ isActive }) => isActive === params?.isActive),
      );
    });
    const { result } = renderHook(
      () => ({
        activeRules: useRecurringRules({ isActive: true }),
        pausedRules: useRecurringRules({ isActive: false }),
        updateRule: useUpdateRecurringRule(),
      }),
      { wrapper: AppProviders },
    );
    await waitFor(() => {
      expect(result.current.activeRules.data?.rules).toHaveLength(1);
      expect(result.current.pausedRules.data?.rules).toEqual([]);
    });

    await act(async () => {
      await result.current.updateRule.mutateAsync({
        id: RULE_ID,
        payload: { isActive: false },
      });
    });

    await waitFor(() => {
      expect(result.current.activeRules.data?.rules).toEqual([]);
      expect(result.current.pausedRules.data?.rules).toHaveLength(1);
    });
  });
});

describe('useDeleteRecurringRule', () => {
  it('takes the deleted rule out of the list', async () => {
    let rules = [{ id: RULE_ID }];
    installFakeApi(({ method }) => {
      if (method === 'delete') rules = [];
      return toPage(rules);
    });
    const { result } = renderListWithDelete();
    await waitFor(() =>
      expect(result.current.list.data?.rules).toHaveLength(1),
    );

    act(() => result.current.deleteRule.mutate(RULE_ID));

    await waitFor(() => expect(result.current.list.data?.rules).toEqual([]));
  });

  it('takes out of the list a rule that no longer exists on the server', async () => {
    let rules = [{ id: RULE_ID }];
    installFakeApi(({ method }) => {
      if (method === 'delete') throw new FakeApiFailure(404);
      return toPage(rules);
    });
    const { result } = renderListWithDelete();
    await waitFor(() =>
      expect(result.current.list.data?.rules).toHaveLength(1),
    );
    rules = [];

    act(() => result.current.deleteRule.mutate(RULE_ID));

    await waitFor(() => expect(result.current.list.data?.rules).toEqual([]));
    expect(result.current.deleteRule.isError).toBe(true);
  });

  it('does not open a deleted rule again with its old data', async () => {
    let isDeleted = false;
    installFakeApi(({ method }) => {
      if (method === 'delete') isDeleted = true;
      else if (isDeleted) throw new FakeApiFailure(404);
      return { id: RULE_ID };
    });
    const openRule = () =>
      renderHook(
        () => ({
          detail: useRecurringRule(RULE_ID),
          deleteRule: useDeleteRecurringRule(),
        }),
        { wrapper: AppProviders },
      );
    const { result, unmount } = openRule();
    await waitFor(() => expect(result.current.detail.data?.id).toBe(RULE_ID));
    await act(async () => {
      await result.current.deleteRule.mutateAsync(RULE_ID);
    });
    unmount();
    // The library drops an unused detail with a timer.
    await new Promise(resolve => setTimeout(resolve, 0));

    const { result: reopened } = openRule();

    await waitFor(() => expect(reopened.current.detail.isError).toBe(true));
    expect(reopened.current.detail.data).toBeUndefined();
  });
});

describe('without a network', () => {
  beforeEach(() => {
    onlineManager.setOnline(false);
    installFakeApi(() => {
      throw new Error('No network');
    });
  });

  it('fails an edit immediately', async () => {
    const { result } = renderHook(() => useUpdateRecurringRule(), {
      wrapper: AppProviders,
    });

    act(() =>
      result.current.mutate({ id: RULE_ID, payload: { isActive: false } }),
    );

    await waitFor(() => expect(result.current.isError).toBe(true));
  });

  it('fails a deletion immediately', async () => {
    const { result } = renderHook(() => useDeleteRecurringRule(), {
      wrapper: AppProviders,
    });

    act(() => result.current.mutate(RULE_ID));

    await waitFor(() => expect(result.current.isError).toBe(true));
  });
});

describe('the list of rules', () => {
  const accountEdit = {
    name: 'New name',
    startingBalance: 0,
    colorId: 1,
    bankTypeId: 1,
    bankAccountTypeId: 1,
  };
  const cardEdit = {
    name: 'New name',
    cardLimit: 1000,
    monthExpiry: 1,
    yearExpiry: 2030,
  };
  const categoryEdit = {
    name: 'New name',
    colorId: 1,
    iconId: 1,
    type: 'EXPENSE' as const,
  };

  it.each([
    {
      change: 'an edited account',
      useChange: () => {
        const { mutateAsync } = useUpdateBankAccount();
        return () => mutateAsync({ id: 1, payload: accountEdit });
      },
    },
    {
      change: 'a deleted account',
      useChange: () => {
        const { mutateAsync } = useDeleteBankAccount();
        return () => mutateAsync(1);
      },
    },
    {
      change: 'an edited card',
      useChange: () => {
        const { mutateAsync } = useUpdateCard();
        return () => mutateAsync({ id: 1, payload: cardEdit });
      },
    },
    {
      change: 'a deleted card',
      useChange: () => {
        const { mutateAsync } = useDeleteCard();
        return () => mutateAsync(1);
      },
    },
    {
      change: 'an edited category',
      useChange: () => {
        const { mutateAsync } = useUpdateCategory();
        return () => mutateAsync({ id: 1, payload: categoryEdit });
      },
    },
    {
      change: 'a deleted category',
      useChange: () => {
        const { mutateAsync } = useDeleteCategory();
        return () => mutateAsync(1);
      },
    },
  ])('is read again after $change', async ({ useChange }) => {
    let rules = [{ id: RULE_ID, description: 'before the change' }];
    installFakeApi(({ method }) => {
      if (method === 'get') return toPage(rules);
      rules = [{ id: RULE_ID, description: 'after the change' }];
      return { id: 1 };
    });
    const { result } = renderHook(
      () => ({
        list: useRecurringRules({ isActive: true }),
        change: useChange(),
      }),
      { wrapper: AppProviders },
    );
    await waitFor(() =>
      expect(result.current.list.data?.rules[0]?.description).toBe(
        'before the change',
      ),
    );

    await act(async () => {
      await result.current.change();
    });

    await waitFor(() =>
      expect(result.current.list.data?.rules[0]?.description).toBe(
        'after the change',
      ),
    );
  });
});
