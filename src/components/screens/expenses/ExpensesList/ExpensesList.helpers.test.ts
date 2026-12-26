import type { Transaction } from '@/types';
import { groupByDate } from './ExpensesList.helpers';

describe('groupByDate', () => {
  it('keeps the day that the API sends, in a time zone behind UTC', () => {
    const transaction = { date: '2026-01-15T00:00:00.000Z' } as Transaction;

    expect(groupByDate([transaction])).toEqual([
      { title: '15-01-2026', data: [transaction] },
    ]);
  });
});
