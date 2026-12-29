import { useMutation, useQueryClient } from '@tanstack/react-query';
import transactionService from '@/services/transaction.service';
import { transactionKeys } from './transaction.keys';
import { budgetKeys } from '@/stores/budget/budget.keys';
import { recurringKeys } from '@/stores/recurring/recurring.keys';
import {
  CreateTransactionPayload,
  CreateTransferPayload,
  UpdateTransactionPayload,
  UpdateTransferPayload,
  Transaction,
} from '@/types';

// ─── useCreateTransaction ──────────────────────────────────────────────────────

export const useCreateTransaction = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: transactionKeys.mutations.create(),
    mutationFn: (payload: CreateTransactionPayload) =>
      transactionService.createTransaction(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: transactionKeys.lists() });
      queryClient.invalidateQueries({ queryKey: recurringKeys.lists() });
      queryClient.invalidateQueries({ queryKey: budgetKeys.lists() });
    },
  });
};

// ─── useCreateTransfer ─────────────────────────────────────────────────────────

export const useCreateTransfer = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: transactionKeys.mutations.createTransfer(),
    mutationFn: (payload: CreateTransferPayload) =>
      transactionService.createTransfer(payload),
    onSuccess: () => {
      // A transfer creates two transactions server-side — local cache update
      // is not reliable here, so a targeted refetch is the correct approach
      queryClient.invalidateQueries({ queryKey: transactionKeys.lists() });
      queryClient.invalidateQueries({ queryKey: recurringKeys.lists() });
    },
  });
};

// ─── useUpdateTransaction ──────────────────────────────────────────────────────

export const useUpdateTransaction = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: transactionKeys.mutations.update(),
    mutationFn: ({
      id,
      payload,
    }: {
      id: number;
      payload: UpdateTransactionPayload;
    }) => transactionService.updateTransaction(id, payload),
    onSuccess: () => {
      // The edit can move the transaction to the list of another month or account
      queryClient.invalidateQueries({ queryKey: transactionKeys.lists() });
      queryClient.invalidateQueries({ queryKey: budgetKeys.lists() });
    },
  });
};

// ─── useUpdateTransfer ─────────────────────────────────────────────────────────

export const useUpdateTransfer = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: transactionKeys.mutations.updateTransfer(),
    mutationFn: ({
      transferDetailId,
      payload,
    }: {
      transferDetailId: number;
      payload: UpdateTransferPayload;
    }) => transactionService.updateTransfer(transferDetailId, payload),
    onSuccess: () => {
      // Both legs are recreated server-side — invalidate all lists
      queryClient.invalidateQueries({ queryKey: transactionKeys.lists() });
    },
  });
};

// ─── useDeleteTransaction ──────────────────────────────────────────────────────

export const useDeleteTransaction = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: transactionKeys.mutations.delete(),
    mutationFn: (id: number) => transactionService.deleteTransaction(id),
    onSuccess: (_, deletedId) => {
      // Remove the deleted transaction from all cached lists
      queryClient.setQueriesData<Transaction[]>(
        { queryKey: transactionKeys.lists() },
        old => old?.filter(t => t.id !== deletedId),
      );
      // Drop the detail cache entry entirely
      queryClient.removeQueries({
        queryKey: transactionKeys.detail(deletedId),
      });
      queryClient.invalidateQueries({ queryKey: budgetKeys.lists() });
    },
  });
};

// ─── useDeleteTransfer ─────────────────────────────────────────────────────────

export const useDeleteTransfer = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: transactionKeys.mutations.deleteTransfer(),
    mutationFn: (transferDetailId: number) =>
      transactionService.deleteTransfer(transferDetailId),
    onSuccess: () => {
      // Both legs are gone — invalidate all lists
      queryClient.invalidateQueries({ queryKey: transactionKeys.lists() });
    },
  });
};
