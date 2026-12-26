import { theme } from '@/config/theme';
import type { Category, TransactionType } from '@/types';

interface ITransactionTypeLook {
  amountColor: string;
  amountPrefix: string;
  defaultIconName: string;
}

interface ITransactionIcon {
  iconName: string;
  backgroundColor: string;
}

export const TRANSACTION_TYPE_LOOKS: Record<
  TransactionType,
  ITransactionTypeLook
> = {
  INCOME: {
    amountColor: theme.colors.green,
    amountPrefix: '+',
    defaultIconName: 'cube-outline',
  },
  EXPENSE: {
    amountColor: theme.colors.red,
    amountPrefix: '-',
    defaultIconName: 'cube-outline',
  },
  TRANSFER: {
    amountColor: theme.colors.textHint,
    amountPrefix: '',
    defaultIconName: 'swap-outline',
  },
};

export const getTransactionIcon = ({
  type,
  category,
}: {
  type: TransactionType;
  category?: Category | null;
}): ITransactionIcon => {
  const { defaultIconName } = TRANSACTION_TYPE_LOOKS[type];
  if (type === 'TRANSFER' || !category) {
    return { iconName: defaultIconName, backgroundColor: theme.colors.primary };
  }
  return {
    iconName: category.categoryIcon?.iconName ?? defaultIconName,
    backgroundColor: category.categoryColor?.hexCode ?? theme.colors.primary,
  };
};
