import { useTranslation } from 'react-i18next';
import { SheetManager } from 'react-native-actions-sheet';

import { useCreateBudget } from '@/stores/budget';
import type { Category } from '@/types';
import { parseAmount } from '@/utils/amount';
import { getSelectableCategories } from '@/utils/selectable-categories';
import { useWriteThenClose } from '@hooks/common';
import { getCreateFailureKeys } from './budget-failure-key';
import { buildNewBudgetSchema } from './budget-form-schema';
import { useFormWithFieldErrors } from './useFormWithFieldErrors';

interface INewBudgetValues {
  amount: string;
  category: Pick<Category, 'id' | 'name'> | null;
}

export interface INewBudgetFormOptions {
  categories: Category[];
  categoryIdsWithBudget: number[];
  /** The two lists are being read again. */
  isReadingAgain: boolean;
  /** The last reading of a list failed. */
  hasOldData: boolean;
}

const EMPTY_VALUES: INewBudgetValues = { amount: '', category: null };

const getNoAvailableCategoryKey = ({
  categories,
  categoryIdsWithBudget,
  isReadingAgain,
  hasOldData,
}: INewBudgetFormOptions): string | null => {
  const categoriesWithoutBudget = getSelectableCategories({
    categories,
    type: 'EXPENSE',
    excludedCategoryIds: categoryIdsWithBudget,
  });
  if (categoriesWithoutBudget.length > 0) return null;

  if (isReadingAgain) return 'common:loading';
  if (hasOldData) return 'budgetsPage:form.categoriesNotUpToDate';
  return getSelectableCategories({ categories, type: 'EXPENSE' }).length === 0
    ? 'budgetsPage:form.noExpenseCategories'
    : 'budgetsPage:form.allCategoriesHaveBudget';
};

export const useNewBudgetForm = (options: INewBudgetFormOptions) => {
  const { categoryIdsWithBudget } = options;
  const { t } = useTranslation();
  const createBudget = useCreateBudget();
  const { closePage, writeThenClose } = useWriteThenClose();

  // The new list arrives before the page closes, and the category just used is
  // no longer free.
  const isSavingOrSaved = createBudget.isPending || createBudget.isSuccess;
  const noAvailableCategoryKey = isSavingOrSaved
    ? null
    : getNoAvailableCategoryKey(options);
  const categoryErrorKey =
    noAvailableCategoryKey ?? 'validation:categoryRequired';

  const saveBudget = ({ amount, category }: INewBudgetValues) => {
    if (!category) return;
    writeThenClose({
      mutate: createBudget.mutate,
      variables: { categoryId: category.id, amount: parseAmount(amount) },
    });
  };

  const { values, fieldErrors, setFieldValue, handleSave } =
    useFormWithFieldErrors({
      initialValues: EMPTY_VALUES,
      validationSchema: buildNewBudgetSchema({ t, categoryErrorKey }),
      onSave: saveBudget,
    });

  // The lists can change after the check, and the reason with them.
  const categoryError = fieldErrors.category && t(categoryErrorKey);

  const failureKeys =
    createBudget.error && getCreateFailureKeys(createBudget.error);
  const saveFailure = failureKeys && {
    title: t(failureKeys.titleKey),
    reason: t(failureKeys.reasonKey),
  };

  const handleAmountChange = (amount: string) =>
    setFieldValue('amount', amount);

  const handleOpenCategorySheet = async () => {
    const result = await SheetManager.show('select-category-sheet', {
      payload: { type: 'EXPENSE', excludedCategoryIds: categoryIdsWithBudget },
    });
    if (result?.item) setFieldValue('category', result.item);
  };

  return {
    values,
    amountError: fieldErrors.amount,
    categoryError,
    noAvailableCategoryKey,
    isSaving: createBudget.isPending,
    saveFailure,
    handleAmountChange,
    handleOpenCategorySheet,
    handleSave,
    handleCancel: closePage,
    handleSaveFailureClose: createBudget.reset,
  };
};
