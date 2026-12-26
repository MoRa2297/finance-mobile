import { useRouter } from 'expo-router';
import {
  useCreateTransaction,
  useCreateTransfer,
  useUpdateTransaction,
  useUpdateTransfer,
} from '@/stores/transaction/transaction.mutations';
import { parseAmount } from '@/utils/amount';
import { isCreateableType } from '@/utils/transaction.utils';
import {
  Transaction,
  TransactionFormTypes,
  BankAccount,
  BankCard,
  Category,
  Frequency,
} from '@/types';

interface SelectionState {
  bankAccount: BankAccount | null;
  category: Category | null;
  card: BankCard | null;
  toAccount: BankAccount | null;
}

interface UseTransactionMutationsProps {
  formType: TransactionFormTypes;
  selection: SelectionState;
  /** `null` when the form creates a transaction. */
  transactionId: number | null;
  existingTransaction?: Transaction | null;
}

const parseDate = (dateStr: string): string => {
  const [day, month, year] = dateStr.split('-');
  return new Date(`${year}-${month}-${day}`).toISOString();
};

export const useTransactionMutations = ({
  formType,
  selection,
  transactionId,
  existingTransaction,
}: UseTransactionMutationsProps) => {
  const router = useRouter();
  const isTransfer = formType === TransactionFormTypes.TRANSFER;

  const { mutateAsync: createTransaction, isPending: isCreating } =
    useCreateTransaction();
  const { mutateAsync: createTransfer, isPending: isCreatingTransfer } =
    useCreateTransfer();
  const { mutateAsync: updateTransaction, isPending: isUpdating } =
    useUpdateTransaction();
  const { mutateAsync: updateTransfer, isPending: isUpdatingTransfer } =
    useUpdateTransfer();

  const isPending =
    isCreating || isCreatingTransfer || isUpdating || isUpdatingTransfer;

  const submit = async (values: {
    money: string;
    date: string;
    description: string;
    note: string;
    recurrence: {
      recurrent: boolean;
      frequency?: Frequency | null;
      endDate?: string | null;
    };
  }) => {
    const details = {
      amount: parseAmount(values.money),
      date: parseDate(values.date),
      description: values.description.trim(),
      note: values.note,
    };
    const recurrence = {
      recurrent: values.recurrence.recurrent,
      frequency: values.recurrence.frequency ?? undefined,
      recurrenceEndDate: values.recurrence.endDate
        ? parseDate(values.recurrence.endDate)
        : undefined,
    };

    if (isTransfer) {
      const transfer = {
        ...details,
        fromAccountId: selection.bankAccount?.id,
        toAccountId: selection.toAccount?.id,
      };

      if (transactionId === null) {
        await createTransfer({ ...transfer, ...recurrence });
      } else {
        if (!existingTransaction?.transferDetailId) {
          throw new Error('transferDetailId not found on existing transaction');
        }
        await updateTransfer({
          transferDetailId: existingTransaction.transferDetailId,
          payload: transfer,
        });
      }
    } else {
      if (!isCreateableType(formType)) return;

      const transaction = {
        ...details,
        type: formType,
        categoryId: selection.category?.id,
        bankAccountId: selection.bankAccount?.id,
      };

      if (transactionId === null) {
        await createTransaction({
          ...transaction,
          ...recurrence,
          cardAccountId: selection.card?.id,
        });
      } else {
        await updateTransaction({
          id: transactionId,
          payload: {
            ...transaction,
            cardAccountId: selection.card?.id ?? null,
          },
        });
      }
    }

    router.back();
  };

  return { submit, isPending };
};
