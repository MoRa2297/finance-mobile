import AsyncStorage from '@react-native-async-storage/async-storage';
import { renderHook } from '@testing-library/react-native';

import { queryClient } from '@config/queryClient';
import { useAuthStore, useSessionStatus } from '@/stores';
import { installFakeApi } from '@/test/fake-api';
import { AUTH_STORAGE_KEY } from './auth.constants';
import { useSessionReadStore } from './useSessionReadStore';

describe('useAuthStore, when the saved session cannot be read', () => {
  const savedSession = '{"state":{"token":"token"},"version":0}';

  beforeEach(async () => {
    useSessionReadStore.setState({ isSessionRead: false });
    await AsyncStorage.setItem(AUTH_STORAGE_KEY, savedSession);
    jest
      .mocked(AsyncStorage.getItem)
      .mockRejectedValueOnce(new Error('storage unavailable'));

    await useAuthStore.persist.rehydrate();
  });

  it('ends the read as signed out', () => {
    const { result } = renderHook(() => useSessionStatus());

    expect(result.current).toBe('signedOut');
  });

  it('keeps the saved session on the device', async () => {
    await expect(AsyncStorage.getItem(AUTH_STORAGE_KEY)).resolves.toBe(
      savedSession,
    );
  });
});

describe('useAuthStore, at the start of a session', () => {
  it.each([
    {
      name: 'login',
      start: () => useAuthStore.getState().login('a@b.test', 'password'),
    },
    {
      name: 'register',
      start: () =>
        useAuthStore.getState().register({
          email: 'a@b.test',
          password: 'password',
          name: 'Ada',
          surname: '',
          acceptedTerms: true,
        }),
    },
  ])('$name removes the data of the user before', async ({ start }) => {
    installFakeApi(() => ({ accessToken: 'token', user: { id: 2 } }));
    queryClient.setQueryData(['bank-accounts'], [{ id: 1 }]);

    await start();

    expect(queryClient.getQueryData(['bank-accounts'])).toBeUndefined();
  });
});
