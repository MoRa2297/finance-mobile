import React from 'react';
import { StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';

import { theme } from '@/config/theme';
import { Header } from '@components/ui/Header';
import { Button } from '@components/ui/Button';
import { Icon } from '@components/ui/Icon';
import { FormFrame, LoadStatus } from '@components/common';
import { TransactionForm } from '@components/screens/transaction';
import { useTransactionForm } from '@/hooks/screens/transaction/useTransactionForm';

export default function TransactionFormScreen() {
  const { t } = useTranslation(['transactionPage', 'common']);
  const {
    formik,
    formType,
    formTypeLabel,
    selection,
    isEditing,
    loadState,
    isSubmitting,
    alertVisible,
    firstError,
    setAlertVisible,
    handleSubmit,
    handleCancel,
    handleRetryLoad,
    handleOpenTypeSelector,
    handleOpenDatePicker,
    handleOpenCategorySheet,
    handleOpenBankAccountSheet,
    handleOpenToAccountSheet,
    handleOpenCardSheet,
  } = useTransactionForm();

  const backAction = {
    type: 'back',
    variant: 'text',
    text: t('common:cancel'),
    onPress: handleCancel,
  } as const;

  if (loadState !== 'ready') {
    return (
      <FormFrame>
        <Header left={backAction} />
        <LoadStatus state={loadState} onRetry={handleRetryLoad} />
      </FormFrame>
    );
  }

  return (
    <FormFrame>
      <Header
        left={backAction}
        center={{
          type: 'custom',
          render: () => (
            <Button
              buttonText={formTypeLabel}
              onPress={handleOpenTypeSelector}
              style={styles.typeSelectorButton}
              textStyle={styles.typeSelectorText}
              accessoryRight={() => (
                <Icon
                  name="arrow-ios-downward-outline"
                  color={theme.colors.basic100}
                  size={20}
                />
              )}
            />
          ),
        }}
      />

      <TransactionForm
        formik={formik}
        formType={formType}
        selection={selection}
        isEditing={isEditing}
        isSubmitting={isSubmitting}
        alertVisible={alertVisible}
        firstError={firstError}
        setAlertVisible={setAlertVisible}
        handleSubmit={handleSubmit}
        handleOpenDatePicker={handleOpenDatePicker}
        handleOpenCategorySheet={handleOpenCategorySheet}
        handleOpenBankAccountSheet={handleOpenBankAccountSheet}
        handleOpenToAccountSheet={handleOpenToAccountSheet}
        handleOpenCardSheet={handleOpenCardSheet}
      />
    </FormFrame>
  );
}

const styles = StyleSheet.create({
  typeSelectorButton: {
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 60,
    backgroundColor: theme.colors.primary,
  },
  typeSelectorText: {
    color: theme.colors.basic100,
  },
});
