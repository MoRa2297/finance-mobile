import { useState, useMemo, useCallback } from 'react';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { SheetManager } from 'react-native-actions-sheet';

import { useCard } from '@/stores/card/card.queries';
import { useCreateCard, useUpdateCard } from '@/stores/card/card.mutations';
import { useBankAccounts } from '@/stores/bank-account/bank-account.queries';
import { CardType, BankAccount } from '@/types';
import { MONTH_NUMBER, YEARS_NUMBER } from '@/config/constants';
import { useCardTypes } from '@stores/lookup';
import { amountSchema, parseAmount, toAmountText } from '@/utils/amount';
import { getLoadState, refetchMissing } from '@/utils/load-state';

export interface BankCardFormValues {
  name: string;
  cardLimit: string;
  monthExpiry: number;
  yearExpiry: number;
  cardType: CardType | null;
  bankAccount: BankAccount | null;
}

export const useBankCardForm = () => {
  const { t } = useTranslation(['bankCardsPage', 'common']);
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const cardId = id ? Number(id) : null;
  const isEditing = cardId !== null;

  const cardQuery = useCard(cardId);
  const cardTypesQuery = useCardTypes();
  const bankAccountsQuery = useBankAccounts();
  const { data: existingCard } = cardQuery;
  const { data: cardTypes = [] } = cardTypesQuery;
  const { data: bankAccounts = [] } = bankAccountsQuery;

  const editQueries = [cardQuery, cardTypesQuery, bankAccountsQuery];
  const loadState = isEditing ? getLoadState(editQueries) : 'ready';

  const { mutateAsync: createCard } = useCreateCard();
  const { mutateAsync: updateCard } = useUpdateCard();

  const [alertVisible, setAlertVisible] = useState(false);

  const initialValues: BankCardFormValues = useMemo(
    () => ({
      name: existingCard?.name ?? '',
      cardLimit: existingCard ? toAmountText(existingCard.cardLimit) : '',
      monthExpiry: existingCard?.monthExpiry ?? MONTH_NUMBER[0].id,
      yearExpiry: existingCard?.yearExpiry ?? Number(YEARS_NUMBER[0].name),
      cardType: existingCard
        ? (cardTypes.find(ct => ct.id === existingCard.cardTypeId) ?? null)
        : null,
      bankAccount: existingCard
        ? (bankAccounts.find(ba => ba.id === existingCard.bankAccountId) ??
          null)
        : null,
    }),
    [existingCard, cardTypes, bankAccounts],
  );

  const formik = useFormik<BankCardFormValues>({
    initialValues,
    validationSchema: Yup.object({
      name: Yup.string().trim().required(t('bankCardsPage:alertNameError')),
      cardLimit: amountSchema({
        required: t('bankCardsPage:alertCardLimitError'),
        invalid: t('validation:amount'),
      }),
      cardType: Yup.object()
        .nullable()
        .required(t('bankCardsPage:alertTypeError')),
      bankAccount: Yup.object()
        .nullable()
        .required(t('bankCardsPage:alertBankAccountIdError')),
    }),
    enableReinitialize: true,
    onSubmit: async values => {
      const payload = {
        name: values.name.trim(),
        cardLimit: parseAmount(values.cardLimit),
        monthExpiry: values.monthExpiry,
        yearExpiry: values.yearExpiry,
        cardTypeId: values.cardType!.id,
        bankAccountId: values.bankAccount!.id,
      };

      if (cardId === null) {
        await createCard(payload);
      } else {
        await updateCard({ id: cardId, payload });
      }
      router.back();
    },
  });

  const handleSubmit = useCallback(async () => {
    const errors = await formik.validateForm();
    if (Object.keys(errors).length > 0) {
      formik.setTouched({
        name: true,
        cardLimit: true,
        cardType: true,
        bankAccount: true,
      });
      setAlertVisible(true);
      return;
    }
    formik.handleSubmit();
  }, [formik]);

  const handleRetryLoad = () => refetchMissing(editQueries);

  const handleOpenCardTypeSheet = useCallback(async () => {
    const result = await SheetManager.show('card-type-select-sheet');
    if (result?.cardType) formik.setFieldValue('cardType', result.cardType);
  }, [formik.setFieldValue]);

  const handleOpenBankAccountSheet = useCallback(async () => {
    const result = await SheetManager.show('bank-account-select-sheet');
    if (result?.bankAccount)
      formik.setFieldValue('bankAccount', result.bankAccount);
  }, [formik.setFieldValue]);

  const handleOpenMonthPicker = useCallback(async () => {
    const result = await SheetManager.show('picker-sheet', {
      payload: { data: MONTH_NUMBER },
    });
    if (result?.item?.name)
      formik.setFieldValue('monthExpiry', Number(result.item.name));
  }, [formik.setFieldValue]);

  const handleOpenYearPicker = useCallback(async () => {
    const result = await SheetManager.show('picker-sheet', {
      payload: { data: YEARS_NUMBER },
    });
    if (result?.item?.name)
      formik.setFieldValue('yearExpiry', Number(result.item.name));
  }, [formik.setFieldValue]);

  const firstError = useMemo(() => {
    const { name, cardLimit, cardType, bankAccount } = formik.errors;
    return (
      (bankAccount as string) ||
      name ||
      cardLimit ||
      (cardType as string) ||
      null
    );
  }, [formik.errors]);

  return {
    formik,
    isEditing,
    loadState,
    firstError,
    alertVisible,
    setAlertVisible,
    handleSubmit,
    handleRetryLoad,
    handleOpenCardTypeSheet,
    handleOpenBankAccountSheet,
    handleOpenMonthPicker,
    handleOpenYearPicker,
  };
};
