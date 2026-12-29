import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { theme } from '@/config/theme';
import { LoadStatus } from '@components/common';
import { BudgetList } from '@components/screens/budgets';
import { IconButton } from '@components/ui/Button';
import { Header } from '@components/ui/Header';
import { MonthSwipePicker } from '@components/ui/MonthSwipePicker';
import { ScreenContainer } from '@components/ui/ScreenContainer';
import { TopRoundedContainer } from '@components/ui/TopRoundedContainer';
import { useBudgetsScreen } from '@hooks/screens/budgets';

export default function BudgetScreen() {
  const { t } = useTranslation('budgetsPage');

  const {
    budgets,
    isMoneyVisible,
    loadState,
    isListOutdated,
    loadFailureAdviceKey,
    isRefetching,
    handleSelectMonth,
    handleRetry,
    handleOpenNewBudget,
    handleOpenBudget,
  } = useBudgetsScreen();

  return (
    <ScreenContainer
      style={styles.container}
      horizontalPadding={false}
      forceNoBottomPadding
      statusBarBackground={theme.colors.primaryBK}>
      <TopRoundedContainer height="16%">
        <Header
          center={{ type: 'title', title: t('headerTitle') }}
          right={{
            type: 'custom',
            render: () => (
              <IconButton
                iconName="plus-outline"
                onPress={handleOpenNewBudget}
                accessibilityLabel={t('newBudget')}
              />
            ),
          }}
        />
        <View style={styles.monthPicker}>
          <MonthSwipePicker onSelectMonth={handleSelectMonth} />
        </View>
      </TopRoundedContainer>

      {loadState === 'ready' ? (
        <BudgetList
          budgets={budgets}
          isMoneyVisible={isMoneyVisible}
          isListOutdated={isListOutdated}
          loadFailureAdviceKey={loadFailureAdviceKey}
          isRefetching={isRefetching}
          onRetry={handleRetry}
          onBudgetPress={handleOpenBudget}
          onCreatePress={handleOpenNewBudget}
        />
      ) : (
        <LoadStatus
          state={loadState}
          failureAdviceKey={loadFailureAdviceKey}
          onRetry={handleRetry}
        />
      )}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.secondaryBK,
  },
  monthPicker: {
    alignItems: 'center',
    paddingBottom: theme.spacing.sm,
  },
});
