import { useCallback } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import budgetService from '@/services/budget.service';
import type { TCalendarMonth } from '@/utils/date';
import { budgetKeys } from './budget.keys';

export const useBudgets = (month: TCalendarMonth) =>
  useQuery({
    queryKey: budgetKeys.listByMonth(month),
    queryFn: ({ signal }) => budgetService.getBudgets(month, signal),
  });

export const useRefetchOldBudgets = () => {
  const queryClient = useQueryClient();

  return useCallback(() => {
    queryClient.refetchQueries({
      queryKey: budgetKeys.lists(),
      type: 'active',
      stale: true,
    });
  }, [queryClient]);
};
