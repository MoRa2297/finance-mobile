import dayjs from 'dayjs';
import customParseFormat from 'dayjs/plugin/customParseFormat';

// Without this plugin, dayjs ignores the format and reads 05-03-2026 as 3 May.
dayjs.extend(customParseFormat);

export const DISPLAY_DATE_FORMAT = 'DD-MM-YYYY';

/** The day of an API date, YYYY-MM-DD. */
export const toCalendarDay = (isoDate: string): string => isoDate.slice(0, 10);

// The API saves a calendar day as midnight UTC, so the day is read in UTC.
export const parseDateToDisplay = (date: string | Date): string =>
  toCalendarDay(new Date(date).toISOString()).split('-').reverse().join('-');

export const toIsoDate = (displayDate: string): string => {
  const [day, month, year] = displayDate.split('-');
  return new Date(`${year}-${month}-${day}`).toISOString();
};

export interface IYearRange {
  from: number;
  to: number;
}

export const getYearRange = ({
  yearsBack,
  yearsAhead,
}: {
  yearsBack: number;
  yearsAhead: number;
}): IYearRange => {
  const currentYear = new Date().getFullYear();
  return { from: currentYear - yearsBack, to: currentYear + yearsAhead };
};
