import React from 'react';
import { useTranslation } from 'react-i18next';

import { FormFrame, FormLoadStatus } from '@components/common';
import { RecurringRuleForm } from '@components/screens/settings';
import { useRecurringRuleFormScreen } from '@hooks/screens/recurringRules';

export default function RecurringRuleFormScreen() {
  const { t } = useTranslation('common');
  const { rule, loadState, loadFailureAdviceKey, handleRetryLoad } =
    useRecurringRuleFormScreen();

  if (loadState !== 'ready') {
    return (
      <FormFrame>
        <FormLoadStatus
          title={t('common:edit')}
          state={loadState}
          failureAdviceKey={loadFailureAdviceKey}
          onRetry={handleRetryLoad}
        />
      </FormFrame>
    );
  }

  return <FormFrame>{rule && <RecurringRuleForm rule={rule} />}</FormFrame>;
}
