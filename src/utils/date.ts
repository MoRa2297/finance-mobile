// The API saves a calendar day as midnight UTC, so the day is read in UTC.
export const parseDateToDisplay = (date: string | Date): string =>
  new Date(date).toISOString().slice(0, 10).split('-').reverse().join('-');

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
