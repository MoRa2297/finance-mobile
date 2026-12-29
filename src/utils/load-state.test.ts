import { getListLoadState, getLoadState } from './load-state';

describe('getLoadState', () => {
  it('is an error when only the data of another month exist, without a network', () => {
    const query = {
      data: { transactions: [] },
      error: null,
      fetchStatus: 'paused',
      isPlaceholderData: true,
      refetch: jest.fn(),
    } as const;

    expect(getLoadState([query])).toBe('error');
  });
});

describe('getListLoadState', () => {
  const buildListQuery = (
    overrides: Partial<Parameters<typeof getListLoadState>[0]['query']>,
  ) => ({
    data: [],
    error: null,
    fetchStatus: 'idle' as const,
    isPlaceholderData: false,
    isRefetchError: false,
    isRefetching: false,
    isPaused: false,
    refetch: jest.fn(),
    ...overrides,
  });

  it('is loading while an empty list is read again', () => {
    const query = buildListQuery({ isRefetching: true });

    expect(getListLoadState({ query, isEmpty: true })).toBe('loading');
    expect(getListLoadState({ query, isEmpty: false })).toBe('ready');
  });

  it('is an error, which offers a retry, when a list answers 404', () => {
    const query = buildListQuery({
      data: undefined,
      error: Object.assign(new Error(), { statusCode: 404 }),
    });

    expect(getListLoadState({ query, isEmpty: true })).toBe('error');
  });
});
