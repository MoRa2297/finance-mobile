import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { NetworkMode } from '@tanstack/react-query';
import recurringService, {
  UpdateRecurringRulePayload,
} from '@/services/recurring.service';
import { recurringKeys } from './recurring.keys';

// Without a network the error arrives now. By default the request would wait,
// and start by itself when the network returns.
const FAIL_WITHOUT_NETWORK: NetworkMode = 'always';

export const useUpdateRecurringRule = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: recurringKeys.mutations.update(),
    mutationFn: ({
      id,
      payload,
    }: {
      id: number;
      payload: UpdateRecurringRulePayload;
    }) => recurringService.updateRecurringRule(id, payload),
    networkMode: FAIL_WITHOUT_NETWORK,
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: recurringKeys.lists() });
    },
  });
};

export const useDeleteRecurringRule = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: recurringKeys.mutations.delete(),
    mutationFn: (id: number) => recurringService.deleteRecurringRule(id),
    networkMode: FAIL_WITHOUT_NETWORK,
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: recurringKeys.lists() });
    },
  });
};
