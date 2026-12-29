import { useState } from 'react';

import { useDeleteRecurringRule } from '@/stores/recurring';
import type { RecurringRuleWithRelations } from '@/types';
import { isNotFoundError } from '@/utils/api-error';
import { getFailureAdviceKey } from '@/utils/failure-advice-key';

export const useRecurringRuleDeletion = () => {
  const deleteRule = useDeleteRecurringRule();
  const [ruleToDelete, setRuleToDelete] =
    useState<RecurringRuleWithRelations | null>(null);
  const isDeleting = deleteRule.isPending;
  const deleteFailureAdviceKey =
    deleteRule.error && getFailureAdviceKey(deleteRule.error);

  const openDeleteConfirmation = (rule: RecurringRuleWithRelations) =>
    setRuleToDelete(rule);

  const closeDeleteConfirmation = () => {
    setRuleToDelete(null);
    deleteRule.reset();
  };

  const handleDeleteConfirm = () => {
    if (!ruleToDelete || isDeleting) return;
    deleteRule.mutate(ruleToDelete.id, {
      onSuccess: closeDeleteConfirmation,
      onError: error => {
        if (isNotFoundError(error)) closeDeleteConfirmation();
      },
    });
  };

  const handleDeleteCancel = () => {
    if (isDeleting) return;
    closeDeleteConfirmation();
  };

  return {
    ruleToDelete,
    isDeleting,
    deleteFailureAdviceKey,
    openDeleteConfirmation,
    handleDeleteConfirm,
    handleDeleteCancel,
  };
};
