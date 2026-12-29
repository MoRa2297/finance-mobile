import type { TCalendarMonth } from '@/utils/date';

export const budgetKeys = {
  all: ['budgets'] as const,
  // The other stores refresh these lists too: a budget shows its category and
  // the sum of its expenses.
  lists: () => [...budgetKeys.all, 'list'] as const,
  listByMonth: (month: TCalendarMonth) =>
    [...budgetKeys.lists(), { month }] as const,
  mutations: {
    create: () => [...budgetKeys.all, 'create'] as const,
    update: () => [...budgetKeys.all, 'update'] as const,
    delete: () => [...budgetKeys.all, 'delete'] as const,
  },
};
