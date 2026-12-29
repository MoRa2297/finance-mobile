import { useLocalSearchParams } from 'expo-router';

import { useRecurringRule } from '@/stores/recurring';
import { getLoadFailureAdviceKey } from '@/utils/failure-advice-key';
import { getLoadState } from '@/utils/load-state';

export const useRecurringRuleFormScreen = () => {
  const { id } = useLocalSearchParams<{ id: string }>();
  const ruleQuery = useRecurringRule(Number(id));

  const handleRetryLoad = () => ruleQuery.refetch();

  return {
    rule: ruleQuery.data,
    loadFailureAdviceKey: getLoadFailureAdviceKey(ruleQuery),
    loadState: getLoadState([ruleQuery]),
    handleRetryLoad,
  };
};
