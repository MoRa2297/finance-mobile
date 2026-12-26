import { act, renderHook, waitFor } from '@testing-library/react-native';
import { SheetManager } from 'react-native-actions-sheet';

import '@/i18n';
import { AppProviders } from '@/test/app-providers';
import { FakeApiFailure, getWrites, installFakeApi } from '@/test/fake-api';
import { useTransactionForm } from './useTransactionForm';

const mockRouteParams = { id: '5' };
jest.mock('expo-router', () => ({
  useLocalSearchParams: () => mockRouteParams,
  useRouter: () => ({ back: jest.fn() }),
}));

const BANK_ACCOUNTS = [
  { id: 1, name: 'Checking' },
  { id: 2, name: 'Savings' },
];

const buildTransaction = (overrides: object) => ({
  id: 5,
  amount: 20,
  date: '2026-01-15T00:00:00.000Z',
  description: 'Gym',
  note: '',
  bankAccountId: 1,
  cardAccountId: null,
  card: null,
  category: null,
  transferDetailId: null,
  transferDetail: null,
  recurrent: false,
  recurringRule: null,
  ...overrides,
});

const renderEditForm = async (transaction: object) => {
  const requests = installFakeApi(({ url }) => {
    if (url === '/bank-accounts') return BANK_ACCOUNTS;
    if (url === '/cards') return [];
    return transaction;
  });
  const { result } = renderHook(() => useTransactionForm(), {
    wrapper: AppProviders,
  });
  await waitFor(() => expect(result.current.loadState).toBe('ready'));
  return { requests, result };
};

describe('useTransactionForm, on an existing transaction', () => {
  it('saves only that transaction, and leaves its recurrence alone', async () => {
    const { requests, result } = await renderEditForm(
      buildTransaction({
        type: 'EXPENSE',
        category: { id: 3, name: 'Sport' },
        recurrent: true,
        recurringRuleId: 8,
        recurringRule: { frequency: 'MONTHLY', endDate: '2027-01-01' },
      }),
    );

    await act(async () => {
      await result.current.formik.setFieldValue('money', '12,50');
    });
    await act(() => result.current.handleSubmit());

    await waitFor(() => expect(getWrites(requests)).toHaveLength(1));
    expect(getWrites(requests)).toEqual([
      {
        method: 'put',
        url: '/transactions/5',
        params: undefined,
        body: {
          amount: 12.5,
          date: '2026-01-15T00:00:00.000Z',
          description: 'Gym',
          note: '',
          type: 'EXPENSE',
          categoryId: 3,
          bankAccountId: 1,
          cardAccountId: null,
        },
      },
    ]);
  });

  it('keeps a card that the card list does not have yet', async () => {
    const { requests, result } = await renderEditForm(
      buildTransaction({
        type: 'EXPENSE',
        category: { id: 3, name: 'Sport' },
        cardAccountId: 9,
        card: { id: 9, name: 'New card' },
      }),
    );

    await act(() => result.current.handleSubmit());

    await waitFor(() => expect(getWrites(requests)).toHaveLength(1));
    expect(getWrites(requests)[0].body).toMatchObject({ cardAccountId: 9 });
  });

  it('keeps both accounts of a transfer opened from the arrival row', async () => {
    const { requests, result } = await renderEditForm(
      buildTransaction({
        type: 'TRANSFER',
        bankAccountId: 2,
        transferDetailId: 42,
        transferDetail: { id: 42, fromAccountId: 1, toAccountId: 2 },
      }),
    );

    await act(() => result.current.handleSubmit());

    await waitFor(() => expect(getWrites(requests)).toHaveLength(1));
    expect(getWrites(requests)).toEqual([
      {
        method: 'put',
        url: '/transactions/transfer/42',
        params: undefined,
        body: {
          amount: 20,
          date: '2026-01-15T00:00:00.000Z',
          description: 'Gym',
          note: '',
          fromAccountId: 1,
          toAccountId: 2,
        },
      },
    ]);
  });

  it('never creates a transaction when the record did not load', async () => {
    const requests = installFakeApi(({ method, url }) => {
      if (method === 'get' && url === '/transactions/5') {
        throw new FakeApiFailure(500);
      }
      return method === 'get' ? [] : { id: 5 };
    });
    const { result } = renderHook(() => useTransactionForm(), {
      wrapper: AppProviders,
    });
    await waitFor(() => expect(result.current.loadState).toBe('error'));

    await act(async () => {
      await result.current.formik.setValues({
        ...result.current.formik.values,
        money: '10',
        description: 'Gym',
      });
    });
    const showSheet = jest.spyOn(SheetManager, 'show');
    showSheet.mockResolvedValueOnce({ bankAccount: BANK_ACCOUNTS[0] });
    await act(() => result.current.handleOpenBankAccountSheet());
    showSheet.mockResolvedValueOnce({ item: { id: 3, name: 'Sport' } });
    await act(() => result.current.handleOpenCategorySheet());
    await act(() => result.current.handleSubmit());

    await waitFor(() => expect(getWrites(requests)).toHaveLength(1));
    expect(getWrites(requests)[0]).toMatchObject({
      method: 'put',
      url: '/transactions/5',
    });
  });

  it('keeps the date when the person closes the sheet without a choice', async () => {
    const { result } = await renderEditForm(
      buildTransaction({ type: 'EXPENSE' }),
    );
    jest.spyOn(SheetManager, 'show').mockResolvedValueOnce(undefined);

    await act(() => result.current.handleOpenDatePicker());

    expect(result.current.formik.values.date).toBe('15-01-2026');
  });

  it('does not open again a row that the server deleted', async () => {
    let isRowDeleted = false;
    installFakeApi(({ url }) => {
      if (url !== '/transactions/5') return [];
      if (isRowDeleted) throw new FakeApiFailure(404);
      return buildTransaction({ type: 'EXPENSE' });
    });
    const openForm = () =>
      renderHook(() => useTransactionForm(), { wrapper: AppProviders });
    const firstForm = openForm();
    await waitFor(() =>
      expect(firstForm.result.current.loadState).toBe('ready'),
    );

    firstForm.unmount();
    isRowDeleted = true;
    // The cache removes an unused detail in a timer, not at the unmount.
    await new Promise(resolve => setTimeout(resolve, 0));
    const secondForm = openForm();

    await waitFor(() =>
      expect(secondForm.result.current.loadState).toBe('notFound'),
    );
  });

  it('settles on an error when only the cards did not load', async () => {
    installFakeApi(({ url }) => {
      if (url === '/cards') throw new FakeApiFailure(500);
      if (url === '/bank-accounts') return BANK_ACCOUNTS;
      return buildTransaction({ type: 'EXPENSE' });
    });
    let renderCount = 0;
    const { result } = renderHook(
      () => {
        renderCount += 1;
        if (renderCount > 100) throw new Error('The form renders without end');
        return useTransactionForm();
      },
      { wrapper: AppProviders },
    );

    await waitFor(() => expect(result.current.loadState).toBe('error'));
  });
});
