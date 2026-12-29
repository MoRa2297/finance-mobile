import { useState } from 'react';
import { useLocalSearchParams } from 'expo-router';

import { useBudgets } from '@/stores/budget';
import type { IBudget } from '@/types';
import { getCurrentMonth, isCalendarMonth } from '@/utils/date';
import { getLoadFailureAdviceKey } from '@/utils/failure-advice-key';
import {
  getLoadStateWithoutNotFound,
  isShowingOldData,
} from '@/utils/load-state';
import type { TLoadState } from '@/utils/load-state';

// A budget deleted elsewhere leaves the list after a failed save. The form must
// stay, with what the person wrote.
const useFirstLoadedBudget = ({
  id,
  listedBudget,
}: {
  id: string;
  listedBudget: IBudget | undefined;
}): IBudget | undefined => {
  const [firstLoadedBudget, setFirstLoadedBudget] = useState(listedBudget);
  if (String(firstLoadedBudget?.id) === id) return firstLoadedBudget;
  if (listedBudget) setFirstLoadedBudget(listedBudget);
  return listedBudget;
};

export const useEditBudgetScreen = () => {
  const { id, month } = useLocalSearchParams<{ id: string; month: string }>();
  // The API does not read a single budget.
  const budgetsQuery = useBudgets(
    isCalendarMonth(month) ? month : getCurrentMonth(),
  );
  const listedBudget = budgetsQuery.data?.find(
    budget => String(budget.id) === id,
  );

  const budget = useFirstLoadedBudget({ id, listedBudget });

  const getBudgetLoadState = (): TLoadState => {
    if (budget) return 'ready';
    if (budgetsQuery.isRefetching) return 'loading';
    if (isShowingOldData(budgetsQuery)) return 'error';
    const listState = getLoadStateWithoutNotFound([budgetsQuery]);
    return listState === 'ready' ? 'notFound' : listState;
  };

  const handleRetry = () => budgetsQuery.refetch();

  return {
    budget,
    loadState: getBudgetLoadState(),
    loadFailureAdviceKey: getLoadFailureAdviceKey(budgetsQuery),
    handleRetry,
  };
};
