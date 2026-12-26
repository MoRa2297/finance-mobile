import { buildYearOptions } from './DatePickerSheet.helpers';

describe('buildYearOptions', () => {
  it('keeps the saved year in the list when it is outside the range', () => {
    expect(buildYearOptions({ from: 2024, to: 2026 }, 2022)).toEqual([
      '2022',
      '2023',
      '2024',
      '2025',
      '2026',
    ]);
  });
});
