import { Transaction } from '@/types';
import {
  getTransactionIcon,
  TRANSACTION_TYPE_LOOKS,
} from '@/utils/transaction-type-look';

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
  const { amountColor, amountPrefix } =
    TRANSACTION_TYPE_LOOKS[transaction.type];
  const { iconName, backgroundColor } = getTransactionIcon(transaction);

  return {
    categoryName: transaction.category?.name,
    accountName: transaction.bankAccount?.name ?? transaction.card?.name,
    isRecurrent: transaction.recurrent,
    isTransfer,
    transferFromAccount: transaction.transferDetail?.fromAccount?.name,
    transferToAccount: transaction.transferDetail?.toAccount?.name,
    amountColor,
    amountPrefix,
    iconName,
    iconBackgroundColor: backgroundColor,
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
