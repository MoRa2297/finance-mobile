import type { IBudget } from '@/types';
import { roundToCents } from '@/utils/amount';

interface ILimitStatus {
  isOverLimit: boolean;
  /** Above the limit, or left below it. Never negative. */
  distanceFromLimit: number;
}

export const getLimitStatus = ({
  amount,
  spent,
  remaining,
}: Pick<IBudget, 'amount' | 'spent' | 'remaining'>): ILimitStatus => {
  const excess = roundToCents(spent - amount);
  if (excess > 0) return { isOverLimit: true, distanceFromLimit: excess };
  return { isOverLimit: false, distanceFromLimit: Math.max(0, remaining) };
};
