import { getLoadState } from './load-state';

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
