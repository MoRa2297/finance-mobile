import { onlineManager } from '@tanstack/react-query';
import { act, fireEvent, waitFor, within } from '@testing-library/react-native';
import { Slot } from 'expo-router';
import { renderRouter, screen } from 'expo-router/testing-library';
import { ActionSheetIOS, ActivityIndicator } from 'react-native';

import SettingsScreen from '@/app/(auth)/(tabs)/settings';
import RecurringRulesScreen from '@/app/(auth)/recurring-rules/index';
import '@/i18n';
import type { RecurringRuleWithRelations } from '@/types';
import { AppProviders } from './app-providers';
import { FakeApiFailure, getWrites, installFakeApi } from './fake-api';
import type { IFakeRequest } from './fake-api';
import { UiKittenProviders } from './ui-kitten-providers';

type TElement = ReturnType<typeof screen.getByText>;

const LIST_URL = '/recurring-rules';
const DELETE_QUESTION = 'Delete “Rent”?';
const DELETE_FAILURE =
  'The recurring item was not deleted. Check your connection, then try again.';
const UPDATE_FAILURE = 'The recurring item was not updated';
const OUTDATED_NOTICE = 'The list is not up to date';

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

const RENT = buildRule({ id: 1, description: 'Rent' });
const GYM = buildRule({ id: 2, description: 'Gym' });

/** Keeps the rules as the API does. `beforeAnswer` can fail, or wait. */
const serveRules = (
  savedRules: RecurringRuleWithRelations[],
  beforeAnswer: (request: IFakeRequest) => unknown = () => undefined,
) => {
  let currentRules = savedRules;

  const listRules = (params: IFakeRequest['params']) => {
    const rules = currentRules.filter(
      ({ isActive }) => isActive === params?.isActive,
    );
    return {
      data: rules.slice(0, params?.limit as number | undefined),
      meta: { total: rules.length },
    };
  };

  return installFakeApi(async request => {
    const { method, url, params, body } = request;
    await beforeAnswer(request);
    if (url === '/recurring') return listRules(params);

    const rule = currentRules.find(({ id }) => url === `/recurring/${id}`);
    if (!rule) throw new FakeApiFailure(404);

    const otherRules = currentRules.filter(({ id }) => id !== rule.id);
    currentRules =
      method === 'delete'
        ? otherRules
        : [...otherRules, Object.assign({}, rule, body)];
    return rule;
  });
};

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

/** Opens the menu of a rule and chooses the option with this text. */
const chooseOption = async (description: string, option: string) => {
  jest
    .spyOn(ActionSheetIOS, 'showActionSheetWithOptions')
    .mockImplementationOnce(({ options }, onSelect) => {
      const index = options.indexOf(option);
      if (index === -1) throw new Error(`"${option}" is not in the menu`);
      onSelect(index);
    });

  fireEvent.press(await screen.findByLabelText(`Actions for ${description}`));
};

/** An answer that waits until the test lets it go. */
const holdAnswer = () => {
  let release: () => void = () => undefined;
  const released = new Promise<void>(resolve => {
    release = resolve;
  });
  return { released, release: () => act(async () => release()) };
};

// `renderRouter` turns on the fake timers, so the time moves by hand.
const waitForPendingAnswers = () =>
  act(() => jest.advanceTimersByTimeAsync(50));

afterEach(() => {
  jest.restoreAllMocks();
  onlineManager.setOnline(true);
});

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

describe('the actions of a recurring rule', () => {
  it.each([
    { option: 'Pause', isActive: true, from: 'Active', to: 'Paused' },
    { option: 'Resume', isActive: false, from: 'Paused', to: 'Active' },
  ])(
    '"$option" moves a rule from $from to $to',
    async ({ option, isActive, from, to }) => {
      serveRules([buildRule({ description: 'Rent', isActive })]);
      openScreenAt(LIST_URL);
      fireEvent.press(await screen.findByText(from));

      await chooseOption('Rent', option);

      await waitFor(() => expect(screen.queryByText('Rent')).toBeNull());
      fireEvent.press(screen.getByText(to));
      expect(await screen.findByText('Rent')).toBeTruthy();
    },
  );

  it('gives the options to the screen reader outside the rule', async () => {
    serveRules([RENT]);
    openScreenAt(LIST_URL);
    await screen.findByText('Rent');

    const spokenRule = within(getSpokenElement('Rent'));

    expect(
      screen.getByRole('button', { name: 'Actions for Rent' }),
    ).toBeTruthy();
    expect(spokenRule.queryByLabelText('Actions for Rent')).toBeNull();
  });

  it('asks before it deletes a rule, and keeps it after "Cancel"', async () => {
    const requests = serveRules([RENT]);
    openScreenAt(LIST_URL);

    await chooseOption('Rent', 'Delete');
    expect(screen.getByText(DELETE_QUESTION)).toBeTruthy();
    expect(
      screen.getByText(
        'It will not create more transactions. The ones already created stay.',
      ),
    ).toBeTruthy();
    fireEvent.press(screen.getByText('Cancel'));
    await waitForPendingAnswers();

    expect(screen.queryByText(DELETE_QUESTION)).toBeNull();
    expect(screen.getByText('Rent')).toBeTruthy();
    expect(getWrites(requests)).toEqual([]);
  });

  it('closes the confirmation and takes the rule away after a deletion', async () => {
    serveRules([RENT]);
    openScreenAt(LIST_URL);
    await chooseOption('Rent', 'Delete');

    fireEvent.press(screen.getByText('Delete'));

    await waitFor(() => expect(screen.queryByText('Rent')).toBeNull());
    expect(screen.queryByText(DELETE_QUESTION)).toBeNull();
  });

  it('shows a failed deletion in the confirmation, where "Delete" tries again', async () => {
    let isApiBroken = true;
    serveRules([RENT], ({ method }) => {
      if (method === 'delete' && isApiBroken) throw new FakeApiFailure(500);
    });
    openScreenAt(LIST_URL);
    await chooseOption('Rent', 'Delete');

    fireEvent.press(screen.getByText('Delete'));
    expect(await screen.findByText(DELETE_FAILURE)).toBeTruthy();
    expect(screen.getByText(DELETE_QUESTION)).toBeTruthy();
    isApiBroken = false;
    fireEvent.press(screen.getByText('Delete'));

    await waitFor(() => expect(screen.queryByText('Rent')).toBeNull());
    expect(screen.queryByText(DELETE_QUESTION)).toBeNull();
  });

  it('does not show the error of a rule in the confirmation of another one', async () => {
    serveRules([RENT, GYM], ({ method }) => {
      if (method === 'delete') throw new FakeApiFailure(500);
    });
    openScreenAt(LIST_URL);
    await chooseOption('Rent', 'Delete');
    fireEvent.press(screen.getByText('Delete'));
    await screen.findByText(DELETE_FAILURE);
    fireEvent.press(screen.getByText('Cancel'));

    await chooseOption('Gym', 'Delete');

    expect(screen.getByText('Delete “Gym”?')).toBeTruthy();
    expect(screen.queryByText(DELETE_FAILURE)).toBeNull();
  });

  it('treats a rule that is already deleted as deleted', async () => {
    serveRules([RENT]);
    openScreenAt(LIST_URL);
    await chooseOption('Rent', 'Delete');
    serveRules([]);

    fireEvent.press(screen.getByText('Delete'));

    await waitFor(() => expect(screen.queryByText(DELETE_QUESTION)).toBeNull());
    await waitFor(() => expect(screen.queryByText('Rent')).toBeNull());
    expect(screen.queryByText(DELETE_FAILURE)).toBeNull();
  });

  it('says that a paused rule no longer exists, and takes it away', async () => {
    serveRules([RENT]);
    openScreenAt(LIST_URL);
    await screen.findByText('Rent');
    serveRules([]);

    await chooseOption('Rent', 'Pause');

    expect(
      await screen.findByText('This recurring item no longer exists'),
    ).toBeTruthy();
    await waitFor(() => expect(screen.queryByText('Rent')).toBeNull());
  });

  it('says that a pause failed, and keeps the rule', async () => {
    serveRules([RENT], ({ method }) => {
      if (method === 'put') throw new FakeApiFailure(500);
    });
    openScreenAt(LIST_URL);

    await chooseOption('Rent', 'Pause');
    expect(await screen.findByText(UPDATE_FAILURE)).toBeTruthy();
    fireEvent.press(screen.getByText('Got it'));

    await waitFor(() => expect(screen.queryByText(UPDATE_FAILURE)).toBeNull());
    expect(screen.getByText('Rent')).toBeTruthy();
  });

  it('sends one deletion when the person taps again during the wait', async () => {
    const { released, release } = holdAnswer();
    const requests = serveRules([RENT], ({ method }) =>
      method === 'delete' ? released : undefined,
    );
    openScreenAt(LIST_URL);
    await chooseOption('Rent', 'Delete');
    fireEvent.press(screen.getByText('Delete'));

    fireEvent.press(await screen.findByText('Loading...'));
    await waitForPendingAnswers();
    await release();

    await waitFor(() => expect(screen.queryByText('Rent')).toBeNull());
    expect(getWrites(requests)).toHaveLength(1);
  });

  it('keeps the confirmation open when the person cancels during the wait', async () => {
    const { released, release } = holdAnswer();
    serveRules([RENT], ({ method }) =>
      method === 'delete' ? released : undefined,
    );
    openScreenAt(LIST_URL);
    await chooseOption('Rent', 'Delete');
    fireEvent.press(screen.getByText('Delete'));
    await screen.findByText('Loading...');

    fireEvent.press(screen.getByText('Cancel'));

    expect(screen.getByText(DELETE_QUESTION)).toBeTruthy();
    await release();
    await waitFor(() => expect(screen.queryByText(DELETE_QUESTION)).toBeNull());
  });

  it('turns off the options of all the rules during a pause', async () => {
    const { released, release } = holdAnswer();
    serveRules([RENT, GYM], ({ method }) =>
      method === 'put' ? released : undefined,
    );
    openScreenAt(LIST_URL);

    await chooseOption('Rent', 'Pause');

    await waitFor(() =>
      expect(screen.getByLabelText('Actions for Rent')).toBeDisabled(),
    );
    expect(screen.getByLabelText('Actions for Gym')).toBeDisabled();
    await release();
    await waitFor(() =>
      expect(screen.getByLabelText('Actions for Gym')).toBeEnabled(),
    );
  });
});

describe('the outdated list', () => {
  const breakApi = () =>
    serveRules([], () => {
      throw new FakeApiFailure(500);
    });

  const cutNetwork = () => {
    onlineManager.setOnline(false);
    serveRules([], () => {
      throw new Error('No network');
    });
  };

  const pauseRent = () => chooseOption('Rent', 'Pause');

  const deleteRent = async () => {
    await chooseOption('Rent', 'Delete');
    fireEvent.press(screen.getByText('Delete'));
  };

  it('keeps the old rules with a notice until a retry reads the new list', async () => {
    let isListBroken = false;
    serveRules([RENT, GYM], ({ method }) => {
      if (method === 'get' && isListBroken) throw new FakeApiFailure(500);
    });
    openScreenAt(LIST_URL);
    await screen.findByText('Rent');
    isListBroken = true;

    await chooseOption('Rent', 'Pause');
    expect(await screen.findByText(OUTDATED_NOTICE)).toBeTruthy();
    expect(screen.getByText('Rent')).toBeTruthy();
    isListBroken = false;
    fireEvent.press(screen.getByText('Retry'));

    await waitFor(() => expect(screen.queryByText('Rent')).toBeNull());
    expect(screen.getByText('Gym')).toBeTruthy();
    expect(screen.queryByText(OUTDATED_NOTICE)).toBeNull();
  });

  it.each([
    {
      write: 'a pause that the API refuses',
      breakReload: breakApi,
      startWrite: pauseRent,
      writeFailure: UPDATE_FAILURE,
      closeText: 'Got it',
    },
    {
      write: 'a pause without a network',
      breakReload: cutNetwork,
      startWrite: pauseRent,
      writeFailure: UPDATE_FAILURE,
      closeText: 'Got it',
    },
    {
      write: 'a deletion that the API refuses',
      breakReload: breakApi,
      startWrite: deleteRent,
      writeFailure: DELETE_FAILURE,
      closeText: 'Cancel',
    },
  ])(
    'after $write, shows the outdated list only when the first error closes',
    async ({ breakReload, startWrite, writeFailure, closeText }) => {
      serveRules([RENT]);
      openScreenAt(LIST_URL);
      await screen.findByText('Rent');
      breakReload();

      await startWrite();
      expect(await screen.findByText(writeFailure)).toBeTruthy();
      await waitForPendingAnswers();
      expect(screen.queryByText(OUTDATED_NOTICE)).toBeNull();
      fireEvent.press(screen.getByText(closeText));

      expect(await screen.findByText(OUTDATED_NOTICE)).toBeTruthy();
      expect(screen.queryByText(writeFailure)).toBeNull();
    },
  );

  it('does not call an old list empty', async () => {
    let isListBroken = false;
    serveRules([RENT], ({ method }) => {
      if (method === 'get' && isListBroken) throw new FakeApiFailure(500);
    });
    openScreenAt(LIST_URL);
    fireEvent.press(await screen.findByText('Paused'));
    await screen.findByText('No recurring items');
    fireEvent.press(screen.getByText('Active'));
    isListBroken = true;
    await chooseOption('Rent', 'Pause');
    await screen.findByText(OUTDATED_NOTICE);

    fireEvent.press(screen.getByText('Paused'));

    expect(await screen.findByText(OUTDATED_NOTICE)).toBeTruthy();
    expect(screen.queryByText('No recurring items')).toBeNull();
  });

  it('shows the loading, not an empty list, while an empty tab reloads', async () => {
    const { released, release } = holdAnswer();
    let isListSlow = false;
    serveRules([RENT], ({ method }) =>
      method === 'get' && isListSlow ? released : undefined,
    );
    openScreenAt(LIST_URL);
    fireEvent.press(await screen.findByText('Paused'));
    await screen.findByText('No recurring items');
    fireEvent.press(screen.getByText('Active'));
    isListSlow = true;
    await chooseOption('Rent', 'Pause');
    await waitForPendingAnswers();

    fireEvent.press(screen.getByText('Paused'));

    expect(screen.queryByText('No recurring items')).toBeNull();
    expect(screen.UNSAFE_getByType(ActivityIndicator)).toBeTruthy();
    await release();
    expect(await screen.findByText('Rent')).toBeTruthy();
  });
});
