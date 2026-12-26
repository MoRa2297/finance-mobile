import React, { FC } from 'react';
import { FlatList, StyleSheet } from 'react-native';
import type { ListRenderItem } from 'react-native';
import { Text } from '@ui-kitten/components';
import { useTranslation } from 'react-i18next';

import { HORIZONTAL_PADDING } from '@/config/constants';
import { theme } from '@/config/theme';
import type { RecurringRuleWithRelations } from '@/types';
import { EmptyData } from '@components/common';
import { RecurringRuleCard } from '../RecurringRuleCard';

interface IRecurringRuleListProps {
  rules: RecurringRuleWithRelations[];
  ruleCountInTab: number;
  hasRulesBeyondLimit: boolean;
  isShowingActiveRules: boolean;
  bottomPadding: number;
  areRulesDisabled: boolean;
  shouldShowOutdatedNotice: boolean;
  isRefetching: boolean;
  onRulePress: (rule: RecurringRuleWithRelations) => void;
  onOptionsPress: (rule: RecurringRuleWithRelations) => void;
  onRetry: () => void;
}

const getRuleKey = (rule: RecurringRuleWithRelations) => String(rule.id);

export const RecurringRuleList: FC<IRecurringRuleListProps> = ({
  rules,
  ruleCountInTab,
  hasRulesBeyondLimit,
  isShowingActiveRules,
  bottomPadding,
  areRulesDisabled,
  shouldShowOutdatedNotice,
  isRefetching,
  onRulePress,
  onOptionsPress,
  onRetry,
}) => {
  const { t } = useTranslation(['recurringRulesPage', 'common']);

  const emptySubtitle = isShowingActiveRules
    ? t('empty.activeSubtitle')
    : t('empty.pausedSubtitle');

  const renderRule: ListRenderItem<RecurringRuleWithRelations> = ({ item }) => (
    <RecurringRuleCard
      rule={item}
      onPress={onRulePress}
      onOptionsPress={onOptionsPress}
      isDisabled={areRulesDisabled}
    />
  );

  return (
    <FlatList
      data={rules}
      keyExtractor={getRuleKey}
      renderItem={renderRule}
      ListHeaderComponent={
        <>
          {shouldShowOutdatedNotice && (
            <EmptyData
              variant="inline"
              title={t('outdatedList.title')}
              subtitle={t('common:loadError.subtitle')}
              action={{
                label: t('common:retry'),
                onPress: onRetry,
                isLoading: isRefetching,
              }}
            />
          )}
          {hasRulesBeyondLimit && (
            <Text style={styles.rulesBeyondLimitNotice}>
              {t('rulesBeyondLimitNotice', {
                shown: rules.length,
                total: ruleCountInTab,
              })}
            </Text>
          )}
        </>
      }
      ListEmptyComponent={
        shouldShowOutdatedNotice ? null : (
          <EmptyData
            iconName="sync-outline"
            title={t('empty.title')}
            subtitle={emptySubtitle}
          />
        )
      }
      showsVerticalScrollIndicator={false}
      contentContainerStyle={[
        styles.listContent,
        rules.length === 0 && styles.listContentEmpty,
        { paddingBottom: bottomPadding },
      ]}
    />
  );
};

const styles = StyleSheet.create({
  listContent: {
    paddingTop: theme.spacing.md,
  },
  listContentEmpty: {
    flex: 1,
    justifyContent: 'center',
  },
  rulesBeyondLimitNotice: {
    paddingHorizontal: HORIZONTAL_PADDING,
    paddingVertical: theme.spacing.sm,
    color: theme.colors.textHint,
    fontSize: theme.fontSize.sm,
    textAlign: 'center',
  },
});
