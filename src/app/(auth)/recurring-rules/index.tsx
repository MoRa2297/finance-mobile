import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { GLOBAL_BORDER_RADIUS } from '@/config/constants';
import { theme } from '@/config/theme';
import { LoadStatus } from '@components/common';
import { RecurringRuleList } from '@components/screens/settings';
import { Alert } from '@components/ui/Alert';
import { Header } from '@components/ui/Header';
import { ScreenContainer } from '@components/ui/ScreenContainer';
import { SliderBar } from '@components/ui/SliderBar';
import { useRecurringRulesScreen } from '@hooks/screens/recurringRules';

export default function RecurringRulesScreen() {
  const { t } = useTranslation(['recurringRulesPage', 'common']);

  const {
    tabs,
    isShowingActiveRules,
    rules,
    ruleCountInTab,
    hasRulesBeyondLimit,
    loadState,
    loadFailureAdviceKey,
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
  } = useRecurringRulesScreen();

  return (
    <ScreenContainer
      style={styles.container}
      horizontalPadding={false}
      forceNoBottomPadding>
      <Header
        left={{ type: 'back', variant: 'icon' }}
        center={{ type: 'title', title: t('headerTitle') }}
      />

      <View style={styles.sliderContainer}>
        <SliderBar tabs={tabs} onTabChange={handleTabChange} />
      </View>

      <View style={styles.listContainer}>
        {loadState !== 'ready' ? (
          <LoadStatus
            state={loadState}
            failureAdviceKey={loadFailureAdviceKey}
            onRetry={handleRetry}
          />
        ) : (
          <RecurringRuleList
            rules={rules}
            ruleCountInTab={ruleCountInTab}
            hasRulesBeyondLimit={hasRulesBeyondLimit}
            isShowingActiveRules={isShowingActiveRules}
            bottomPadding={bottomTabHeight}
            areRowsDisabled={isWriting}
            shouldShowOutdatedNotice={shouldShowOutdatedNotice}
            loadFailureAdviceKey={loadFailureAdviceKey}
            isRefetching={isRefetching}
            onRulePress={handleOpenForm}
            onOptionsPress={handleOptionsPress}
            onRetry={handleRetry}
          />
        )}
      </View>

      {ruleToDelete && (
        <Alert
          visible
          destructive
          title={t('deleteConfirmation.title', {
            description: ruleToDelete.description,
          })}
          subtitle={
            deleteFailureAdviceKey
              ? t('deleteConfirmation.failed', {
                  advice: t(deleteFailureAdviceKey),
                })
              : t('deleteConfirmation.subtitle')
          }
          primaryButtonText={
            isDeleting ? t('common:loading') : t('common:delete')
          }
          secondaryButtonText={t('common:cancel')}
          onPrimaryPress={handleDeleteConfirm}
          onSecondaryPress={handleDeleteCancel}
        />
      )}

      {updateFailure && (
        <Alert
          visible
          title={t(updateFailure.titleKey)}
          subtitle={t(updateFailure.adviceKey)}
          primaryButtonText={t('common:gotIt')}
          onPrimaryPress={handleUpdateFailureClose}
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
  sliderContainer: {
    marginHorizontal: 50,
    backgroundColor: theme.colors.transparent,
  },
  listContainer: {
    flex: 1,
    backgroundColor: theme.colors.primaryBK,
    borderTopLeftRadius: GLOBAL_BORDER_RADIUS,
    borderTopRightRadius: GLOBAL_BORDER_RADIUS,
    marginTop: 10,
    overflow: 'hidden',
  },
});
