import type { IYearRange } from '@/utils';

/** A saved date can be outside the range: its year stays in the list. */
export const buildYearOptions = (
  { from, to }: IYearRange,
  selectedYear: number,
): string[] => {
  const firstYear = Math.min(from, selectedYear);
  const lastYear = Math.max(to, selectedYear);
  return Array.from({ length: lastYear - firstYear + 1 }, (_, index) =>
    String(firstYear + index),
  );
};
