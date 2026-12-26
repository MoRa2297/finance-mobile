import { act, renderHook, waitFor } from '@testing-library/react-native';
import dayjs from 'dayjs';

import '@/i18n';
import { AppProviders } from '@/test/app-providers';
import { installFakeApi } from '@/test/fake-api';
import { useBankAccountsScreen } from './useBankAccountsScreen';

jest.mock('expo-router', () => ({
  useRouter: () => ({ push: jest.fn() }),
}));

const buildExpense = (id: number, amount: number, date: string) => ({
  id,
  amount,
  date: `${date}T00:00:00.000Z`,
  type: 'EXPENSE',
  bankAccountId: 1,
  transferDetail: null,
});

describe('useBankAccountsScreen', () => {
  it('counts only the expenses of the month as soon as it is selected', async () => {
    installFakeApi(({ url }) =>
      url === '/transactions'
        ? {
            data: [
              buildExpense(1, 10, '2026-01-31'),
              buildExpense(2, 5, '2026-02-01'),
            ],
            meta: { totalPages: 1 },
          }
        : [{ id: 1, name: 'Checking', startingBalance: 100 }],
    );
    const { result } = renderHook(() => useBankAccountsScreen(), {
      wrapper: AppProviders,
    });
    await waitFor(() => expect(result.current.loadState).toBe('ready'));

    act(() =>
      result.current.handleSelectMonth({
        id: 1,
        month: 'January',
        year: 2026,
        date: dayjs('2026-01-01'),
      }),
    );

    expect(result.current.totSpent).toBe(10);
    expect(result.current.totResidue).toBe(90);
  });
});
