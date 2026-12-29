import type { TFunction } from 'i18next';
import * as Yup from 'yup';

import { amountAboveZeroSchema } from '@/utils/amount';

interface INewBudgetSchemaOptions {
  t: TFunction;
  categoryErrorKey: string;
}

export const buildNewBudgetSchema = ({
  t,
  categoryErrorKey,
}: INewBudgetSchemaOptions) =>
  Yup.object({
    amount: amountAboveZeroSchema(t),
    category: Yup.object().nullable().required(t(categoryErrorKey)),
  });

export const buildEditBudgetSchema = (t: TFunction) =>
  Yup.object({ amount: amountAboveZeroSchema(t) });
