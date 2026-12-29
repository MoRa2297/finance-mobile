import React, { FC } from 'react';
import { StyleSheet } from 'react-native';
import { Text } from '@ui-kitten/components';
import { useTranslation } from 'react-i18next';

import { theme } from '@/config/theme';
import { AmountFormLayout, FieldError } from '@components/common';
import { SelectInput } from '@components/ui/SelectInput';
import { useNewBudgetForm } from '@hooks/screens/budgets';
import type { INewBudgetFormOptions } from '@hooks/screens/budgets';

export const NewBudgetForm: FC<INewBudgetFormOptions> = options => {
  const { t } = useTranslation('budgetsPage');

  const {
    values,
    amountError,
    categoryError,
    noAvailableCategoryKey,
    isSaving,
    saveFailure,
    handleAmountChange,
    handleOpenCategorySheet,
    handleSave,
    handleCancel,
    handleSaveFailureClose,
  } = useNewBudgetForm(options);

  return (
    <AmountFormLayout
      title={t('newBudget')}
      amount={values.amount}
      amountError={amountError}
      isSaving={isSaving}
      saveFailure={saveFailure}
      onAmountChange={handleAmountChange}
      onSave={handleSave}
      onCancel={handleCancel}
      onSaveFailureClose={handleSaveFailureClose}>
      <SelectInput
        placeholder={t('form.category')}
        value={values.category?.name}
        iconName="bookmark-outline"
        valueBordered
        onPress={handleOpenCategorySheet}
        disabled={isSaving || noAvailableCategoryKey !== null}
      />
      {categoryError && <FieldError message={categoryError} />}
      {noAvailableCategoryKey && !categoryError && (
        <Text style={styles.noAvailableCategory}>
          {t(noAvailableCategoryKey)}
        </Text>
      )}
    </AmountFormLayout>
  );
};

const styles = StyleSheet.create({
  noAvailableCategory: {
    color: theme.colors.textHint,
    fontSize: theme.fontSize.sm,
  },
});
