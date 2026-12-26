import { Category } from './Category';
import { BankAccount } from './BankAccount';
import { BankCard } from './BankCard';
import { Frequency } from './Frequency';
import { RecurringRule } from './RecurrencyRule';

export type TransactionType = 'INCOME' | 'EXPENSE' | 'TRANSFER';

export type CreateableTransactionType = 'INCOME' | 'EXPENSE';

export enum TransactionFormTypes {
  ALL = 'ALL',
  INCOME = 'INCOME',
  EXPENSE = 'EXPENSE',
  TRANSFER = 'TRANSFER',
}

export type TransferDetail = {
  id: number;
  fromAccountId: number;
  toAccountId: number;
  fromAccount: BankAccount;
  toAccount: BankAccount;
};

export type Transaction = {
  id: number;
  userId: number | null;
  bankAccountId: number | null;
  cardAccountId: number | null;
  categoryId: number | null;
  recurringRuleId: number | null;
  transferDetailId: number | null;
  amount: number;
  date: string;
  description: string;
  recurrent: boolean;
  note: string;
  type: TransactionType;
  category: Category | null;
  bankAccount: BankAccount | null;
  card: BankCard | null;
  transferDetail: TransferDetail | null;
  recurringRule: RecurringRule | null;
};

export type CreateTransactionPayload = {
  bankAccountId?: number;
  cardAccountId?: number;
  categoryId?: number;
  amount: number;
  date: string;
  description: string;
  recurrent: boolean;
  frequency?: Frequency;
  recurrenceEndDate?: string;
  note: string;
  type: TransactionType;
};

export type CreateTransferPayload = {
  amount: number;
  date: string;
  description: string;
  note?: string;
  fromAccountId?: number;
  toAccountId?: number;
  recurrent?: boolean;
  frequency?: Frequency;
  recurrenceEndDate?: string;
};

type RecurrenceField = 'recurrent' | 'frequency' | 'recurrenceEndDate';

type WithoutRecurrence<TPayload> = Omit<TPayload, RecurrenceField> &
  Partial<Record<RecurrenceField, never>>;

export type UpdateTransactionPayload = WithoutRecurrence<
  Partial<Omit<CreateTransactionPayload, 'cardAccountId'>>
> & {
  /** `null` removes the card from the transaction. */
  cardAccountId?: number | null;
};

export type UpdateTransferPayload = WithoutRecurrence<CreateTransferPayload>;

export type TransactionFilters = {
  month?: number;
  year?: number;
  categoryId?: number;
  type?: TransactionFormTypes;
  bankAccountId?: number;
  cardAccountId?: number;
};

export type TransactionMeta = {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
};
