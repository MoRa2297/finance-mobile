import { onlineManager } from '@tanstack/react-query';
import { fireEvent, within } from '@testing-library/react-native';
import { Slot } from 'expo-router';
import { renderRouter, screen } from 'expo-router/testing-library';

import SettingsScreen from '@/app/(auth)/(tabs)/settings';
import RecurringRulesScreen from '@/app/(auth)/recurring-rules/index';
import '@/i18n';
import type { RecurringRuleWithRelations } from '@/types';
import { AppProviders } from './app-providers';
import { FakeApiFailure, installFakeApi } from './fake-api';
import { UiKittenProviders } from './ui-kitten-providers';

type TElement = ReturnType<typeof screen.getByText>;

const LIST_URL = '/recurring-rules';

const buildRule = (overrides: object) =>
  ({
    id: 1,
    type: 'EXPENSE',
    description: 'Rent',
    amount: 750,
    frequency: 'MONTHLY',
    isActive: true,
    endDate: null,
    category: { name: 'Home' },
    bankAccount: { id: 1, name: 'Main' },
    card: null,
    fromAccount: null,
    toAccount: null,
    ...overrides,
  }) as RecurringRuleWithRelations;

const serveRules = (savedRules: RecurringRuleWithRelations[]) =>
  installFakeApi(({ url, params }) => {
    if (url !== '/recurring') throw new Error(`Unexpected request: ${url}`);

    const rules = savedRules.filter(
      ({ isActive }) => isActive === params?.isActive,
    );
    return {
      data: rules.slice(0, params?.limit as number | undefined),
      meta: { total: rules.length },
    };
  });

const openScreenAt = (initialUrl: string) =>
  renderRouter(
    {
      _layout: () => (
        <UiKittenProviders>
          <AppProviders>
            <Slot />
          </AppProviders>
        </UiKittenProviders>
      ),
      '(auth)/(tabs)/settings': SettingsScreen,
      '(auth)/recurring-rules/index': RecurringRulesScreen,
    },
    { initialUrl },
  );

/** The element that a screen reader reads when it reaches this text. */
const getSpokenElement = (text: string): TElement => {
  let element: TElement | null = screen.getByText(text).parent;
  while (element && !element.props.accessible) element = element.parent;
  if (!element) throw new Error(`"${text}" is not inside a single element`);
  return element;
};

afterEach(() => onlineManager.setOnline(true));

describe('the list of the recurring rules', () => {
  it('opens from the settings', async () => {
    serveRules([buildRule({ description: 'Rent' })]);
    openScreenAt('/settings');

    fireEvent.press(await screen.findByText('Recurring'));

    expect(await screen.findByText('Rent')).toBeTruthy();
  });

  it('shows only the paused rules in the paused tab', async () => {
    serveRules([
      buildRule({ id: 1, description: 'Rent', isActive: true }),
      buildRule({ id: 2, description: 'Gym', isActive: false }),
    ]);
    openScreenAt(LIST_URL);
    expect(await screen.findByText('Rent')).toBeTruthy();
    expect(screen.queryByText('Gym')).toBeNull();

    fireEvent.press(screen.getByText('Paused'));

    expect(await screen.findByText('Gym')).toBeTruthy();
    expect(screen.queryByText('Rent')).toBeNull();
  });

  it('offers a retry, not an empty list, when the API fails', async () => {
    installFakeApi(() => {
      throw new FakeApiFailure(500);
    });
    openScreenAt(LIST_URL);

    expect(await screen.findByText('Retry')).toBeTruthy();
    expect(screen.queryByText('No recurring items')).toBeNull();
  });

  it('offers a retry, not an empty list, without a network', async () => {
    onlineManager.setOnline(false);
    serveRules([]);
    openScreenAt(LIST_URL);

    expect(await screen.findByText('Retry')).toBeTruthy();
    expect(screen.queryByText('No recurring items')).toBeNull();
  });

  it('shows the rules when a retry succeeds', async () => {
    installFakeApi(() => {
      throw new FakeApiFailure(500);
    });
    openScreenAt(LIST_URL);
    const retryButton = await screen.findByText('Retry');
    serveRules([buildRule({ description: 'Rent' })]);

    fireEvent.press(retryButton);

    expect(await screen.findByText('Rent')).toBeTruthy();
  });

  it('explains in the empty active tab how to create a rule', async () => {
    serveRules([]);
    openScreenAt(LIST_URL);

    expect(
      await screen.findByText(
        'To create one, add a transaction and turn on "Recurring".',
      ),
    ).toBeTruthy();
  });

  it('says in the empty paused tab what appears there', async () => {
    serveRules([]);
    openScreenAt(LIST_URL);

    fireEvent.press(await screen.findByText('Paused'));

    expect(await screen.findByText('Paused items appear here.')).toBeTruthy();
  });

  it('says that some rules are hidden when they are more than 100', async () => {
    serveRules(
      Array.from({ length: 101 }, (_, index) => buildRule({ id: index + 1 })),
    );
    openScreenAt(LIST_URL);

    expect(
      await screen.findByText('You see the 100 newest items, out of 101.'),
    ).toBeTruthy();
  });

  it('gives no notice when all the rules are in the list', async () => {
    serveRules([buildRule({ description: 'Rent' })]);
    openScreenAt(LIST_URL);

    expect(await screen.findByText('Rent')).toBeTruthy();
    expect(screen.queryByText(/newest items/)).toBeNull();
  });

  it.each([
    {
      rule: {
        type: 'EXPENSE',
        description: 'Rent',
        amount: 12.99,
        category: { name: 'Home' },
      },
      details: 'Every month · Home',
      amountText: '-12,99 €',
    },
    {
      rule: {
        type: 'INCOME',
        description: 'Salary',
        amount: 1200,
        category: { name: 'Work' },
      },
      details: 'Every month · Work',
      amountText: '+1200,00 €',
    },
    {
      rule: {
        type: 'TRANSFER',
        description: 'Savings',
        amount: 50,
        frequency: 'WEEKLY',
        category: null,
        bankAccount: null,
        fromAccount: { id: 1, name: 'Main' },
        toAccount: { id: 2, name: 'Savings account' },
      },
      details: 'Every week · Main → Savings account',
      amountText: '50,00 €',
    },
  ])(
    'shows what the $rule.type "$rule.description" is, how often and how much',
    async ({ rule, details, amountText }) => {
      serveRules([buildRule(rule)]);
      openScreenAt(LIST_URL);

      expect(await screen.findByText(rule.description)).toBeTruthy();
      expect(screen.getByText(details)).toBeTruthy();
      expect(screen.getByText(amountText)).toBeTruthy();
    },
  );

  it('gives a rule to the screen reader as a single element', async () => {
    serveRules([
      buildRule({ description: 'Rent', amount: 750, bankAccount: null }),
    ]);
    openScreenAt(LIST_URL);
    await screen.findByText('Rent');

    const spokenRule = within(getSpokenElement('Rent'));

    expect(spokenRule.getByText('Account deleted')).toBeTruthy();
    expect(spokenRule.getByText('-750,00 €')).toBeTruthy();
  });

  it('shows together that a rule ended and lost its account and category', async () => {
    serveRules([
      buildRule({
        endDate: '2020-01-31T00:00:00.000Z',
        bankAccount: null,
        category: null,
      }),
    ]);
    openScreenAt(LIST_URL);

    expect(await screen.findByText('Ended')).toBeTruthy();
    expect(screen.getByText('Every month')).toBeTruthy();
    expect(screen.getByText('Account deleted')).toBeTruthy();
    expect(screen.getByText('Category deleted')).toBeTruthy();
  });
});
