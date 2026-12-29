import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { QueryClient } from '@tanstack/react-query';
import { FAIL_WITHOUT_NETWORK } from '@/config/mutation-network-mode';
import budgetService from '@/services/budget.service';
import type {
  ICreateBudgetPayload,
  IUpdateBudgetPayload,
} from '@/services/budget.service';
import { categoryKeys } from '@/stores/category/category.keys';
import { isNotFoundError, isUnansweredError } from '@/utils/api-error';
import { budgetKeys } from './budget.keys';

const MAX_WAIT_FOR_BUDGETS_MS = 5000;

// A first reading that is still running would bring the old list: react-query
// does not start it again, so it is cancelled.
const refreshBudgets = async (queryClient: QueryClient) => {
  const queryKey = budgetKeys.lists();
  await queryClient.cancelQueries({ queryKey });
  await queryClient.invalidateQueries({ queryKey });
};

// A write without an answer can reach the server after this reading, so the
// lists stay old and the next visit reads them again.
const refreshAfterFailure = async (
  queryClient: QueryClient,
  error: unknown,
) => {
  await refreshBudgets(queryClient);
  if (!isUnansweredError(error)) return;
  queryClient.invalidateQueries({
    queryKey: budgetKeys.lists(),
    refetchType: 'none',
  });
};

// The page of a write stays open until its mutation ends, so that nobody sees the
// old list. Without a network the reading waits, and the page must not.
const waitForNewBudgets = async (queryClient: QueryClient) => {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const limit = new Promise<void>(resolve => {
    timer = setTimeout(resolve, MAX_WAIT_FOR_BUDGETS_MS);
  });
  await Promise.race([refreshBudgets(queryClient), limit]);
  clearTimeout(timer);
};

export const useCreateBudget = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: budgetKeys.mutations.create(),
    mutationFn: (payload: ICreateBudgetPayload) =>
      budgetService.createBudget(payload),
    networkMode: FAIL_WITHOUT_NETWORK,
    onSuccess: () => waitForNewBudgets(queryClient),
    onError: error => {
      // The category was deleted elsewhere, and the app still offers it.
      if (isNotFoundError(error)) {
        queryClient.invalidateQueries({ queryKey: categoryKeys.lists() });
      }
      refreshAfterFailure(queryClient, error);
    },
  });
};

export const useUpdateBudget = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: budgetKeys.mutations.update(),
    mutationFn: ({
      id,
      payload,
    }: {
      id: number;
      payload: IUpdateBudgetPayload;
    }) => budgetService.updateBudget(id, payload),
    networkMode: FAIL_WITHOUT_NETWORK,
    onSuccess: () => waitForNewBudgets(queryClient),
    onError: error => {
      refreshAfterFailure(queryClient, error);
    },
  });
};

export const useDeleteBudget = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: budgetKeys.mutations.delete(),
    mutationFn: (id: number) => budgetService.deleteBudget(id),
    networkMode: FAIL_WITHOUT_NETWORK,
    onSuccess: () => waitForNewBudgets(queryClient),
    onError: error => {
      // A budget that is already deleted counts as deleted.
      if (isNotFoundError(error)) return waitForNewBudgets(queryClient);
      refreshAfterFailure(queryClient, error);
      return undefined;
    },
  });
};
