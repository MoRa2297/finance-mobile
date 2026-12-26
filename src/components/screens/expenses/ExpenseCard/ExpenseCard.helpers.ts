import { Transaction } from '@/types';
import { theme } from '@/config/theme';
import { TRANSACTION_TYPE_LOOKS } from '@/utils/transaction-type-look';

export interface ExpenseCardData {
  categoryName?: string;
  accountName?: string;
  isRecurrent: boolean;
  isTransfer: boolean;
  transferFromAccount?: string;
  transferToAccount?: string;
  amountColor: string;
  amountPrefix: string;
  iconName: string;
  iconBackgroundColor: string;
}

export const getExpenseCardData = (
  transaction: Transaction,
): ExpenseCardData => {
  const isTransfer = transaction.type === 'TRANSFER';
  const look = TRANSACTION_TYPE_LOOKS[transaction.type];

  return {
    categoryName: transaction.category?.name,
    accountName: transaction.bankAccount?.name ?? transaction.card?.name,
    isRecurrent: transaction.recurrent,
    isTransfer,
    transferFromAccount: transaction.transferDetail?.fromAccount?.name,
    transferToAccount: transaction.transferDetail?.toAccount?.name,
    amountColor: look.amountColor,
    amountPrefix: look.amountPrefix,
    iconName: isTransfer
      ? look.defaultIconName
      : (transaction.category?.categoryIcon?.iconName ?? look.defaultIconName),
    iconBackgroundColor: isTransfer
      ? theme.colors.primary
      : (transaction.category?.categoryColor?.hexCode ?? theme.colors.primary),
  };
};

export const formatSubtitle = (data: ExpenseCardData): string => {
  if (data.isTransfer && data.transferFromAccount && data.transferToAccount) {
    return `${data.transferFromAccount} → ${data.transferToAccount}`;
  }

  const parts: string[] = [];
  if (data.categoryName) parts.push(data.categoryName);
  if (data.accountName) parts.push(data.accountName);
  return parts.join(' | ');
};
