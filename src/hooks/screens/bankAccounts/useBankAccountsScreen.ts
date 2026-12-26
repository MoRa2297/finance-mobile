import { useState, useCallback, useMemo } from 'react';
import { useRouter } from 'expo-router';
import { useActionSheet } from '@expo/react-native-action-sheet';
import { useTranslation } from 'react-i18next';
import { Dayjs } from 'dayjs';

import { useBankAccounts } from '@/stores/bank-account/bank-account.queries';
import { useDeleteBankAccount } from '@/stores/bank-account/bank-account.mutations';
import { useTransactions } from '@/stores/transaction/transaction.queries';
import { useActionSheetStyles } from '@/hooks';
import { useUIStore } from '@/stores';
import { BankAccount } from '@/types';
import { calculateBalance } from '@/utils/balance';
import { getLoadState, refetchMissing } from '@/utils/load-state';
import { MonthItem } from '@components/screens/home';
import { filterTransactionsByMonth } from '@components/screens/home/BalanceSummary/BalanceSummary.helpers';

export const useBankAccountsScreen = () => {
  const { t } = useTranslation(['bankAccountPage', 'common']);
  const router = useRouter();
  const { showActionSheetWithOptions } = useActionSheet();
  const actionSheetStyles = useActionSheetStyles();
  const bottomTabHeight = useUIStore(state => state.bottomTabHeight);

  const [selectedDate, setSelectedDate] = useState<Dayjs | null>(null);
  const [alertVisible, setAlertVisible] = useState(false);
  const [accountToDelete, setAccountToDelete] = useState<BankAccount | null>(
    null,
  );

  const bankAccountsQuery = useBankAccounts();
  const { data: bankAccounts = [] } = bankAccountsQuery;
  const { mutateAsync: deleteBankAccount } = useDeleteBankAccount();

  const allTransactionsQuery = useTransactions({});
  const { data: allTransactionData } = allTransactionsQuery;
  const allTransactions = allTransactionData?.transactions ?? [];

  const balanceQueries = [bankAccountsQuery, allTransactionsQuery];
  const loadState = getLoadState(balanceQueries);

  const totResidue = useMemo(
    () =>
      calculateBalance({
        accounts: bankAccounts,
        transactions: allTransactions,
        upToMonth: selectedDate,
      }),
    [bankAccounts, allTransactions, selectedDate],
  );

  const totSpent = useMemo(
    () =>
      filterTransactionsByMonth(allTransactions, selectedDate)
        .filter(t => t.type === 'EXPENSE')
        .reduce((sum, t) => sum + t.amount, 0),
    [allTransactions, selectedDate],
  );

  const keyExtractor = useCallback(
    (item: BankAccount) => item.id.toString(),
    [],
  );

  const listContentStyle = useMemo(
    () => ({ paddingBottom: bottomTabHeight }),
    [bottomTabHeight],
  );

  const handleRetryLoad = () => refetchMissing(balanceQueries);

  const handleSelectMonth = useCallback((month: MonthItem) => {
    setSelectedDate(month.date);
  }, []);

  const handleAccountPress = useCallback(
    (account: BankAccount) => {
      router.push({
        pathname: '/(auth)/bank-accounts/bank-account-detail',
        params: { id: account.id },
      });
    },
    [router],
  );

  const handleOptionsPress = useCallback(
    (account: BankAccount) => {
      showActionSheetWithOptions(
        {
          options: [t('common:edit'), t('common:delete'), t('common:cancel')],
          cancelButtonIndex: 2,
          destructiveButtonIndex: 1,
          ...actionSheetStyles,
        },
        selectedIndex => {
          if (selectedIndex === 0) {
            router.push({
              pathname: '/(auth)/bank-accounts/bank-account-form',
              params: { id: account.id },
            });
          } else if (selectedIndex === 1) {
            setAccountToDelete(account);
            setAlertVisible(true);
          }
        },
      );
    },
    [t, showActionSheetWithOptions, router, actionSheetStyles],
  );

  const handleAddAccount = useCallback(() => {
    showActionSheetWithOptions(
      {
        options: [
          t('bankAccountPage:bankAccountActionSheet.createBankAccount'),
          t('common:cancel'),
        ],
        cancelButtonIndex: 1,
        ...actionSheetStyles,
      },
      selectedIndex => {
        if (selectedIndex === 0) {
          router.push('/(auth)/bank-accounts/bank-account-form');
        }
      },
    );
  }, [t, showActionSheetWithOptions, router, actionSheetStyles]);

  const handleDeleteConfirm = useCallback(async () => {
    if (!accountToDelete) return;
    await deleteBankAccount(accountToDelete.id);
    setAccountToDelete(null);
    setAlertVisible(false);
  }, [accountToDelete, deleteBankAccount]);

  const handleDeleteCancel = useCallback(() => {
    setAccountToDelete(null);
    setAlertVisible(false);
  }, []);

  return {
    bankAccounts,
    allTransactions,
    loadState,
    totSpent,
    totResidue,
    alertVisible,
    keyExtractor,
    listContentStyle,
    handleRetryLoad,
    handleSelectMonth,
    handleAccountPress,
    handleOptionsPress,
    handleAddAccount,
    handleDeleteConfirm,
    handleDeleteCancel,
  };
};
