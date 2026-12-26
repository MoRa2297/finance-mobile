import { useState } from 'react';
import { useActionSheet } from '@expo/react-native-action-sheet';
import { useTranslation } from 'react-i18next';

import { theme } from '@/config/theme';
import { useActionSheetStyles } from '@/hooks';
import { useUIStore } from '@/stores';
import { useRecurringRules, useUpdateRecurringRule } from '@/stores/recurring';
import type { RecurringRuleWithRelations } from '@/types';
import { isNotFoundError } from '@/utils/api-error';
import { getLoadState } from '@/utils/load-state';
import { useRecurringRuleDeletion } from './useRecurringRuleDeletion';

type TUpdateFailure = 'notFound' | 'failed';

const ACTIVE_TAB = 'active';
const PAUSED_TAB = 'paused';

const TABS = [
  { title: 'recurringRulesPage:tabs.active', value: ACTIVE_TAB },
  { title: 'recurringRulesPage:tabs.paused', value: PAUSED_TAB },
];

const getUpdateFailure = (error: unknown): TUpdateFailure | null => {
  if (!error) return null;
  return isNotFoundError(error) ? 'notFound' : 'failed';
};

export const useRecurringRulesScreen = () => {
  const { t } = useTranslation(['recurringRulesPage', 'common']);
  const { showActionSheetWithOptions } = useActionSheet();
  const actionSheetStyles = useActionSheetStyles();
  const bottomTabHeight = useUIStore(state => state.bottomTabHeight);
  const [selectedTab, setSelectedTab] = useState<string>(ACTIVE_TAB);
  const isShowingActiveRules = selectedTab === ACTIVE_TAB;
  const rulesQuery = useRecurringRules({ isActive: isShowingActiveRules });
  const updateRule = useUpdateRecurringRule();
  const {
    ruleToDelete,
    isDeleting,
    hasDeleteFailed,
    openDeleteConfirmation,
    handleDeleteConfirm,
    handleDeleteCancel,
  } = useRecurringRuleDeletion();

  const rules = rulesQuery.data?.rules ?? [];
  const totalRules = rulesQuery.data?.total ?? 0;
  const hasHiddenRules = totalRules > rules.length;

  const isWriting = updateRule.isPending || isDeleting;
  const updateFailure = getUpdateFailure(updateRule.error);
  // Without a network the reload waits, and gives no error.
  const hasReloadFailed = rulesQuery.isRefetchError || rulesQuery.isPaused;
  // One message at a time: an open window comes first.
  const shouldShowOutdatedNotice =
    hasReloadFailed && !updateFailure && !ruleToDelete;

  const isReloading = rulesQuery.isFetching;
  // An empty list can be old: during its reload it cannot say that it is empty.
  const isReloadingEmptyList = isReloading && rules.length === 0;
  const loadState = isReloadingEmptyList
    ? 'loading'
    : getLoadState([rulesQuery]);

  const handleTabChange = (tab: string) => setSelectedTab(tab);
  const handleRetry = () => rulesQuery.refetch();

  const handlePauseToggle = (rule: RecurringRuleWithRelations) =>
    updateRule.mutate({ id: rule.id, payload: { isActive: !rule.isActive } });

  const handleUpdateFailureClose = () => updateRule.reset();

  const handleOptionsPress = (rule: RecurringRuleWithRelations) => {
    const pauseOrResume = rule.isActive
      ? t('actions.pause')
      : t('actions.resume');

    showActionSheetWithOptions(
      {
        title: rule.description,
        options: [pauseOrResume, t('common:delete'), t('common:cancel')],
        cancelButtonIndex: 2,
        destructiveButtonIndex: 1,
        destructiveColor: theme.colors.red,
        titleTextStyle: { color: theme.colors.textHint },
        ...actionSheetStyles,
      },
      selectedIndex => {
        if (selectedIndex === 0) handlePauseToggle(rule);
        if (selectedIndex === 1) openDeleteConfirmation(rule);
      },
    );
  };

  return {
    tabs: TABS,
    isShowingActiveRules,
    rules,
    totalRules,
    hasHiddenRules,
    loadState,
    bottomTabHeight,
    ruleToDelete,
    hasDeleteFailed,
    isDeleting,
    updateFailure,
    isWriting,
    shouldShowOutdatedNotice,
    isReloading,
    handleTabChange,
    handleRetry,
    handleOptionsPress,
    handleUpdateFailureClose,
    handleDeleteConfirm,
    handleDeleteCancel,
  };
};
