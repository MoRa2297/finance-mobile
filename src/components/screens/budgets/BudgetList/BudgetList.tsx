import React, { FC } from 'react';
import { FlatList, StyleSheet } from 'react-native';
import type { ListRenderItem } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BOTTOM_NAV_HEIGHT, HORIZONTAL_PADDING } from '@/config/constants';
import { theme } from '@/config/theme';
import type { IBudget } from '@/types';
import { EmptyData, OutdatedListNotice } from '@components/common';
import { BudgetCard } from '../BudgetCard';

interface IBudgetListProps {
  budgets: IBudget[];
  isMoneyVisible: boolean;
  isListOutdated: boolean;
  loadFailureAdviceKey: string;
  isRefetching: boolean;
  onRetry: () => void;
  onBudgetPress: (budget: IBudget) => void;
  onCreatePress: () => void;
}

const getBudgetKey = (budget: IBudget) => String(budget.id);

export const BudgetList: FC<IBudgetListProps> = ({
  budgets,
  isMoneyVisible,
  isListOutdated,
  loadFailureAdviceKey,
  isRefetching,
  onRetry,
  onBudgetPress,
  onCreatePress,
}) => {
  const { t } = useTranslation('budgetsPage');
  const insets = useSafeAreaInsets();

  const renderBudget: ListRenderItem<IBudget> = ({ item }) => (
    <BudgetCard
      budget={item}
      isMoneyVisible={isMoneyVisible}
      onPress={onBudgetPress}
    />
  );

  return (
    <FlatList
      data={budgets}
      keyExtractor={getBudgetKey}
      renderItem={renderBudget}
      ListHeaderComponent={
        isListOutdated ? (
          <OutdatedListNotice
            failureAdviceKey={loadFailureAdviceKey}
            isRetrying={isRefetching}
            onRetry={onRetry}
          />
        ) : null
      }
      ListEmptyComponent={
        isListOutdated ? null : (
          <EmptyData
            iconName="flag-outline"
            title={t('empty.title')}
            subtitle={t('empty.subtitle')}
            action={{ label: t('empty.action'), onPress: onCreatePress }}
          />
        )
      }
      showsVerticalScrollIndicator={false}
      contentContainerStyle={[
        styles.listContent,
        { paddingBottom: BOTTOM_NAV_HEIGHT + insets.bottom },
      ]}
    />
  );
};

const styles = StyleSheet.create({
  listContent: {
    flexGrow: 1,
    gap: theme.spacing.md,
    paddingHorizontal: HORIZONTAL_PADDING,
    paddingTop: theme.spacing.lg,
  },
});
