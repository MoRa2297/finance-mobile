import React, { FC } from 'react';
import { useTranslation } from 'react-i18next';

import type { IBudget } from '@/types';
import { AmountFormLayout } from '@components/common';
import { Alert } from '@components/ui/Alert';
import { Button } from '@components/ui/Button';
import { useEditBudgetForm } from '@hooks/screens/budgets';

interface IEditBudgetFormProps {
  budget: IBudget;
}

export const EditBudgetForm: FC<IEditBudgetFormProps> = ({ budget }) => {
  const { t } = useTranslation(['budgetsPage', 'common']);
  const categoryName = budget.category.name;

  const {
    amount,
    amountError,
    isSaving,
    saveFailure,
    isDeleteConfirmationOpen,
    isDeleting,
    deleteFailureText,
    handleAmountChange,
    handleSave,
    handleCancel,
    handleSaveFailureClose,
    handleOpenDeleteConfirmation,
    handleDeleteConfirm,
    handleDeleteCancel,
  } = useEditBudgetForm(budget);

  return (
    <>
      <AmountFormLayout
        title={t('form.editTitle', { category: categoryName })}
        amount={amount}
        amountError={amountError}
        isSaving={isSaving}
        saveFailure={saveFailure}
        onAmountChange={handleAmountChange}
        onSave={handleSave}
        onCancel={handleCancel}
        onSaveFailureClose={handleSaveFailureClose}>
        <Button
          buttonText={t('deletion.button')}
          appearance="ghost"
          status="danger"
          onPress={handleOpenDeleteConfirmation}
          isDisabled={isSaving}
        />
      </AmountFormLayout>

      {isDeleteConfirmationOpen && (
        <Alert
          visible
          destructive
          title={t('deletion.title', { category: categoryName })}
          subtitle={deleteFailureText ?? t('deletion.subtitle')}
          primaryButtonText={
            isDeleting ? t('common:loading') : t('common:delete')
          }
          secondaryButtonText={t('common:cancel')}
          onPrimaryPress={handleDeleteConfirm}
          onSecondaryPress={handleDeleteCancel}
        />
      )}
    </>
  );
};
