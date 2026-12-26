import { useState } from 'react';
import { useActionSheet } from '@expo/react-native-action-sheet';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { ROUTES } from '@/config/constants';
import { theme } from '@/config/theme';
import { useActionSheetStyles } from '@/hooks';
import { useUIStore } from '@/stores';
import { useRecurringRules, useUpdateRecurringRule } from '@/stores/recurring';
import type { RecurringRuleWithRelations } from '@/types';
import { getLoadState } from '@/utils/load-state';
import { getUpdateFailure } from './update-failure';
import { useRecurringRuleDeletion } from './useRecurringRuleDeletion';

const ACTIVE_TAB = 'active';
const PAUSED_TAB = 'paused';

const TABS = [
  { title: 'recurringRulesPage:tabs.active', value: ACTIVE_TAB },
  { title: 'recurringRulesPage:tabs.paused', value: PAUSED_TAB },
];

export const useRecurringRulesScreen = () => {
  const { t } = useTranslation(['recurringRulesPage', 'common']);
  const router = useRouter();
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
  const ruleCountInTab = rulesQuery.data?.total ?? 0;
  const hasRulesBeyondLimit = ruleCountInTab > rules.length;

  const isWriting = updateRule.isPending || isDeleting;
  const updateFailure = getUpdateFailure(updateRule.error);
  // Without a network the refetch waits, and gives no error.
  const isListOutdated = rulesQuery.isRefetchError || rulesQuery.isPaused;
  // One message at a time: an open window comes first.
  const shouldShowOutdatedNotice =
    isListOutdated && !updateFailure && !ruleToDelete;

  const isRefetching = rulesQuery.isRefetching;
  // An empty list can be old: during its refetch it cannot say that it is empty.
  const isRefetchingEmptyList = isRefetching && rules.length === 0;
  const loadState = isRefetchingEmptyList
    ? 'loading'
    : getLoadState([rulesQuery]);

  const handleTabChange = (tab: string) => setSelectedTab(tab);
  const handleRetry = () => rulesQuery.refetch();

  const handleOpenForm = (rule: RecurringRuleWithRelations) =>
    router.push({
      pathname: ROUTES.RECURRING_RULE_FORM,
      params: { id: rule.id },
    });

  const handlePauseToggle = (rule: RecurringRuleWithRelations) =>
    updateRule.mutate({ id: rule.id, payload: { isActive: !rule.isActive } });

  const handleUpdateFailureClose = () => updateRule.reset();

  const handleOptionsPress = (rule: RecurringRuleWithRelations) => {
    const pauseOrResume = rule.isActive
      ? t('options.pause')
      : t('options.resume');

    showActionSheetWithOptions(
      {
        title: rule.description,
        options: [
          t('common:edit'),
          pauseOrResume,
          t('common:delete'),
          t('common:cancel'),
        ],
        cancelButtonIndex: 3,
        destructiveButtonIndex: 2,
        destructiveColor: theme.colors.red,
        titleTextStyle: { color: theme.colors.textHint },
        ...actionSheetStyles,
      },
      selectedIndex => {
        if (selectedIndex === 0) handleOpenForm(rule);
        if (selectedIndex === 1) handlePauseToggle(rule);
        if (selectedIndex === 2) openDeleteConfirmation(rule);
      },
    );
  };

  return {
    tabs: TABS,
    isShowingActiveRules,
    rules,
    ruleCountInTab,
    hasRulesBeyondLimit,
    loadState,
    bottomTabHeight,
    ruleToDelete,
    hasDeleteFailed,
    isDeleting,
    updateFailure,
    isWriting,
    shouldShowOutdatedNotice,
    isRefetching,
    handleTabChange,
    handleRetry,
    handleOpenForm,
    handleOptionsPress,
    handleUpdateFailureClose,
    handleDeleteConfirm,
    handleDeleteCancel,
  };
};
