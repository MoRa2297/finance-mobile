import type { RecurringRuleWithRelations } from '@/types';
import { toCalendarDay } from '@/utils';

/** `today` is a calendar day, YYYY-MM-DD. The end date is the last active day. */
export const isRuleEnded = (
  { endDate }: Pick<RecurringRuleWithRelations, 'endDate'>,
  today: string,
): boolean => endDate !== null && toCalendarDay(endDate) < today;

export const isAccountMissing = (rule: RecurringRuleWithRelations): boolean =>
  rule.type === 'TRANSFER'
    ? !rule.fromAccount || !rule.toAccount
    : !rule.bankAccount;

// A transfer never has a category.
export const isCategoryMissing = (rule: RecurringRuleWithRelations): boolean =>
  rule.type !== 'TRANSFER' && !rule.category;

export const getCategoryOrAccountsText = (
  rule: RecurringRuleWithRelations,
): string | null => {
  if (rule.type !== 'TRANSFER') return rule.category?.name ?? null;
  if (!rule.fromAccount || !rule.toAccount) return null;
  return `${rule.fromAccount.name} → ${rule.toAccount.name}`;
};
