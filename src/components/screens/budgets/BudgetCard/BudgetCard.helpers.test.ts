import { formatEuro } from '@/utils/amount';
import { getLimitStatus } from './BudgetCard.helpers';

describe('getLimitStatus', () => {
  it('gives what is left below the limit', () => {
    expect(getLimitStatus({ amount: 200, spent: 120, remaining: 80 })).toEqual({
      isOverLimit: false,
      distanceFromLimit: 80,
    });
  });

  it.each([
    { api: 'gives a negative remainder', remaining: -20.5 },
    { api: 'stops the remainder at zero', remaining: 0 },
  ])('gives the excess above the limit when the API $api', ({ remaining }) => {
    expect(getLimitStatus({ amount: 200, spent: 220.5, remaining })).toEqual({
      isOverLimit: true,
      distanceFromLimit: 20.5,
    });
  });

  it('does not count the exact limit as passed', () => {
    expect(getLimitStatus({ amount: 200, spent: 200, remaining: 0 })).toEqual({
      isOverLimit: false,
      distanceFromLimit: 0,
    });
  });

  it('reads the error of a decimal sum as zero, without a minus', () => {
    const { isOverLimit, distanceFromLimit } = getLimitStatus({
      amount: 0.3,
      spent: 0.1 + 0.2,
      remaining: 0.3 - (0.1 + 0.2),
    });

    expect(isOverLimit).toBe(false);
    expect(formatEuro(distanceFromLimit)).toBe('0,00 €');
  });
});
