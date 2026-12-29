import { useMutation, useQueryClient } from '@tanstack/react-query';
import categoryService from '@/services/category.service';
import { categoryKeys } from './category.keys';
import { budgetKeys } from '@/stores/budget/budget.keys';
import { recurringKeys } from '@/stores/recurring/recurring.keys';
import { EditCategory } from '@/types';

export const useCreateCategory = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: EditCategory) =>
      categoryService.createCategory(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: categoryKeys.lists() });
    },
  });
};

export const useUpdateCategory = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: EditCategory }) =>
      categoryService.updateCategory(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: categoryKeys.lists() });
      queryClient.invalidateQueries({ queryKey: recurringKeys.lists() });
      queryClient.invalidateQueries({ queryKey: budgetKeys.lists() });
    },
  });
};

export const useDeleteCategory = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => categoryService.deleteCategory(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: categoryKeys.lists() });
      queryClient.invalidateQueries({ queryKey: recurringKeys.lists() });
      queryClient.invalidateQueries({ queryKey: budgetKeys.lists() });
    },
  });
};
