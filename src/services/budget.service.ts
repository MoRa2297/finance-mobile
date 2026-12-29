import apiClient from './api-client';
import type { IBudget } from '@/types';
import type { TCalendarMonth } from '@/utils/date';

export interface ICreateBudgetPayload {
  categoryId: number;
  amount: number;
}

export interface IUpdateBudgetPayload {
  amount: number;
}

const budgetService = {
  getBudgets: async (
    month: TCalendarMonth,
    signal?: AbortSignal,
  ): Promise<IBudget[]> => {
    const { data } = await apiClient.get<IBudget[]>('/budgets', {
      params: { month },
      signal,
    });
    return data;
  },

  createBudget: async (payload: ICreateBudgetPayload): Promise<void> => {
    await apiClient.post('/budgets', payload);
  },

  updateBudget: async (
    id: number,
    payload: IUpdateBudgetPayload,
  ): Promise<void> => {
    await apiClient.put(`/budgets/${id}`, payload);
  },

  deleteBudget: async (id: number): Promise<void> => {
    await apiClient.delete(`/budgets/${id}`);
  },
};

export default budgetService;
