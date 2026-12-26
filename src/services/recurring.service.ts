import apiClient from './api-client';
import { Frequency, RecurringRuleWithRelations } from '@/types';

type TReadOnlyRuleField =
  | 'type'
  | 'startDate'
  | 'dayOfMonth'
  | 'dayOfWeek'
  | 'bankAccountId'
  | 'cardAccountId'
  | 'fromAccountId'
  | 'toAccountId';

export type UpdateRecurringRulePayload = {
  description?: string;
  amount?: number;
  frequency?: Frequency;
  endDate?: string;
  note?: string;
  isActive?: boolean;
  categoryId?: number;
} & Partial<Record<TReadOnlyRuleField, never>>;

interface IRecurringRulesResponse {
  data: RecurringRuleWithRelations[];
  meta: { total: number };
}

interface IRecurringRuleList {
  rules: RecurringRuleWithRelations[];
  total: number;
}

// The highest `limit` that the API accepts.
const MAX_PAGE_SIZE = 100;

const recurringService = {
  getRecurringRules: async (
    { isActive }: { isActive: boolean },
    signal?: AbortSignal,
  ): Promise<IRecurringRuleList> => {
    const { data } = await apiClient.get<IRecurringRulesResponse>(
      '/recurring',
      {
        params: { isActive, limit: MAX_PAGE_SIZE },
        signal,
      },
    );
    return { rules: data.data, total: data.meta.total };
  },

  getRecurringRule: async (
    id: number,
    signal?: AbortSignal,
  ): Promise<RecurringRuleWithRelations> => {
    const { data } = await apiClient.get<RecurringRuleWithRelations>(
      `/recurring/${id}`,
      { signal },
    );
    return data;
  },

  updateRecurringRule: async (
    id: number,
    payload: UpdateRecurringRulePayload,
  ): Promise<void> => {
    await apiClient.put(`/recurring/${id}`, payload);
  },

  deleteRecurringRule: async (id: number): Promise<void> => {
    await apiClient.delete(`/recurring/${id}`);
  },
};

export default recurringService;
