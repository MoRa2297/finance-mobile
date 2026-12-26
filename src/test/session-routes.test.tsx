import { act } from '@testing-library/react-native';
import { Slot } from 'expo-router';
import { renderRouter, screen } from 'expo-router/testing-library';
import { Text } from 'react-native';

import AuthLayout from '@/app/(auth)/_layout';
import Index from '@/app/index';
import { useAuthStore } from '@/stores';
import { useSessionReadStore } from '@/stores/auth/useSessionReadStore';
import { AppProviders } from './app-providers';
import { installFakeApi } from './fake-api';

const OTHER_ROUTES = [
  'transaction',
  'profile',
  'bank-accounts/index',
  'bank-accounts/bank-account-detail',
  'bank-accounts/bank-account-form',
  'bank-cards/index',
  'bank-cards/bank-card-detail',
  'bank-cards/bank-card-form',
  'recurring-rules/index',
  'recurring-rules/recurring-rule-form',
];

const startAppAt = (initialUrl: string) =>
  renderRouter(
    {
      _layout: () => (
        <AppProviders>
          <Slot />
        </AppProviders>
      ),
      index: Index,
      '(auth)/_layout': AuthLayout,
      '(auth)/(tabs)/_layout': () => <Slot />,
      '(auth)/(tabs)/index': () => <Text>Home</Text>,
      '(auth)/categories': () => <Text>Categories</Text>,
      '(unauth)/login': () => <Text>Login</Text>,
      ...Object.fromEntries(
        OTHER_ROUTES.map(route => [`(auth)/${route}`, () => null]),
      ),
    },
    { initialUrl },
  );

beforeEach(() => {
  installFakeApi(() => []);
  useSessionReadStore.setState({ isSessionRead: true });
  useAuthStore.setState({ isAuthenticated: false, token: null });
});

describe('the routes', () => {
  it('send a user without a session to the login', async () => {
    startAppAt('/categories');

    expect(await screen.findByText('Login')).toBeTruthy();
    expect(screen.queryByText('Categories')).toBeNull();
  });

  it('send the user to the login when the session ends', async () => {
    useAuthStore.setState({ isAuthenticated: true, token: 'token' });
    startAppAt('/categories');
    expect(await screen.findByText('Categories')).toBeTruthy();

    act(() => useAuthStore.getState().logout());

    expect(await screen.findByText('Login')).toBeTruthy();
  });

  it.each([
    { url: '/', screenText: 'Home' },
    { url: '/categories', screenText: 'Categories' },
  ])(
    'wait for the saved session before they open $url',
    async ({ url, screenText }) => {
      useSessionReadStore.setState({ isSessionRead: false });
      startAppAt(url);
      expect(screen.queryByText('Login')).toBeNull();

      await act(async () => {
        useAuthStore.setState({ isAuthenticated: true, token: 'token' });
        useSessionReadStore.setState({ isSessionRead: true });
      });

      expect(await screen.findByText(screenText)).toBeTruthy();
    },
  );
});
