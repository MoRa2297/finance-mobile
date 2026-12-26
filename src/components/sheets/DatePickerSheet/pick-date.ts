import dayjs from 'dayjs';
import { SheetManager } from 'react-native-actions-sheet';

import { DISPLAY_DATE_FORMAT } from '@/utils';
import type { IYearRange } from '@/utils';

interface IPickDateOptions {
  initialDate: string;
  years: IYearRange;
}

/** Gives `null` when the person closes the sheet without a choice. */
export const pickDate = async ({
  initialDate,
  years,
}: IPickDateOptions): Promise<string | null> => {
  const shownDate = dayjs(initialDate, DISPLAY_DATE_FORMAT);
  const pickedParts = await SheetManager.show('date-picker-sheet', {
    payload: {
      day: String(shownDate.date()),
      month: String(shownDate.month() + 1),
      year: String(shownDate.year()),
      years,
    },
  });
  if (!pickedParts) return null;

  return dayjs()
    .year(parseInt(pickedParts.year))
    .month(parseInt(pickedParts.month) - 1)
    .date(parseInt(pickedParts.day))
    .format(DISPLAY_DATE_FORMAT);
};
