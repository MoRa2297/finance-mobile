import { useTranslation } from 'react-i18next';

import { useUIStore } from '@/stores';
import { useUpdateBudget } from '@/stores/budget';
import type { IBudget } from '@/types';
import { parseAmount, toAmountText } from '@/utils/amount';
import { useWriteThenClose } from '@hooks/common';
import { getUpdateFailureKeys } from './budget-failure-key';
import { buildEditBudgetSchema } from './budget-form-schema';
import { useBudgetDeletion } from './useBudgetDeletion';
import { useFormWithFieldErrors } from './useFormWithFieldErrors';

interface IEditBudgetValues {
  amount: string;
}

export const useEditBudgetForm = (budget: IBudget) => {
  const { t } = useTranslation();
  const isMoneyVisible = useUIStore(state => state.moneyIsVisible);
  const updateBudget = useUpdateBudget();
  const { closePage, writeThenClose } = useWriteThenClose();
  const {
    isDeleteConfirmationOpen,
    isDeleting,
    deleteFailureText,
    handleOpenDeleteConfirmation,
    handleDeleteConfirm,
    handleDeleteCancel,
  } = useBudgetDeletion({ budgetId: budget.id, writeThenClose });

  const saveAmount = ({ amount }: IEditBudgetValues) =>
    writeThenClose({
      mutate: updateBudget.mutate,
      variables: { id: budget.id, payload: { amount: parseAmount(amount) } },
    });

  const form = useFormWithFieldErrors<IEditBudgetValues>({
    initialValues: {
      amount: isMoneyVisible ? toAmountText(budget.amount) : '',
    },
    validationSchema: buildEditBudgetSchema(t),
    onSave: saveAmount,
  });

  const amountError = form.fieldErrors.amount;
  const failureKeys =
    updateBudget.error && getUpdateFailureKeys(updateBudget.error);
  const saveFailure = failureKeys && {
    title: t(failureKeys.titleKey),
    reason: t(failureKeys.reasonKey),
  };

  const handleAmountChange = (amount: string) =>
    form.setFieldValue('amount', amount);

  const handleSave = () => {
    if (!form.isChanged && !amountError) {
      closePage();
      return;
    }
    form.handleSave();
  };

  return {
    amount: form.values.amount,
    amountError,
    isSaving: updateBudget.isPending,
    saveFailure,
    isDeleteConfirmationOpen,
    isDeleting,
    deleteFailureText,
    handleAmountChange,
    handleSave,
    handleCancel: closePage,
    handleSaveFailureClose: updateBudget.reset,
    handleOpenDeleteConfirmation,
    handleDeleteConfirm,
    handleDeleteCancel,
  };
};
