import { useState } from 'react';
import { useFocusEffect, useRouter } from 'expo-router';

import { ROUTES } from '@/config/constants';
import { useUIStore } from '@/stores';
import { useBudgets, useRefetchOldBudgets } from '@/stores/budget';
import type { IBudget } from '@/types';
import { getCurrentMonth, toCalendarMonth } from '@/utils/date';
import { getLoadFailureAdviceKey } from '@/utils/failure-advice-key';
import { getListLoadState, isShowingOldData } from '@/utils/load-state';
import type { SwipePickerMonth } from '@components/ui/MonthSwipePicker';

export const useBudgetsScreen = () => {
  const router = useRouter();
  const isMoneyVisible = useUIStore(state => state.moneyIsVisible);
  const [selectedMonth, setSelectedMonth] = useState(getCurrentMonth);
  const budgetsQuery = useBudgets(selectedMonth);
  useFocusEffect(useRefetchOldBudgets());
  const budgets = budgetsQuery.data ?? [];
  const isEmpty = budgets.length === 0;
  const loadState = getListLoadState({ query: budgetsQuery, isEmpty });
  const isListOutdated = isShowingOldData(budgetsQuery);
  const loadFailureAdviceKey = getLoadFailureAdviceKey(budgetsQuery);

  const handleSelectMonth = ({ date }: SwipePickerMonth) =>
    setSelectedMonth(toCalendarMonth(date));
  const handleRetry = () => budgetsQuery.refetch();

  // Two fast taps open one page with `navigate`, and two with `push`.
  const handleOpenNewBudget = () => router.navigate(ROUTES.NEW_BUDGET);
  const handleOpenBudget = ({ id }: IBudget) =>
    router.navigate({
      pathname: ROUTES.EDIT_BUDGET,
      params: { id, month: selectedMonth },
    });

  return {
    budgets,
    isMoneyVisible,
    loadState,
    isListOutdated,
    loadFailureAdviceKey,
    isRefetching: budgetsQuery.isRefetching,
    handleSelectMonth,
    handleRetry,
    handleOpenNewBudget,
    handleOpenBudget,
  };
};
