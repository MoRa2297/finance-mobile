import type { Category } from '@/types';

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
