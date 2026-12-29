import React, { FC } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '@ui-kitten/components';
import { useTranslation } from 'react-i18next';

import { theme } from '@/config/theme';
import type { IBudget } from '@/types';
import { formatEuroOrHidden } from '@/utils/amount';
import { getTransactionIcon } from '@/utils/transaction-type-look';
import { IconCircle } from '@components/ui/IconCircle';
import { getLimitStatus } from './BudgetCard.helpers';

interface IBudgetCardProps {
  budget: IBudget;
  isMoneyVisible: boolean;
  onPress: (budget: IBudget) => void;
}

export const BudgetCard: FC<IBudgetCardProps> = ({
  budget,
  isMoneyVisible,
  onPress,
}) => {
  const { t } = useTranslation('budgetsPage');

  const { category, spent, amount } = budget;
  const { iconName, backgroundColor } = getTransactionIcon({
    type: 'EXPENSE',
    category,
  });
  const { isOverLimit, distanceFromLimit } = getLimitStatus(budget);
  const formatAmount = (euros: number) =>
    formatEuroOrHidden({ amount: euros, isVisible: isMoneyVisible });

  return (
    <Pressable
      style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
      onPress={() => onPress(budget)}
      accessibilityRole="button">
      <IconCircle iconName={iconName} backgroundColor={backgroundColor} />

      <View style={styles.content}>
        <Text style={styles.categoryName} numberOfLines={1}>
          {category.name}
        </Text>
        <Text style={styles.spent}>
          {t('spentOfLimit', {
            spent: formatAmount(spent),
            limit: formatAmount(amount),
          })}
        </Text>
        <Text style={isOverLimit ? styles.overLimit : styles.remaining}>
          {isOverLimit
            ? t('overLimit', { difference: formatAmount(distanceFromLimit) })
            : t('remaining', { difference: formatAmount(distanceFromLimit) })}
        </Text>
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.md,
    padding: theme.spacing.md,
    borderRadius: theme.borderRadius.xl,
    backgroundColor: theme.colors.primaryBK,
  },
  cardPressed: {
    opacity: 0.8,
  },
  content: {
    flex: 1,
    gap: theme.spacing.xs,
  },
  categoryName: {
    color: theme.colors.basic100,
    fontSize: theme.fontSize.md,
    fontWeight: '600',
  },
  spent: {
    color: theme.colors.textHint,
    fontSize: theme.fontSize.sm,
  },
  remaining: {
    color: theme.colors.basic100,
    fontSize: theme.fontSize.sm,
  },
  overLimit: {
    color: theme.colors.red,
    fontSize: theme.fontSize.sm,
    fontWeight: '600',
  },
});
