import apiClient from './api-client';
import {
  Transaction,
  CreateTransactionPayload,
  CreateTransferPayload,
  UpdateTransactionPayload,
  UpdateTransferPayload,
  TransactionFilters,
  TransactionMeta,
} from '@/types';

interface ITransactionPage {
  data: Transaction[];
  meta: TransactionMeta;
}

export interface TransferDetailResponse {
  id: number;
  fromTransaction: Transaction;
  toTransaction: Transaction;
  fromAccount: { id: number; name: string };
  toAccount: { id: number; name: string };
}

// The highest `limit` that the API accepts.
const MAX_PAGE_SIZE = 100;

const transactionService = {
  // One page after the other: the API refuses more than 10 requests per second.
  getTransactions: async (
    filters: TransactionFilters = {},
    signal?: AbortSignal,
  ): Promise<Transaction[]> => {
    const transactions: Transaction[] = [];
    let page = 1;
    let totalPages: number;

    do {
      const { data } = await apiClient.get<ITransactionPage>('/transactions', {
        params: { ...filters, page, limit: MAX_PAGE_SIZE },
        signal,
      });
      transactions.push(...data.data);
      totalPages = data.meta.totalPages;
      page += 1;
    } while (page <= totalPages);

    return transactions;
  },

  getTransaction: async (id: number, signal?: AbortSignal) => {
    const { data } = await apiClient.get<Transaction>(`/transactions/${id}`, {
      signal,
    });
    return data;
  },

  createTransaction: async (
    payload: CreateTransactionPayload,
  ): Promise<Transaction> => {
    const { data } = await apiClient.post<Transaction>(
      '/transactions',
      payload,
    );
    return data;
  },

  createTransfer: async (
    payload: CreateTransferPayload,
  ): Promise<TransferDetailResponse> => {
    const { data } = await apiClient.post<TransferDetailResponse>(
      '/transactions/transfer',
      payload,
    );
    return data;
  },

  updateTransaction: async (
    id: number,
    payload: UpdateTransactionPayload,
  ): Promise<Transaction> => {
    const { data } = await apiClient.put<Transaction>(
      `/transactions/${id}`,
      payload,
    );
    return data;
  },

  deleteTransaction: async (id: number): Promise<{ message: string }> => {
    const { data } = await apiClient.delete<{ message: string }>(
      `/transactions/${id}`,
    );
    return data;
  },

  deleteTransfer: async (transferDetailId: number): Promise<void> => {
    await apiClient.delete(`/transactions/transfer/${transferDetailId}`);
  },

  updateTransfer: async (
    transferDetailId: number,
    payload: UpdateTransferPayload,
  ): Promise<TransferDetailResponse> => {
    const { data } = await apiClient.put<TransferDetailResponse>(
      `/transactions/transfer/${transferDetailId}`,
      payload,
    );
    return data;
  },
};

export default transactionService;
