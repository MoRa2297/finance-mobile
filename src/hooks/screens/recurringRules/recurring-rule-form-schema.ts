import type { FormikErrors } from 'formik';
import type { TFunction } from 'i18next';
import * as Yup from 'yup';

import { toCalendarDay, toIsoDate } from '@/utils';
import { amountAboveZeroSchema } from '@/utils/amount';
import type { IRecurringRuleFormValues } from './recurring-rule-form-values';

interface IRecurringRuleFormSchemaOptions {
  startDate: string;
  isCategoryRequired: boolean;
  t: TFunction;
}

// In the order of the form.
const CHECKED_FIELDS = [
  'amount',
  'description',
  'category',
  'endDate',
] as const;

export const buildRecurringRuleFormSchema = ({
  startDate,
  isCategoryRequired,
  t,
}: IRecurringRuleFormSchemaOptions) => {
  const optionalCategory = Yup.object().nullable();

  return Yup.object({
    amount: amountAboveZeroSchema({
      required: t('transactionPage:errors.moneyRequired'),
      invalid: t('validation:amount'),
    }),
    description: Yup.string()
      .trim()
      .required(t('recurringRulesPage:form.errors.description')),
    category: isCategoryRequired
      ? optionalCategory.required(t('recurringRulesPage:form.errors.category'))
      : optionalCategory,
    endDate: Yup.string()
      .nullable()
      .test(
        'not-before-start',
        t('recurringRulesPage:form.errors.endDate'),
        endDate =>
          !endDate ||
          toCalendarDay(toIsoDate(endDate)) >= toCalendarDay(startDate),
      ),
  });
};

/** The first error, from the top of the form. */
export const getFirstError = (
  errors: FormikErrors<IRecurringRuleFormValues>,
): string | undefined => {
  const field = CHECKED_FIELDS.find(name => errors[name]);
  return field && errors[field];
};
