import React, { FC } from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from '@ui-kitten/components';
import { useTranslation } from 'react-i18next';

import { theme } from '@/config/theme';
import type { RecurringRuleWithRelations, TransactionType } from '@/types';
import { parseDateToDisplay } from '@/utils';
import { getFieldAccessibilityLabel } from '@/utils/field-accessibility-label';

interface IReadOnlyRuleDetailsProps {
  rule: RecurringRuleWithRelations;
}

interface IDetailRowProps {
  label: string;
  value: string;
}

const TYPE_TEXT_KEYS: Record<TransactionType, string> = {
  INCOME: 'transactionPage:income',
  EXPENSE: 'transactionPage:expense',
  TRANSFER: 'recurringRulesPage:form.readOnly.transfer',
};

const DetailRow: FC<IDetailRowProps> = ({ label, value }) => (
  <View
    accessible
    accessibilityLabel={getFieldAccessibilityLabel(label, value)}
    style={styles.row}>
    <Text style={styles.label}>{label}</Text>
    <Text style={styles.value}>{value}</Text>
  </View>
);

export const ReadOnlyRuleDetails: FC<IReadOnlyRuleDetailsProps> = ({
  rule,
}) => {
  const { t } = useTranslation(['recurringRulesPage', 'transactionPage']);

  const missingAccount = t('missing.account');

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{t('form.readOnly.title')}</Text>
      <DetailRow
        label={t('form.readOnly.type')}
        value={t(TYPE_TEXT_KEYS[rule.type])}
      />
      <DetailRow
        label={t('form.readOnly.startDate')}
        value={parseDateToDisplay(rule.startDate)}
      />

      {rule.type === 'TRANSFER' ? (
        <>
          <DetailRow
            label={t('form.readOnly.fromAccount')}
            value={rule.fromAccount?.name ?? missingAccount}
          />
          <DetailRow
            label={t('form.readOnly.toAccount')}
            value={rule.toAccount?.name ?? missingAccount}
          />
        </>
      ) : (
        <>
          <DetailRow
            label={t('form.readOnly.account')}
            value={rule.bankAccount?.name ?? missingAccount}
          />
          <DetailRow
            label={t('form.readOnly.card')}
            value={rule.card?.name ?? t('form.readOnly.noCard')}
          />
        </>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    gap: theme.spacing.sm,
    marginTop: theme.spacing.md,
    padding: theme.spacing.md,
    borderRadius: theme.borderRadius.xl,
    backgroundColor: theme.colors.secondaryBK,
  },
  title: {
    color: theme.colors.textHint,
    fontSize: theme.fontSize.sm,
    fontWeight: '600',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: theme.spacing.md,
  },
  label: {
    color: theme.colors.textHint,
    fontSize: theme.fontSize.sm,
  },
  value: {
    flexShrink: 1,
    color: theme.colors.basic100,
    fontSize: theme.fontSize.sm,
    textAlign: 'right',
  },
});
