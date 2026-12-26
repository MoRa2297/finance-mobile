import { onlineManager } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react-native';

import '@/i18n';
import { AppProviders } from '@/test/app-providers';
import { FakeApiFailure, getWrites, installFakeApi } from '@/test/fake-api';
import { useBankAccountForm } from './useBankAccountForm';

const mockRouteParams = { id: '5' };
jest.mock('expo-router', () => ({
  useLocalSearchParams: () => mockRouteParams,
  useRouter: () => ({ back: jest.fn() }),
}));

const ACCOUNT = { id: 5, name: 'Checking', startingBalance: 100, colorId: 1 };

const renderEditForm = () =>
  renderHook(() => useBankAccountForm(), { wrapper: AppProviders });

afterEach(() => onlineManager.setOnline(true));

describe('useBankAccountForm, on an existing account', () => {
  it('never creates an account, even when the record did not load', async () => {
    const requests = installFakeApi(({ method, url }) => {
      if (method === 'get' && url === '/bank-accounts/5') {
        throw new FakeApiFailure(500);
      }
      return method === 'get' ? [] : ACCOUNT;
    });
    const { result } = renderEditForm();
    await waitFor(() => expect(result.current.loadState).toBe('error'));

    await act(async () => {
      await result.current.formik.setValues({
        name: 'Checking',
        startingBalance: '100',
        color: '',
        bankType: { id: 1, name: 'Bank', imageUrl: '' },
        accountType: { id: 1, name: 'checking' },
      });
    });
    await act(() => result.current.handleSubmit());

    await waitFor(() => expect(getWrites(requests)).toHaveLength(1));
    expect(getWrites(requests)[0]).toMatchObject({
      method: 'put',
      url: '/bank-accounts/5',
    });
  });

  it('loads the record when the user tries again after an error', async () => {
    let isServerDown = true;
    installFakeApi(({ url }) => {
      if (isServerDown) throw new FakeApiFailure(500);
      return url === '/bank-accounts/5' ? ACCOUNT : [];
    });
    const { result } = renderEditForm();
    await waitFor(() => expect(result.current.loadState).toBe('error'));

    isServerDown = false;
    act(() => result.current.handleRetryLoad());

    await waitFor(() => expect(result.current.loadState).toBe('ready'));
    expect(result.current.formik.values.name).toBe('Checking');
  });

  it('reports an error, and not an endless load, without a network', async () => {
    onlineManager.setOnline(false);
    installFakeApi(() => []);

    const { result } = renderEditForm();

    await waitFor(() => expect(result.current.loadState).toBe('error'));
  });
});
