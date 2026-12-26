import { useMemo } from 'react';
import { BankAccount, Transaction } from '@/types';
import { calculateBalance } from '@/utils/balance';

export const useBankAccountCard = (
  bankAccount: BankAccount,
  allTransactions: Transaction[] = [],
) => {
  const imageUrl = bankAccount.bankType?.imageUrl ?? null;

  const currentBalance = useMemo(
    () =>
      calculateBalance({
        accounts: [bankAccount],
        transactions: allTransactions,
        upToMonth: null,
      }),
    [bankAccount, allTransactions],
  );

  return {
    bankType: bankAccount.bankType,
    currentBalance,
    imageUrl,
  };
};
