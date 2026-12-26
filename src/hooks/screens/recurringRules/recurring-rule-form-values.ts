import type { UpdateRecurringRulePayload } from '@/services/recurring.service';
import type { Category, Frequency, RecurringRuleWithRelations } from '@/types';
import { parseDateToDisplay, toIsoDate } from '@/utils';
import { parseAmount, toAmountText } from '@/utils/amount';

export interface IRecurringRuleFormValues {
  amount: string;
  description: string;
  category: Pick<Category, 'id' | 'name'> | null;
  frequency: Frequency;
  endDate: string | null;
  note: string;
}

export const toFormValues = (
  rule: RecurringRuleWithRelations,
): IRecurringRuleFormValues => ({
  amount: toAmountText(rule.amount),
  description: rule.description,
  category: rule.category && {
    id: rule.category.id,
    name: rule.category.name,
  },
  frequency: rule.frequency,
  endDate: rule.endDate && parseDateToDisplay(rule.endDate),
  note: rule.note,
});

export const toUpdatePayload = (
  values: IRecurringRuleFormValues,
): UpdateRecurringRulePayload => ({
  amount: parseAmount(values.amount),
  description: values.description.trim(),
  categoryId: values.category?.id,
  frequency: values.frequency,
  endDate: values.endDate ? toIsoDate(values.endDate) : undefined,
  note: values.note,
});
