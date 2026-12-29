import type { TFunction } from 'i18next';

import {
  amountAboveZeroSchema,
  amountSchema,
  formatEuro,
  parseAmount,
  toAmountText,
} from './amount';

describe('parseAmount', () => {
  it.each([
    ['12,50', 12.5],
    ['12.50', 12.5],
    ['1200', 1200],
    ['-3,5', -3.5],
  ])('reads "%s" as %d', (text, expectedAmount) => {
    expect(parseAmount(text)).toBe(expectedAmount);
  });

  it.each(['', 'abc', '12,50 €', '1.234,56', '1.234', '12,5,0'])(
    'refuses "%s"',
    text => {
      expect(parseAmount(text)).toBeNaN();
    },
  );
});

describe('toAmountText', () => {
  it('rounds a saved amount to a text that the form accepts', () => {
    expect(toAmountText(33.3333)).toBe('33.33');
  });
});

describe('formatEuro', () => {
  it.each([
    [750, '750,00 €'],
    [33.3333, '33,33 €'],
  ])('writes %d with a comma and two decimals', (amount, expectedText) => {
    expect(formatEuro(amount)).toBe(expectedText);
  });
});

describe('amountSchema', () => {
  const schema = amountSchema({ required: 'required', invalid: 'invalid' });

  it('accepts an amount with a comma', async () => {
    await expect(schema.isValid('12,50')).resolves.toBe(true);
  });

  it('tells an amount that is not valid from an absent one', async () => {
    await expect(schema.validate('1.234')).rejects.toThrow('invalid');
    await expect(schema.validate(undefined)).rejects.toThrow('required');
  });
});

describe('amountAboveZeroSchema', () => {
  const schema = amountAboveZeroSchema(((key: string) => key) as TFunction);

  it.each(['0', '-5', undefined])(
    'refuses %s as not above zero',
    async text => {
      await expect(schema.validate(text)).rejects.toThrow(
        'validation:amountAboveZero',
      );
    },
  );

  it('accepts the smallest amount', async () => {
    await expect(schema.isValid('0,01')).resolves.toBe(true);
  });
});
