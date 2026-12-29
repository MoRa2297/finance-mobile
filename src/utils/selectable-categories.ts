import type { Category, CategoryType } from '@/types';

interface ISelectableCategoriesOptions {
  categories: Category[];
  type: CategoryType;
  excludedCategoryIds?: number[];
}

export const getSelectableCategories = ({
  categories,
  type,
  excludedCategoryIds = [],
}: ISelectableCategoriesOptions): Category[] =>
  categories.filter(
    category =>
      category.type === type && !excludedCategoryIds.includes(category.id),
  );
