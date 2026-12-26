import { useMemo, useCallback } from 'react';
import dayjs from 'dayjs';

import { useAuthStore, useUIStore } from '@/stores';
import { useBankAccounts } from '@/stores/bank-account/bank-account.queries';
import { useTransactions } from '@/stores/transaction/transaction.queries';
import { buildBalanceSummary } from '@components/screens/home';
import { TransactionFilters } from '@/types';
import { getLoadState, refetchMissing } from '@/utils/load-state';

const CURRENT_MONTH = dayjs();

const MONTH_FILTERS: TransactionFilters = {
  month: CURRENT_MONTH.month() + 1,
  year: CURRENT_MONTH.year(),
};

export const useHomeScreen = () => {
  const user = useAuthStore(state => state.user);
  const moneyIsVisible = useUIStore(state => state.moneyIsVisible);
  const setMoneyIsVisible = useUIStore(state => state.setMoneyIsVisible);

  // ─── Queries ─────────────────────────────────────────────────────────────────

  const bankAccountsQuery = useBankAccounts();
  const allTransactionsQuery = useTransactions({});
  const monthTransactionsQuery = useTransactions(MONTH_FILTERS);
  const { data: bankAccounts = [] } = bankAccountsQuery;
  const { data: allTransactionData } = allTransactionsQuery;
  const { data: monthTransactionData } = monthTransactionsQuery;

  const balanceQueries = [
    bankAccountsQuery,
    allTransactionsQuery,
    monthTransactionsQuery,
  ];
  const loadState = getLoadState(balanceQueries);

  const allTransactions = allTransactionData?.transactions ?? [];
  const monthTransactions = monthTransactionData?.transactions ?? [];

  // ─── Derived ─────────────────────────────────────────────────────────────────

  const balance = useMemo(
    () =>
      buildBalanceSummary(
        allTransactions,
        monthTransactions,
        bankAccounts,
        CURRENT_MONTH,
      ),
    [allTransactions, monthTransactions, bankAccounts],
  );

  // ─── Handlers ────────────────────────────────────────────────────────────────

  const handleToggleMoneyVisibility = useCallback(() => {
    setMoneyIsVisible();
  }, [setMoneyIsVisible]);

  const handleRetryLoad = () => refetchMissing(balanceQueries);

  return {
    user,
    balance,
    loadState,
    handleRetryLoad,
    moneyIsVisible,
    handleToggleMoneyVisibility,
  };
};
