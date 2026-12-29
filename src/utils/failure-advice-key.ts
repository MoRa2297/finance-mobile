import type { UseQueryResult } from '@tanstack/react-query';

import { isRetryableError, isUnansweredError } from './api-error';

/** What a person can do after a failure. A 404 often needs its own text. */
export const getFailureAdviceKey = (error: unknown): string => {
  if (isUnansweredError(error)) return 'common:checkConnection';
  return isRetryableError(error) ? 'common:tryLater' : 'common:requestRefused';
};

/** The error of a paused query is old: now the network is missing. */
export const getLoadFailureAdviceKey = (
  query: Pick<UseQueryResult, 'error' | 'isPaused'>,
): string =>
  query.isPaused ? 'common:checkConnection' : getFailureAdviceKey(query.error);
