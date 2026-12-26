import type { RecurringRuleWithRelations } from '@/types';
import {
  getCategoryOrAccountsText,
  isAccountMissing,
  isCategoryMissing,
  isRuleEnded,
} from './RecurringRuleCard.helpers';

const MAIN = { id: 1, name: 'Main' };
const SAVINGS = { id: 2, name: 'Savings' };

const buildRule = (overrides: object) =>
  ({
    type: 'EXPENSE',
    category: null,
    bankAccount: null,
    fromAccount: null,
    toAccount: null,
    ...overrides,
  }) as RecurringRuleWithRelations;

describe('isRuleEnded', () => {
  it.each([
    {
      name: 'ended yesterday',
      endDate: '2026-03-09T00:00:00.000Z',
      ended: true,
    },
    { name: 'ends today', endDate: '2026-03-10T00:00:00.000Z', ended: false },
    { name: 'has no end', endDate: null, ended: false },
  ])('is $ended for a rule that $name', ({ endDate, ended }) => {
    expect(isRuleEnded({ endDate }, '2026-03-10')).toBe(ended);
  });
});

describe('isAccountMissing', () => {
  it.each([
    {
      name: 'an expense with its account',
      rule: { type: 'EXPENSE', bankAccount: MAIN },
      missing: false,
    },
    {
      name: 'an expense without its account',
      rule: { type: 'EXPENSE', bankAccount: null },
      missing: true,
    },
    {
      name: 'a transfer with both accounts',
      rule: { type: 'TRANSFER', fromAccount: MAIN, toAccount: SAVINGS },
      missing: false,
    },
    {
      name: 'a transfer without the first account',
      rule: { type: 'TRANSFER', fromAccount: null, toAccount: SAVINGS },
      missing: true,
    },
    {
      name: 'a transfer without the second account',
      rule: { type: 'TRANSFER', fromAccount: MAIN, toAccount: null },
      missing: true,
    },
  ])('is $missing for $name', ({ rule, missing }) => {
    expect(isAccountMissing(buildRule(rule))).toBe(missing);
  });
});

describe('isCategoryMissing', () => {
  it.each([
    {
      name: 'an expense with its category',
      rule: { type: 'EXPENSE', category: { name: 'Home' } },
      missing: false,
    },
    {
      name: 'an expense without its category',
      rule: { type: 'EXPENSE', category: null },
      missing: true,
    },
    {
      name: 'a transfer, which never has one',
      rule: { type: 'TRANSFER', category: null },
      missing: false,
    },
  ])('is $missing for $name', ({ rule, missing }) => {
    expect(isCategoryMissing(buildRule(rule))).toBe(missing);
  });
});

describe('getCategoryOrAccountsText', () => {
  it('gives nothing for an expense without its category', () => {
    const rule = buildRule({ category: null, bankAccount: MAIN });

    expect(getCategoryOrAccountsText(rule)).toBeNull();
  });

  it('gives nothing for a transfer without one of its accounts', () => {
    const rule = buildRule({
      type: 'TRANSFER',
      fromAccount: MAIN,
      toAccount: null,
    });

    expect(getCategoryOrAccountsText(rule)).toBeNull();
  });
});
