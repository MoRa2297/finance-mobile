import { installFakeApi } from '@/test/fake-api';
import transactionService from './transaction.service';

describe('transactionService', () => {
  it('reads every page of the list, with the filters', async () => {
    const pages = [[{ id: 1 }, { id: 2 }], [{ id: 3 }], [{ id: 4 }]];
    const requests = installFakeApi(({ params }) => ({
      data: pages[Number(params?.page) - 1],
      meta: { totalPages: pages.length },
    }));

    const transactions = await transactionService.getTransactions({
      bankAccountId: 7,
    });

    expect(transactions.map(({ id }) => id)).toEqual([1, 2, 3, 4]);
    expect(requests.map(({ params }) => params)).toEqual([
      { bankAccountId: 7, page: 1, limit: 100 },
      { bankAccountId: 7, page: 2, limit: 100 },
      { bankAccountId: 7, page: 3, limit: 100 },
    ]);
  });

  it('updates a transfer with PUT', async () => {
    const requests = installFakeApi(() => ({ id: 1 }));

    await transactionService.updateTransfer(42, {
      amount: 10,
      date: '2026-01-15T00:00:00.000Z',
      description: 'Savings',
      fromAccountId: 1,
      toAccountId: 2,
    });

    expect(requests).toHaveLength(1);
    expect(requests[0]).toMatchObject({
      method: 'put',
      url: '/transactions/transfer/42',
    });
  });
});
