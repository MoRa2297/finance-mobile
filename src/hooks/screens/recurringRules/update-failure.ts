import { isNotFoundError } from '@/utils/api-error';

export type TUpdateFailure = 'notFound' | 'failed';

export const getUpdateFailure = (error: unknown): TUpdateFailure | null => {
  if (!error) return null;
  return isNotFoundError(error) ? 'notFound' : 'failed';
};
