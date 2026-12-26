import { isUnansweredError } from '@/utils/api-error';

/** For a write that can succeed at a new try. A 404 has its own text. */
export const getFailureAdviceKey = (error: unknown): string =>
  isUnansweredError(error) ? 'common:checkConnection' : 'common:tryLater';
