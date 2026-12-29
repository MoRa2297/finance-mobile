import { render, screen } from '@testing-library/react-native';

import HomeScreen from '@/app/(auth)/(tabs)/index';
import BankAccountsScreen from '@/app/(auth)/bank-accounts/index';
import BankAccountDetailScreen from '@/app/(auth)/bank-accounts/bank-account-detail';
import '@/i18n';
import { useUIStore } from '@/stores';
import { AppProviders } from './app-providers';
import { FakeApiFailure, installFakeApi } from './fake-api';
import { UiKittenProviders } from './ui-kitten-providers';

jest.mock('expo-router', () => ({
  useLocalSearchParams: () => ({ id: '1' }),
  useRouter: () => ({ push: jest.fn() }),
}));

const ACCOUNT = { id: 1, name: 'Checking', startingBalance: 100 };

describe('the screens with a balance', () => {
  it('hides the amounts of the home when the app hides the money', async () => {
    useUIStore.setState({ moneyIsVisible: false });
    installFakeApi(({ url }) =>
      url === '/transactions' ? { data: [], meta: { total: 0 } } : [ACCOUNT],
    );

    render(
      <UiKittenProviders>
        <AppProviders>
          <HomeScreen />
        </AppProviders>
      </UiKittenProviders>,
    );

    expect((await screen.findAllByText('--')).length).toBeGreaterThan(0);
    expect(screen.queryByText(/€/)).toBeNull();
  });

  it.each([
    { name: 'home', Screen: HomeScreen },
    { name: 'account list', Screen: BankAccountsScreen },
    { name: 'account detail', Screen: BankAccountDetailScreen },
  ])('$name shows no balance when the movements fail', async ({ Screen }) => {
    useUIStore.setState({ moneyIsVisible: true });
    installFakeApi(({ url }) => {
      if (url === '/transactions') throw new FakeApiFailure(500);
      return url === '/bank-accounts/1' ? ACCOUNT : [ACCOUNT];
    });

    render(
      <UiKittenProviders>
        <AppProviders>
          <Screen />
        </AppProviders>
      </UiKittenProviders>,
    );

    expect(await screen.findByText('Retry')).toBeTruthy();
    expect(screen.queryByText(/€/)).toBeNull();
  });
});
