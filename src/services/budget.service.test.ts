import { installFakeApi } from '@/test/fake-api';
import budgetService from './budget.service';

describe('budgetService', () => {
  it('reads the budgets of the given month', async () => {
    const requests = installFakeApi(() => [{ id: 2 }, { id: 1 }]);

    const budgets = await budgetService.getBudgets('2026-03');

    expect(budgets.map(({ id }) => id)).toEqual([2, 1]);
    expect(requests).toEqual([
      {
        method: 'get',
        url: '/budgets',
        params: { month: '2026-03' },
        body: undefined,
      },
    ]);
  });

  it.each([
    {
      write: 'a creation',
      send: () => budgetService.createBudget({ categoryId: 3, amount: 12.5 }),
      expectedRequest: {
        method: 'post',
        url: '/budgets',
        body: { categoryId: 3, amount: 12.5 },
      },
    },
    {
      write: 'a change of the amount',
      send: () => budgetService.updateBudget(5, { amount: 12.5 }),
      expectedRequest: {
        method: 'put',
        url: '/budgets/5',
        body: { amount: 12.5 },
      },
    },
    {
      write: 'a deletion',
      send: () => budgetService.deleteBudget(5),
      expectedRequest: { method: 'delete', url: '/budgets/5', body: undefined },
    },
  ])('sends $write as the API asks', async ({ send, expectedRequest }) => {
    const requests = installFakeApi(() => undefined);

    await send();

    expect(requests).toEqual([expectedRequest]);
  });
});
