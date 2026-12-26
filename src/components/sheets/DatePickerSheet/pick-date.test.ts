import { SheetManager } from 'react-native-actions-sheet';

import { pickDate } from './pick-date';

const YEARS = { from: 2016, to: 2027 };

describe('pickDate', () => {
  it('opens the sheet on the date of the field', async () => {
    const showSheet = jest
      .spyOn(SheetManager, 'show')
      .mockResolvedValueOnce(undefined);

    await pickDate({ initialDate: '05-03-2026', years: YEARS });

    expect(showSheet).toHaveBeenCalledWith('date-picker-sheet', {
      payload: { day: '5', month: '3', year: '2026', years: YEARS },
    });
  });

  it('gives the chosen date with two digits for the day and the month', async () => {
    jest
      .spyOn(SheetManager, 'show')
      .mockResolvedValueOnce({ day: '5', month: '3', year: '2026' });

    expect(await pickDate({ initialDate: '20-11-2025', years: YEARS })).toBe(
      '05-03-2026',
    );
  });
});
