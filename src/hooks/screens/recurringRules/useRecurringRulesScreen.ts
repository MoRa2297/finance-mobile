import { useState } from 'react';

import { useUIStore } from '@/stores';
import { useRecurringRules } from '@/stores/recurring';
import { getLoadState, refetchMissing } from '@/utils/load-state';

const ACTIVE_TAB = 'active';
const PAUSED_TAB = 'paused';

const TABS = [
  { title: 'recurringRulesPage:tabs.active', value: ACTIVE_TAB },
  { title: 'recurringRulesPage:tabs.paused', value: PAUSED_TAB },
];

export const useRecurringRulesScreen = () => {
  const bottomTabHeight = useUIStore(state => state.bottomTabHeight);
  const [selectedTab, setSelectedTab] = useState<string>(ACTIVE_TAB);
  const isShowingActiveRules = selectedTab === ACTIVE_TAB;
  const rulesQuery = useRecurringRules({ isActive: isShowingActiveRules });

  const rules = rulesQuery.data?.rules ?? [];
  const totalRules = rulesQuery.data?.total ?? 0;
  const hasHiddenRules = totalRules > rules.length;
  const loadState = getLoadState([rulesQuery]);

  const handleTabChange = (tab: string) => setSelectedTab(tab);
  const handleRetryLoad = () => refetchMissing([rulesQuery]);

  return {
    tabs: TABS,
    isShowingActiveRules,
    rules,
    totalRules,
    hasHiddenRules,
    loadState,
    bottomTabHeight,
    handleTabChange,
    handleRetryLoad,
  };
};
