import type { Dayjs } from 'dayjs';
import { BankAccount, Transaction } from '@/types';
import { calculateBalance } from '@/utils/balance';
import { toCalendarMonth } from '@/utils/date';

export interface BalanceData {
  totalIncome: number;
  totalExpense: number;
  totalResidue: number;
}

export const DEFAULT_BALANCE: BalanceData = {
  totalIncome: 0,
  totalExpense: 0,
  totalResidue: 0,
};

export const filterTransactionsByMonth = (
  transactions: Transaction[],
  selectedDate: Dayjs | null,
): Transaction[] => {
  if (!selectedDate) return transactions;

  const month = toCalendarMonth(selectedDate);
  return transactions.filter(({ date }) => date.startsWith(month));
};

export const buildBalanceSummary = (
  allTransactions: Transaction[],
  monthTransactions: Transaction[],
  bankAccounts: BankAccount[],
  selectedDate: Dayjs | null,
): BalanceData => {
  if (!allTransactions || !bankAccounts) return DEFAULT_BALANCE;

  // Income and expense for selected month only
  const totalIncome = monthTransactions
    .filter(t => t.type === 'INCOME')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalExpense = monthTransactions
    .filter(t => t.type === 'EXPENSE')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalResidue = calculateBalance({
    accounts: bankAccounts,
    transactions: allTransactions,
    upToMonth: selectedDate,
  });

  return { totalIncome, totalExpense, totalResidue };
};
