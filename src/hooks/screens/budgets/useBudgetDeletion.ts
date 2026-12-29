import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useDeleteBudget } from '@/stores/budget';
import { isNotFoundError, isUnansweredError } from '@/utils/api-error';
import { getFailureAdviceKey } from '@/utils/failure-advice-key';
import type { TWriteThenClose } from '@hooks/common';

interface IBudgetDeletionOptions {
  budgetId: number;
  writeThenClose: TWriteThenClose;
}

export const useBudgetDeletion = ({
  budgetId,
  writeThenClose,
}: IBudgetDeletionOptions) => {
  const { t } = useTranslation();
  const deleteBudget = useDeleteBudget();
  const [isDeleteConfirmationOpen, setIsDeleteConfirmationOpen] =
    useState(false);

  const getDeleteFailureText = (error: unknown): string =>
    isUnansweredError(error)
      ? t('budgetsPage:deletion.noAnswer')
      : t('budgetsPage:deletion.failed', {
          advice: t(getFailureAdviceKey(error)),
        });

  const isDeleting = deleteBudget.isPending;
  const hasFailed =
    deleteBudget.isError && !isNotFoundError(deleteBudget.error);
  const deleteFailureText = hasFailed
    ? getDeleteFailureText(deleteBudget.error)
    : null;

  const handleOpenDeleteConfirmation = () => {
    deleteBudget.reset();
    setIsDeleteConfirmationOpen(true);
  };

  const handleDeleteConfirm = () =>
    writeThenClose({
      mutate: deleteBudget.mutate,
      variables: budgetId,
      isAlreadyDone: isNotFoundError,
    });

  const handleDeleteCancel = () => {
    if (isDeleting) return;
    setIsDeleteConfirmationOpen(false);
  };

  return {
    isDeleteConfirmationOpen,
    isDeleting,
    deleteFailureText,
    handleOpenDeleteConfirmation,
    handleDeleteConfirm,
    handleDeleteCancel,
  };
};
