import { theme } from '@/config/theme';
import type { TransactionType } from '@/types';

interface ITransactionTypeLook {
  amountColor: string;
  amountPrefix: string;
  defaultIconName: string;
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
