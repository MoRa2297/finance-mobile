import type { Transaction } from '@/types';
import { getExpenseCardData } from './ExpenseCard.helpers';

const buildTransaction = (overrides: object) =>
  ({ type: 'EXPENSE', category: null, ...overrides }) as Transaction;

describe('getExpenseCardData', () => {
  it('shows the icon of the category on an expense', () => {
    const transaction = buildTransaction({
      category: { name: 'Sport', categoryIcon: { iconName: 'heart-outline' } },
    });

    expect(getExpenseCardData(transaction).iconName).toBe('heart-outline');
  });

  it('writes "+" on an income, "-" on an expense and no sign on a transfer', () => {
    const getSign = (type: Transaction['type']) =>
      getExpenseCardData(buildTransaction({ type })).amountPrefix;

    expect({
      income: getSign('INCOME'),
      expense: getSign('EXPENSE'),
      transfer: getSign('TRANSFER'),
    }).toEqual({ income: '+', expense: '-', transfer: '' });
  });
});
