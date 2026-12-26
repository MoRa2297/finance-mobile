import dayjs from 'dayjs';

import { Transaction } from '@/types';
import { DATE_FORMAT, parseDateToDisplay } from '@/utils';

export interface TransactionSection {
  title: string;
  data: Transaction[];
}

export type TransactionFilter = 'all' | 'expense' | 'income';

/**
 * Groups transactions by date for SectionList
 */
export const groupByDate = (
  transactions: Transaction[],
): TransactionSection[] => {
  const grouped = transactions.reduce<Record<string, TransactionSection>>(
    (acc, transaction) => {
      const dateKey = parseDateToDisplay(transaction.date);

      if (!acc[dateKey]) {
        acc[dateKey] = { title: dateKey, data: [] };
      }

      acc[dateKey].data.push(transaction);
      return acc;
    },
    {},
  );

  // Sort by date descending
  return Object.values(grouped).sort((a, b) => {
    const dateA = dayjs(a.title, DATE_FORMAT);
    const dateB = dayjs(b.title, DATE_FORMAT);
    return dateB.valueOf() - dateA.valueOf();
  });
};
