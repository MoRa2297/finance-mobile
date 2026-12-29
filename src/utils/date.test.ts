import dayjs from 'dayjs';

import { toCalendarMonth } from './date';

describe('toCalendarMonth', () => {
  it('gives the local month, when UTC is already in the next one', () => {
    const lastEveningOfMarch = dayjs('2026-03-31T22:00:00');

    expect(toCalendarMonth(lastEveningOfMarch)).toBe('2026-03');
  });
});
