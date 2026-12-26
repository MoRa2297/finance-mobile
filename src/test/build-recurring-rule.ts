import type {
  BankAccount,
  Category,
  RecurringRuleWithRelations,
} from '@/types';

export const buildCategory = (overrides: Partial<Category>): Category => ({
  id: 3,
  name: 'Home',
  colorId: '1',
  iconId: '1',
  userId: 1,
  type: 'EXPENSE',
  categoryIcon: { id: 1, iconName: 'home-outline' },
  categoryColor: { id: 1, hexCode: '#319FB6' },
  ...overrides,
});

export const buildBankAccount = (
  overrides: Partial<BankAccount>,
): BankAccount => ({
  id: 1,
  name: 'Main',
  startingBalance: 0,
  userId: 1,
  colorId: 1,
  bankTypeId: 1,
  bankAccountTypeId: 1,
  bankType: null,
  bankAccountType: null,
  color: null,
  ...overrides,
});

export const buildRule = (
  overrides: Partial<RecurringRuleWithRelations>,
): RecurringRuleWithRelations => ({
  id: 1,
  type: 'EXPENSE',
  description: 'Rent',
  note: '',
  amount: 750,
  frequency: 'MONTHLY',
  isActive: true,
  startDate: '2026-01-15T00:00:00.000Z',
  endDate: null,
  dayOfMonth: null,
  dayOfWeek: null,
  lastGeneratedDate: null,
  categoryId: null,
  bankAccountId: null,
  cardAccountId: null,
  fromAccountId: null,
  toAccountId: null,
  category: buildCategory({}),
  bankAccount: { id: 1, name: 'Main' },
  card: null,
  fromAccount: null,
  toAccount: null,
  ...overrides,
});
