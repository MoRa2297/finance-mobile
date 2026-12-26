import { useQuery } from '@tanstack/react-query';
import recurringService from '@/services/recurring.service';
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
    queryFn: ({ signal }) => recurringService.getRecurringRule(id, signal),
    // A kept detail could belong to a rule that was deleted.
    gcTime: 0,
  });
