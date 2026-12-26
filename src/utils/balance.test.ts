import dayjs from 'dayjs';

import type { Transaction, TransferDetail } from '@/types';
import { calculateBalance } from './balance';

const CHECKING = { id: 1, startingBalance: 1000 };
const SAVINGS = { id: 2, startingBalance: 500 };

const buildTransaction = (
  overrides: Partial<Transaction> = {},
): Transaction => ({
  id: 1,
  userId: 1,
  bankAccountId: CHECKING.id,
  cardAccountId: null,
  categoryId: null,
  recurringRuleId: null,
  transferDetailId: null,
  amount: 100,
  date: '2026-01-15T00:00:00.000Z',
  description: '',
  recurrent: false,
  note: '',
  type: 'EXPENSE',
  category: null,
  bankAccount: null,
  card: null,
  transferDetail: null,
  recurringRule: null,
  ...overrides,
});

const buildTransfer = (): Transaction[] => {
  const transferDetail = {
    id: 9,
    fromAccountId: CHECKING.id,
    toAccountId: SAVINGS.id,
  } as TransferDetail;
  const row = { type: 'TRANSFER', amount: 200, transferDetail } as const;
  return [
    buildTransaction({ ...row, id: 1, bankAccountId: CHECKING.id }),
    buildTransaction({ ...row, id: 2, bankAccountId: SAVINGS.id }),
  ];
};

describe('calculateBalance', () => {
  it('adds the income and subtracts the expenses of the account', () => {
    const transactions = [
      buildTransaction({ type: 'INCOME', amount: 300 }),
      buildTransaction({ type: 'EXPENSE', amount: 50 }),
      buildTransaction({ bankAccountId: SAVINGS.id, amount: 400 }),
    ];

    expect(
      calculateBalance({ accounts: [CHECKING], transactions, upToMonth: null }),
    ).toBe(1250);
  });

  it('moves a transfer from one account to the other', () => {
    const transactions = buildTransfer();

    expect(
      calculateBalance({ accounts: [CHECKING], transactions, upToMonth: null }),
    ).toBe(800);
    expect(
      calculateBalance({ accounts: [SAVINGS], transactions, upToMonth: null }),
    ).toBe(700);
  });

  it('keeps the total of all the accounts equal after a transfer', () => {
    expect(
      calculateBalance({
        accounts: [CHECKING, SAVINGS],
        transactions: buildTransfer(),
        upToMonth: null,
      }),
    ).toBe(1500);
  });

  it('counts the last day of the month and not the first day of the next', () => {
    const transactions = [
      buildTransaction({ date: '2026-01-31T00:00:00.000Z', amount: 10 }),
      buildTransaction({ date: '2026-02-01T00:00:00.000Z', amount: 500 }),
    ];

    expect(
      calculateBalance({
        accounts: [CHECKING],
        transactions,
        upToMonth: dayjs('2026-01-10'),
      }),
    ).toBe(990);
  });
});
