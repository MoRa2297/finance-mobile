import type { Dayjs } from 'dayjs';
import type { BankAccount, Transaction } from '@/types';
import { toCalendarMonth } from './date';

interface IBalanceInput {
  accounts: Pick<BankAccount, 'id' | 'startingBalance'>[];
  transactions: Transaction[];
  upToMonth: Dayjs | null;
}

const getSignedAmount = ({
  type,
  amount,
  bankAccountId,
  transferDetail,
}: Transaction): number => {
  switch (type) {
    case 'INCOME':
      return amount;
    case 'EXPENSE':
      return -amount;
    case 'TRANSFER':
      if (!transferDetail) return 0;
      return bankAccountId === transferDetail.fromAccountId ? -amount : amount;
  }
};

// The API sends a calendar day as midnight UTC: comparing the text keeps the
// day the same in every time zone.
const isWithinMonth = (date: string, upToMonth: Dayjs): boolean =>
  date.slice(0, 7) <= toCalendarMonth(upToMonth);

export const calculateBalance = ({
  accounts,
  transactions,
  upToMonth,
}: IBalanceInput): number => {
  const accountIds = new Set(accounts.map(account => account.id));
  const startingBalance = accounts.reduce(
    (sum, account) => sum + account.startingBalance,
    0,
  );

  return transactions
    .filter(
      ({ bankAccountId, date }) =>
        bankAccountId !== null &&
        accountIds.has(bankAccountId) &&
        (upToMonth === null || isWithinMonth(date, upToMonth)),
    )
    .reduce(
      (sum, transaction) => sum + getSignedAmount(transaction),
      startingBalance,
    );
};
