import { act } from '@testing-library/react-native';

import BudgetScreen from '@/app/(auth)/(tabs)/budget';
import EditBudgetScreen from '@/app/(auth)/budgets/edit-budget';
import NewBudgetScreen from '@/app/(auth)/budgets/new-budget';
import { budgetKeys } from '@/stores/budget/budget.keys';
import type { Category, IBudget } from '@/types';
import { testQueryClient } from './app-providers';
import { buildCategory } from './build-category';
import { FakeApiFailure, installFakeApi } from './fake-api';
import type { IFakeRequest } from './fake-api';
import { renderApp } from './render-app';

const TODAY = '2026-03-15T12:00:00';

export const buildBudget = (overrides: Partial<IBudget>): IBudget => ({
  id: 1,
  amount: 200,
  spent: 120,
  remaining: 80,
  category: buildCategory({ id: 1, name: 'Food' }),
  ...overrides,
});

/** Answers with the budgets of each month. `beforeAnswer` can fail, or wait. */
export const serveBudgetsByMonth = (
  budgetsByMonth: Record<string, IBudget[]>,
  beforeAnswer: (request: IFakeRequest) => unknown = () => undefined,
) =>
  installFakeApi(async request => {
    await beforeAnswer(request);
    if (request.url !== '/budgets') throw new FakeApiFailure(404);
    return budgetsByMonth[String(request.params?.month)] ?? [];
  });

interface ISavedData {
  budgets: IBudget[];
  categories: Category[];
}

/**
 * Keeps the budgets as the API does, the same ones in each month.
 * `beforeAnswer` can fail, wait, or change what is saved.
 */
export const serveEditableBudgets = (
  { budgets, categories }: ISavedData,
  beforeAnswer: (request: IFakeRequest, saved: ISavedData) => unknown = () =>
    undefined,
) => {
  const saved: ISavedData = { budgets, categories };

  const createBudget = (body: { categoryId: number; amount: number }) => {
    const { categoryId, amount } = body;
    const category = saved.categories.find(({ id }) => id === categoryId);
    if (!category) throw new FakeApiFailure(404);
    if (saved.budgets.some(budget => budget.category.id === categoryId)) {
      throw new FakeApiFailure(409);
    }
    const id = saved.budgets.length + 100;
    saved.budgets = [
      ...saved.budgets,
      buildBudget({ id, amount, spent: 0, remaining: amount, category }),
    ];
  };

  return installFakeApi(async request => {
    const { method, url, body } = request;
    await beforeAnswer(request, saved);
    if (url === '/categories') return saved.categories;
    if (url === '/budgets') {
      return method === 'get'
        ? saved.budgets
        : createBudget(body as Parameters<typeof createBudget>[0]);
    }

    const budget = saved.budgets.find(({ id }) => url === `/budgets/${id}`);
    if (!budget) throw new FakeApiFailure(404);
    const otherBudgets = saved.budgets.filter(({ id }) => id !== budget.id);
    saved.budgets =
      method === 'delete'
        ? otherBudgets
        : [...otherBudgets, Object.assign({}, budget, body)];
    return undefined;
  });
};

export const LIST_URL = '/budget';

export const readBudgetsAgain = () =>
  act(async () => {
    testQueryClient.invalidateQueries({ queryKey: budgetKeys.lists() });
  });

export const openBudgetScreenAt = (initialUrl: string) =>
  renderApp({
    screens: {
      '(auth)/(tabs)/budget': BudgetScreen,
      '(auth)/budgets/new-budget': NewBudgetScreen,
      '(auth)/budgets/edit-budget': EditBudgetScreen,
    },
    initialUrl,
    today: TODAY,
  });
