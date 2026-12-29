import type { Category } from './Category';

export interface IBudget {
  id: number;
  /** The limit of each month. */
  amount: number;
  spent: number;
  remaining: number;
  category: Category;
}
