import { useState, useMemo, useCallback } from 'react';
import { useLocalSearchParams } from 'expo-router';
import { useRouter } from 'expo-router';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { useTranslation } from 'react-i18next';
import dayjs from 'dayjs';

import { useBankAccounts } from '@/stores/bank-account/bank-account.queries';
import { useCards } from '@/stores/card/card.queries';
import { useTransaction } from '@/stores/transaction/transaction.queries';
import { TransactionFormTypes } from '@/types';
import { pickDate } from '@components/sheets/DatePickerSheet/pick-date';
import { RecurrenceValues } from '@components/ui/RecurrenceSelector/RecurrenceSelector';
import { DISPLAY_DATE_FORMAT, getYearRange, parseDateToDisplay } from '@/utils';
import { amountSchema, toAmountText } from '@/utils/amount';
import { getLoadState, refetchMissing } from '@/utils/load-state';
import { buildRecurrenceFromTransaction } from './helpers';

import { useTransactionType } from './useTransactionType';
import { useTransactionSelection } from './useTransactionSelection';
import { useTransactionMutations } from './useTransactionMutations';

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
        : dayjs().format(DISPLAY_DATE_FORMAT),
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
    const pickedDate = await pickDate({
      initialDate: formik.values.date,
      years: getYearRange({ yearsBack: 10, yearsAhead: 1 }),
    });
    if (pickedDate) formik.setFieldValue('date', pickedDate);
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
