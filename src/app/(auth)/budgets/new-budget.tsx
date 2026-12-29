import React from 'react';
import { useTranslation } from 'react-i18next';

import { FormFrame, FormLoadStatus } from '@components/common';
import { NewBudgetForm } from '@components/screens/budgets';
import { useNewBudgetScreen } from '@hooks/screens/budgets';

export default function NewBudgetScreen() {
  const { t } = useTranslation('budgetsPage');
  const {
    loadState,
    loadFailureAdviceKey,
    categories,
    categoryIdsWithBudget,
    isReadingAgain,
    hasOldData,
    handleRetry,
  } = useNewBudgetScreen();

  return (
    <FormFrame>
      {loadState === 'ready' ? (
        <NewBudgetForm
          categories={categories}
          categoryIdsWithBudget={categoryIdsWithBudget}
          isReadingAgain={isReadingAgain}
          hasOldData={hasOldData}
        />
      ) : (
        <FormLoadStatus
          title={t('newBudget')}
          state={loadState}
          failureAdviceKey={loadFailureAdviceKey}
          onRetry={handleRetry}
        />
      )}
    </FormFrame>
  );
}
