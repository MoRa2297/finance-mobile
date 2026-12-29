import { useRef, useState } from 'react';
import { useRouter } from 'expo-router';
import { useFormik } from 'formik';
import { useTranslation } from 'react-i18next';
import { SheetManager } from 'react-native-actions-sheet';

import { useUpdateRecurringRule } from '@/stores/recurring';
import type { RecurringRuleWithRelations } from '@/types';
import { isNotFoundError } from '@/utils/api-error';
import { getFailureAdviceKey } from '@/utils/failure-advice-key';
import { pickEndDate } from '@components/sheets/DatePickerSheet/pick-date';
import {
  buildRecurringRuleFormSchema,
  getFirstError,
} from './recurring-rule-form-schema';
import { toFormValues, toUpdatePayload } from './recurring-rule-form-values';
import type { IRecurringRuleFormValues } from './recurring-rule-form-values';

const getSaveFailureAdviceKey = (error: unknown): string =>
  isNotFoundError(error)
    ? 'recurringRulesPage:form.updateFailure.notFound'
    : getFailureAdviceKey(error);

export const useRecurringRuleForm = (rule: RecurringRuleWithRelations) => {
  const { t } = useTranslation();
  const router = useRouter();
  const updateRule = useUpdateRecurringRule();
  const isClosedRef = useRef(false);
  const [validationError, setValidationError] = useState<string | null>(null);

  // `null` for a transfer, which has no category.
  const categoryType = rule.type === 'TRANSFER' ? null : rule.type;
  const hasCategoryField = categoryType !== null;
  const isSaving = updateRule.isPending;

  const saveFailureAdvice =
    updateRule.error && t(getSaveFailureAdviceKey(updateRule.error));
  const alertReason = validationError ?? saveFailureAdvice;

  // Two fast taps must not close the list too.
  const closeForm = () => {
    if (isClosedRef.current) return;
    isClosedRef.current = true;
    router.back();
  };

  const saveRule = (values: IRecurringRuleFormValues) =>
    updateRule.mutate(
      { id: rule.id, payload: toUpdatePayload(values) },
      { onSuccess: closeForm },
    );

  const formik = useFormik<IRecurringRuleFormValues>({
    initialValues: toFormValues(rule),
    validationSchema: buildRecurringRuleFormSchema({
      startDate: rule.startDate,
      hasCategoryField,
      t,
    }),
    // Formik requires it, but nothing here calls `submitForm`.
    onSubmit: saveRule,
  });

  const handleSubmit = async () => {
    if (isSaving) return;

    const firstError = getFirstError(await formik.validateForm());
    if (firstError) {
      setValidationError(firstError);
      return;
    }
    if (!formik.dirty) {
      closeForm();
      return;
    }
    saveRule(formik.values);
  };

  const handleCancel = () => {
    if (isSaving) return;
    closeForm();
  };

  const handleAlertClose = () => {
    setValidationError(null);
    updateRule.reset();
  };

  const handleAmountChange = (amount: string) =>
    formik.setFieldValue('amount', amount);
  const handleDescriptionChange = (description: string) =>
    formik.setFieldValue('description', description);
  const handleNoteChange = (note: string) => formik.setFieldValue('note', note);

  const handleOpenCategorySheet = async () => {
    if (!categoryType) return;
    const result = await SheetManager.show('select-category-sheet', {
      payload: { type: categoryType },
    });
    if (!result?.item) return;
    const { id, name } = result.item;
    formik.setFieldValue('category', { id, name });
  };

  const handleOpenFrequencySheet = async () => {
    const result = await SheetManager.show('select-frequency-sheet');
    if (result?.frequency) formik.setFieldValue('frequency', result.frequency);
  };

  const handleOpenEndDatePicker = async () => {
    const pickedDate = await pickEndDate(formik.values.endDate);
    if (pickedDate) formik.setFieldValue('endDate', pickedDate);
  };

  return {
    values: formik.values,
    hasCategoryField,
    isSaving,
    alertReason,
    handleSubmit,
    handleCancel,
    handleAlertClose,
    handleAmountChange,
    handleDescriptionChange,
    handleNoteChange,
    handleOpenCategorySheet,
    handleOpenFrequencySheet,
    handleOpenEndDatePicker,
  };
};
