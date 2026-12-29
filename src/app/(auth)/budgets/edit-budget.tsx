import React from 'react';
import { useTranslation } from 'react-i18next';

import { FormFrame, FormLoadStatus } from '@components/common';
import { EditBudgetForm } from '@components/screens/budgets';
import { useEditBudgetScreen } from '@hooks/screens/budgets';

export default function EditBudgetScreen() {
  const { t } = useTranslation('common');
  const { budget, loadState, loadFailureAdviceKey, handleRetry } =
    useEditBudgetScreen();

  if (loadState !== 'ready') {
    return (
      <FormFrame>
        <FormLoadStatus
          title={t('common:edit')}
          state={loadState}
          failureAdviceKey={loadFailureAdviceKey}
          onRetry={handleRetry}
        />
      </FormFrame>
    );
  }

  return (
    <FormFrame>
      {budget && <EditBudgetForm key={budget.id} budget={budget} />}
    </FormFrame>
  );
}
