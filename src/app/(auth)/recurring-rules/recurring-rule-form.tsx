import React from 'react';
import { useTranslation } from 'react-i18next';

import { FormFrame, LoadStatus } from '@components/common';
import { RecurringRuleForm } from '@components/screens/settings';
import { Header } from '@components/ui/Header';
import { useRecurringRuleFormScreen } from '@hooks/screens/recurringRules';

export default function RecurringRuleFormScreen() {
  const { t } = useTranslation('common');
  const { rule, loadState, handleRetryLoad } = useRecurringRuleFormScreen();

  if (loadState !== 'ready') {
    return (
      <FormFrame>
        <Header
          left={{ type: 'back', variant: 'text', text: t('common:cancel') }}
          center={{ type: 'title', title: t('common:edit') }}
        />
        <LoadStatus state={loadState} onRetry={handleRetryLoad} />
      </FormFrame>
    );
  }

  return <FormFrame>{rule && <RecurringRuleForm rule={rule} />}</FormFrame>;
}
