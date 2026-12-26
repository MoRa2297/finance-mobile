import type { UseQueryResult } from '@tanstack/react-query';

import { getStatusCode } from './api-error';

export type TLoadState = 'loading' | 'error' | 'notFound' | 'ready';

type TLoadableQuery = Pick<
  UseQueryResult,
  'data' | 'error' | 'fetchStatus' | 'isPlaceholderData' | 'refetch'
>;

// Without a network, a placeholder of another month would stay on the screen.
const isMissing = (query: TLoadableQuery): boolean =>
  query.data === undefined ||
  (query.isPlaceholderData && query.fetchStatus === 'paused');

// Without a network a query pauses and reports no error. So a query with no
// data that is not fetching has failed, or waits for the network.
export const getLoadState = (queries: TLoadableQuery[]): TLoadState => {
  const missingQueries = queries.filter(isMissing);
  if (missingQueries.length === 0) return 'ready';
  if (missingQueries.some(query => getStatusCode(query.error) === 404)) {
    return 'notFound';
  }
  return missingQueries.every(query => query.fetchStatus === 'fetching')
    ? 'loading'
    : 'error';
};

export const refetchMissing = (queries: TLoadableQuery[]): void =>
  queries.filter(isMissing).forEach(query => query.refetch());
