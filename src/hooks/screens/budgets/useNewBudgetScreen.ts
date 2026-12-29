import { useState } from 'react';

import { useBudgets } from '@/stores/budget';
import { useCategories } from '@/stores/category';
import { getCurrentMonth } from '@/utils/date';
import { getLoadFailureAdviceKey } from '@/utils/failure-advice-key';
import {
  findStoppedQuery,
  getLoadStateWithoutNotFound,
  isShowingOldData,
  refetchMissing,
} from '@/utils/load-state';

export const useNewBudgetScreen = () => {
  const categoriesQuery = useCategories();
  // A budget has no month, so the list of any month has all of them.
  // It must not change at midnight, or the loading would replace the form.
  const [month] = useState(getCurrentMonth);
  const budgetsQuery = useBudgets(month);

  const queries = [categoriesQuery, budgetsQuery];
  const stoppedQuery = findStoppedQuery(queries);
  const loadFailureAdviceKey =
    stoppedQuery && getLoadFailureAdviceKey(stoppedQuery);
  const categoryIdsWithBudget = (budgetsQuery.data ?? []).map(
    ({ category }) => category.id,
  );

  const handleRetry = () => refetchMissing(queries);

  return {
    loadState: getLoadStateWithoutNotFound(queries),
    loadFailureAdviceKey,
    categories: categoriesQuery.data ?? [],
    categoryIdsWithBudget,
    isReadingAgain: queries.some(({ isRefetching }) => isRefetching),
    hasOldData: queries.some(isShowingOldData),
    handleRetry,
  };
};
