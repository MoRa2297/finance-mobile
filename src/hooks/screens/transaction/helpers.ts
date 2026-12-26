import { Transaction } from '@/types';
import { parseDateToDisplay } from '@/utils';
import { RecurrenceValues } from '@components/ui/RecurrenceSelector/RecurrenceSelector';

export const DATE_FORMAT = 'DD-MM-YYYY';

export const buildRecurrenceFromTransaction = (
  transaction: Transaction,
): RecurrenceValues => ({
  recurrent: transaction.recurrent,
  frequency: transaction.recurringRule?.frequency ?? null,
  endDate: transaction.recurringRule?.endDate
    ? parseDateToDisplay(transaction.recurringRule.endDate)
    : null,
});
