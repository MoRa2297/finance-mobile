export const recurringKeys = {
  all: ['recurring'] as const,
  // The other stores refresh these lists too: a rule shows the names of its
  // account, card and category, and a new movement can create a rule.
  lists: () => [...recurringKeys.all, 'list'] as const,
  listByStatus: ({ isActive }: { isActive: boolean }) =>
    [...recurringKeys.lists(), { isActive }] as const,
  detail: (id: number) => [...recurringKeys.all, 'detail', id] as const,
  mutations: {
    update: () => [...recurringKeys.all, 'update'] as const,
    delete: () => [...recurringKeys.all, 'delete'] as const,
  },
};
