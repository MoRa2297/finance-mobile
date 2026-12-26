import React, { FC } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '@ui-kitten/components';
import dayjs from 'dayjs';
import { useTranslation } from 'react-i18next';

import { GLOBAL_BORDER_RADIUS, HORIZONTAL_PADDING } from '@/config/constants';
import { theme } from '@/config/theme';
import type { RecurringRuleWithRelations } from '@/types';
import { formatEuro } from '@/utils/amount';
import { getFrequencyTextKey } from '@/utils/frequency-text-key';
import {
  getTransactionIcon,
  TRANSACTION_TYPE_LOOKS,
} from '@/utils/transaction-type-look';
import { Icon } from '@components/ui/Icon';
import { OptionsButton } from '@components/ui/OptionsButton';
import {
  getCategoryOrAccountsText,
  isAccountMissing,
  isCategoryMissing,
  isRuleEnded,
} from './RecurringRuleCard.helpers';

interface IRecurringRuleCardProps {
  rule: RecurringRuleWithRelations;
  onPress: (rule: RecurringRuleWithRelations) => void;
  onOptionsPress: (rule: RecurringRuleWithRelations) => void;
  isDisabled: boolean;
}

interface IMissingLabelProps {
  text: string;
}

const MissingLabel: FC<IMissingLabelProps> = ({ text }) => (
  <View style={styles.missingLabel}>
    <Icon
      name="alert-circle-outline"
      color={theme.colors.orange}
      size={theme.fontSize.md}
    />
    <Text style={styles.missingText}>{text}</Text>
  </View>
);

export const RecurringRuleCard: FC<IRecurringRuleCardProps> = ({
  rule,
  onPress,
  onOptionsPress,
  isDisabled,
}) => {
  const { t } = useTranslation(['recurringRulesPage', 'transactionPage']);

  const today = dayjs().format('YYYY-MM-DD');
  const { iconName, backgroundColor } = getTransactionIcon(rule);
  const { amountColor, amountPrefix } = TRANSACTION_TYPE_LOOKS[rule.type];
  const frequencyLabel = t(getFrequencyTextKey(rule.frequency));
  const categoryOrAccountsText = getCategoryOrAccountsText(rule);

  return (
    <View style={styles.row}>
      <Pressable
        accessibilityRole="button"
        style={styles.pressableContent}
        disabled={isDisabled}
        onPress={() => onPress(rule)}>
        <View style={[styles.iconContainer, { backgroundColor }]}>
          <Icon name={iconName} color={theme.colors.basic100} size={26} />
        </View>

        <View style={styles.content}>
          <Text style={styles.description} numberOfLines={1}>
            {rule.description}
          </Text>
          <Text style={styles.details} numberOfLines={2}>
            {categoryOrAccountsText
              ? `${frequencyLabel} · ${categoryOrAccountsText}`
              : frequencyLabel}
          </Text>

          {isRuleEnded(rule, today) && (
            <View style={styles.endedLabel}>
              <Text style={styles.endedText}>
                {t('recurringRulesPage:ended')}
              </Text>
            </View>
          )}
          {isAccountMissing(rule) && (
            <MissingLabel text={t('recurringRulesPage:missing.account')} />
          )}
          {isCategoryMissing(rule) && (
            <MissingLabel text={t('recurringRulesPage:missing.category')} />
          )}
        </View>

        <Text style={[styles.amount, { color: amountColor }]}>
          {`${amountPrefix}${formatEuro(rule.amount)}`}
        </Text>
      </Pressable>

      <OptionsButton
        onPress={() => onOptionsPress(rule)}
        disabled={isDisabled}
        accessibilityLabel={t('recurringRulesPage:optionsLabel', {
          description: rule.description,
        })}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.md,
    paddingHorizontal: HORIZONTAL_PADDING,
  },
  pressableContent: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.md,
    paddingVertical: 12,
  },
  iconContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 45,
    height: 45,
    borderRadius: GLOBAL_BORDER_RADIUS,
  },
  content: {
    flex: 1,
    gap: theme.spacing.xs,
  },
  description: {
    color: theme.colors.basic100,
    fontSize: theme.fontSize.md,
    fontWeight: '600',
  },
  details: {
    color: theme.colors.textHint,
    fontSize: theme.fontSize.sm,
  },
  endedLabel: {
    alignSelf: 'flex-start',
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: theme.spacing.xs,
    borderRadius: theme.borderRadius.md,
    backgroundColor: theme.colors.basic800,
  },
  endedText: {
    color: theme.colors.basic100,
    fontSize: theme.fontSize.xs,
    fontWeight: '600',
  },
  missingLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.xs,
  },
  missingText: {
    flexShrink: 1,
    color: theme.colors.orange,
    fontSize: theme.fontSize.sm,
  },
  amount: {
    fontSize: theme.fontSize.md,
    fontWeight: '600',
  },
});
