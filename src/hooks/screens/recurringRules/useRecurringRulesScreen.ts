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
import { isNotFoundError } from '@/utils/api-error';
import { getLoadState } from '@/utils/load-state';
import { useRecurringRuleDeletion } from './useRecurringRuleDeletion';
import { getFailureAdviceKey } from './write-failure-text';

const ACTIVE_TAB = 'active';
const PAUSED_TAB = 'paused';

const TABS = [
  { title: 'recurringRulesPage:tabs.active', value: ACTIVE_TAB },
  { title: 'recurringRulesPage:tabs.paused', value: PAUSED_TAB },
];

const getUpdateFailureKeys = (error: unknown) =>
  isNotFoundError(error)
    ? {
        titleKey: 'recurringRulesPage:updateFailure.notFound.title',
        adviceKey: 'recurringRulesPage:updateFailure.notFound.subtitle',
      }
    : {
        titleKey: 'recurringRulesPage:updateFailure.failed.title',
        adviceKey: getFailureAdviceKey(error),
      };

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
    deleteFailureAdviceKey,
    openDeleteConfirmation,
    handleDeleteConfirm,
    handleDeleteCancel,
  } = useRecurringRuleDeletion();

  const rules = rulesQuery.data?.rules ?? [];
  const ruleCountInTab = rulesQuery.data?.total ?? 0;
  const hasRulesBeyondLimit = ruleCountInTab > rules.length;

  const isWriting = updateRule.isPending || isDeleting;
  const updateFailure =
    updateRule.error && getUpdateFailureKeys(updateRule.error);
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
    const deleteOption = {
      text: t('common:delete'),
      onSelect: () => openDeleteConfirmation(rule),
    };
    const cancelOption = {
      text: t('common:cancel'),
      onSelect: () => undefined,
    };
    const menuOptions = [
      { text: t('common:edit'), onSelect: () => handleOpenForm(rule) },
      {
        text: rule.isActive ? t('options.pause') : t('options.resume'),
        onSelect: () => handlePauseToggle(rule),
      },
      deleteOption,
      cancelOption,
    ];

    showActionSheetWithOptions(
      {
        title: rule.description,
        options: menuOptions.map(({ text }) => text),
        cancelButtonIndex: menuOptions.indexOf(cancelOption),
        destructiveButtonIndex: menuOptions.indexOf(deleteOption),
        destructiveColor: theme.colors.red,
        titleTextStyle: { color: theme.colors.textHint },
        ...actionSheetStyles,
      },
      selectedIndex => {
        if (selectedIndex === undefined) return;
        menuOptions[selectedIndex].onSelect();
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
    deleteFailureAdviceKey,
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
