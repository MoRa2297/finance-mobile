import { useLocalSearchParams } from 'expo-router';

import { useRecurringRule } from '@/stores/recurring';
import { getLoadState } from '@/utils/load-state';

export const useRecurringRuleFormScreen = () => {
  const { id } = useLocalSearchParams<{ id: string }>();
  const ruleQuery = useRecurringRule(Number(id));

  const handleRetryLoad = () => ruleQuery.refetch();

  return {
    rule: ruleQuery.data,
    loadState: getLoadState([ruleQuery]),
    handleRetryLoad,
  };
};
