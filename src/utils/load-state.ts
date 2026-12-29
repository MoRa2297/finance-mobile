import type { UseQueryResult } from '@tanstack/react-query';

import { isNotFoundError } from './api-error';

export type TLoadState = 'loading' | 'error' | 'notFound' | 'ready';

type TLoadableQuery = Pick<
  UseQueryResult,
  'data' | 'error' | 'fetchStatus' | 'isPlaceholderData' | 'refetch'
>;

type TListQuery = TLoadableQuery &
  Pick<UseQueryResult, 'isRefetchError' | 'isRefetching' | 'isPaused'>;

// Without a network, a placeholder of another month would stay on the screen.
const isMissing = (query: TLoadableQuery): boolean =>
  query.data === undefined ||
  (query.isPlaceholderData && query.fetchStatus === 'paused');

// Without a network a query pauses and reports no error. So a query with no
// data that is not fetching has failed, or waits for the network.
export const getLoadState = (queries: TLoadableQuery[]): TLoadState => {
  const missingQueries = queries.filter(isMissing);
  if (missingQueries.length === 0) return 'ready';
  if (missingQueries.some(query => isNotFoundError(query.error))) {
    return 'notFound';
  }
  return missingQueries.every(query => query.fetchStatus === 'fetching')
    ? 'loading'
    : 'error';
};

/** Only a single item can be deleted. A list that answers 404 has failed. */
export const getLoadStateWithoutNotFound = (
  queries: TLoadableQuery[],
): Exclude<TLoadState, 'notFound'> => {
  const loadState = getLoadState(queries);
  return loadState === 'notFound' ? 'error' : loadState;
};

/** The query that has no data and stopped: it failed, or waits for the network. */
export const findStoppedQuery = <TQuery extends TLoadableQuery>(
  queries: TQuery[],
): TQuery | undefined =>
  queries.find(query => isMissing(query) && query.fetchStatus !== 'fetching');

export const refetchMissing = (queries: TLoadableQuery[]): void =>
  queries.filter(isMissing).forEach(query => query.refetch());

export const isShowingOldData = (query: TListQuery): boolean =>
  query.isRefetchError || query.isPaused;

export const getListLoadState = ({
  query,
  isEmpty,
}: {
  query: TListQuery;
  isEmpty: boolean;
}): Exclude<TLoadState, 'notFound'> => {
  // An empty list can be old: during its refetch it cannot say that it is empty.
  if (isEmpty && query.isRefetching) return 'loading';

  return getLoadStateWithoutNotFound([query]);
};
