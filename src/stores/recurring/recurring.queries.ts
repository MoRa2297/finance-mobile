import { useQuery } from '@tanstack/react-query';
import recurringService from '@/services/recurring.service';
import { isNotFoundError } from '@/utils/api-error';
import { recurringKeys } from './recurring.keys';

export const useRecurringRules = ({ isActive }: { isActive: boolean }) =>
  useQuery({
    queryKey: recurringKeys.listByStatus({ isActive }),
    queryFn: ({ signal }) =>
      recurringService.getRecurringRules({ isActive }, signal),
  });

export const useRecurringRule = (id: number) =>
  useQuery({
    queryKey: recurringKeys.detail(id),
    queryFn: async ({ client, signal }) => {
      try {
        return await recurringService.getRecurringRule(id, signal);
      } catch (error) {
        // The rule was deleted elsewhere, and the lists can still show it.
        if (isNotFoundError(error)) {
          client.invalidateQueries({ queryKey: recurringKeys.lists() });
        }
        throw error;
      }
    },
    // A kept detail could belong to a rule that was deleted.
    gcTime: 0,
  });
