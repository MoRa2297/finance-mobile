import type { Frequency } from '@/types';

/** The API writes MONTHLY, the text file monthly. */
export const getFrequencyTextKey = (frequency: Frequency): string =>
  `transactionPage:recurrence.frequency.${frequency.toLowerCase()}`;
