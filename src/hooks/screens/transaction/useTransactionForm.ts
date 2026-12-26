import { useState, useMemo, useCallback } from 'react';
import { useLocalSearchParams } from 'expo-router';
import { useRouter } from 'expo-router';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { useTranslation } from 'react-i18next';
import { SheetManager } from 'react-native-actions-sheet';
import dayjs from 'dayjs';
import customParseFormat from 'dayjs/plugin/customParseFormat';

import { useBankAccounts } from '@/stores/bank-account/bank-account.queries';
import { useCards } from '@/stores/card/card.queries';
import { useTransaction } from '@/stores/transaction/transaction.queries';
import { TransactionFormTypes } from '@/types';
import { RecurrenceValues } from '@components/ui/RecurrenceSelector/RecurrenceSelector';
import { getYearRange, parseDateToDisplay } from '@/utils';
import { amountSchema, toAmountText } from '@/utils/amount';
import { getLoadState, refetchMissing } from '@/utils/load-state';
import { buildRecurrenceFromTransaction } from './helpers';

import { useTransactionType } from './useTransactionType';
import { useTransactionSelection } from './useTransactionSelection';
import { useTransactionMutations } from './useTransactionMutations';

dayjs.extend(customParseFormat);

const DATE_FORMAT = 'DD-MM-YYYY';

export interface TransactionFormValues {
  money: string;
  description: string;
  note: string;
  date: string;
  recurrence: RecurrenceValues;
}

export const useTransactionForm = () => {
  const { t } = useTranslation(['transactionPage', 'common']);
  const router = useRouter();
  const { id, formType: type } = useLocalSearchParams<{
    id?: string;
    formType?: string;
  }>();

  const [selectionError, setSelectionError] = useState<string | null>(null);
  const [alertVisible, setAlertVisible] = useState(false);

  // ─── Server data ─────────────────────────────────────────────────────────────

  const transactionId = id ? Number(id) : null;
  const isEditing = transactionId !== null;

  const bankAccountsQuery = useBankAccounts();
  const cardsQuery = useCards();
  const transactionQuery = useTransaction(transactionId);
  const { data: bankAccounts } = bankAccountsQuery;
  const { data: cards } = cardsQuery;
  const { data: existingTransaction } = transactionQuery;

  const editQueries = [transactionQuery, bankAccountsQuery, cardsQuery];
  const loadState = isEditing ? getLoadState(editQueries) : 'ready';

  // ─── Sub-hooks ───────────────────────────────────────────────────────────────

  const { formType, formTypeLabel, handleOpenTypeSelector } =
    useTransactionType({
      initialType: type as TransactionFormTypes,
      isEditing,
      existingType: existingTransaction?.type as TransactionFormTypes,
    });

  const {
    selection,
    validateSelections,
    handleOpenCategorySheet,
    handleOpenBankAccountSheet,
    handleOpenToAccountSheet,
    handleOpenCardSheet,
  } = useTransactionSelection({
    formType,
    isEditing,
    existingTransaction,
    bankAccounts,
    cards,
    onError: setSelectionError,
    onShowAlert: () => setAlertVisible(true),
  });

  const { submit, isPending } = useTransactionMutations({
    formType,
    selection,
    transactionId,
    existingTransaction,
  });

  // ─── Form ────────────────────────────────────────────────────────────────────

  const validationSchema = useMemo(
    () =>
      Yup.object({
        money: amountSchema({
          required: t('transactionPage:errors.moneyRequired'),
          invalid: t('validation:amount'),
        }).moreThan(0, t('transactionPage:errors.moneyRequired')),
        description: Yup.string()
          .trim()
          .required(t('transactionPage:errors.descriptionRequired')),
        date: Yup.string().required(t('transactionPage:errors.dateRequired')),
      }),
    [t],
  );

  const initialValues: TransactionFormValues = useMemo(
    () => ({
      money: existingTransaction
        ? toAmountText(existingTransaction.amount)
        : '',
      description: existingTransaction?.description ?? '',
      note: existingTransaction?.note ?? '',
      date: existingTransaction?.date
        ? parseDateToDisplay(existingTransaction.date)
        : dayjs().format(DATE_FORMAT),
      recurrence: existingTransaction
        ? buildRecurrenceFromTransaction(existingTransaction)
        : { recurrent: false, frequency: null, endDate: null },
    }),
    [existingTransaction],
  );

  const formik = useFormik<TransactionFormValues>({
    initialValues,
    validationSchema,
    enableReinitialize: true,
    onSubmit: submit,
  });

  // ─── Handlers ────────────────────────────────────────────────────────────────

  const handleOpenDatePicker = useCallback(async () => {
    const prevDate = dayjs(formik.values.date, DATE_FORMAT);
    const result = await SheetManager.show('date-picker-sheet', {
      payload: {
        day: String(prevDate.date()),
        month: String(prevDate.month() + 1),
        year: String(prevDate.year()),
        years: getYearRange({ yearsBack: 10, yearsAhead: 1 }),
      },
    });
    if (result) {
      const newDate = dayjs()
        .year(parseInt(result.year))
        .month(parseInt(result.month) - 1)
        .date(parseInt(result.day))
        .format(DATE_FORMAT);
      formik.setFieldValue('date', newDate);
    }
  }, [formik]);

  const handleSubmit = useCallback(async () => {
    const formErrors = await formik.validateForm();
    formik.setTouched({ money: true, description: true, date: true });
    const selectionsValid = validateSelections();

    if (Object.keys(formErrors).length > 0 || !selectionsValid) {
      setAlertVisible(true);
      return;
    }

    formik.handleSubmit();
  }, [formik, validateSelections]);

  const handleRetryLoad = () => refetchMissing(editQueries);

  const handleCancel = useCallback(() => router.back(), [router]);

  // ─── Derived ─────────────────────────────────────────────────────────────────

  const firstError = useMemo(
    () =>
      selectionError ||
      formik.errors.money ||
      formik.errors.description ||
      formik.errors.date ||
      null,
    [selectionError, formik.errors],
  );

  return {
    formik,
    formType,
    formTypeLabel,
    selection,
    isEditing,
    loadState,
    isSubmitting: isPending || formik.isSubmitting,
    alertVisible,
    firstError,
    setAlertVisible,
    handleSubmit,
    handleCancel,
    handleRetryLoad,
    handleOpenTypeSelector,
    handleOpenDatePicker,
    handleOpenCategorySheet,
    handleOpenBankAccountSheet,
    handleOpenToAccountSheet,
    handleOpenCardSheet,
  };
};
