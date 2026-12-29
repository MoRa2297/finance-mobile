import { onlineManager } from '@tanstack/react-query';
import { fireEvent, waitFor, within } from '@testing-library/react-native';
import { screen } from 'expo-router/testing-library';

import { useUIStore } from '@/stores';
import { buildCategory } from './build-category';
import {
  buildBudget,
  LIST_URL,
  openBudgetScreenAt,
  readBudgetsAgain,
  serveBudgetsByMonth,
} from './budgets-app';
import { FakeApiFailure, holdAnswer } from './fake-api';
import { getSpokenElement } from './render-app';

const FOOD_BUDGET = buildBudget({ id: 1 });
const HOME_BUDGET = buildBudget({
  id: 2,
  category: buildCategory({ id: 2, name: 'Home' }),
});
const OUTDATED_NOTICE = 'The list is not up to date';
const CHECK_CONNECTION = 'Check your connection, then try again.';

const pressArrow = (name: string) =>
  fireEvent.press(screen.getByRole('button', { name }));

beforeEach(() => useUIStore.setState({ moneyIsVisible: true }));

afterEach(() => onlineManager.setOnline(true));

describe('the months of the budgets', () => {
  it('opens on the current month, in the order of the API', async () => {
    serveBudgetsByMonth({ '2026-03': [HOME_BUDGET, FOOD_BUDGET] });
    openBudgetScreenAt(LIST_URL);

    await screen.findByText('Home');

    const names = screen.getAllByText(/^(Home|Food)$/);
    expect(names.map(({ props }) => props.children)).toEqual(['Home', 'Food']);
  });

  it.each([
    { arrow: 'Next month', month: '2026-04' },
    { arrow: 'Previous month', month: '2026-02' },
  ])('"$arrow" shows the budgets of $month', async ({ arrow, month }) => {
    serveBudgetsByMonth({ '2026-03': [FOOD_BUDGET], [month]: [HOME_BUDGET] });
    openBudgetScreenAt(LIST_URL);
    await screen.findByText('Food');

    pressArrow(arrow);

    expect(await screen.findByText('Home')).toBeTruthy();
    expect(screen.queryByText('Food')).toBeNull();
  });

  it('does not show the old amounts while another month loads', async () => {
    const { waitForRelease, release } = holdAnswer();
    serveBudgetsByMonth(
      { '2026-03': [FOOD_BUDGET], '2026-04': [HOME_BUDGET] },
      ({ params }) =>
        params?.month === '2026-04' ? waitForRelease() : undefined,
    );
    openBudgetScreenAt(LIST_URL);
    await screen.findByText('Food');

    pressArrow('Next month');

    expect(screen.queryByText('Food')).toBeNull();
    expect(screen.queryByText('No budgets')).toBeNull();
    await release();
    expect(await screen.findByText('Home')).toBeTruthy();
  });
});

describe('a budget in the list', () => {
  it('is a single element for the screen reader, with all its amounts', async () => {
    serveBudgetsByMonth({
      '2026-03': [buildBudget({ amount: 200, spent: 120.5, remaining: 79.5 })],
    });
    openBudgetScreenAt(LIST_URL);
    await screen.findByText('Food');

    const spokenBudget = within(getSpokenElement('Food'));

    expect(spokenBudget.getByText('Spent 120,50 € of 200,00 €')).toBeTruthy();
    expect(spokenBudget.getByText('79,50 € left')).toBeTruthy();
  });

  it('says in words by how much the limit is passed', async () => {
    serveBudgetsByMonth({
      '2026-03': [buildBudget({ amount: 200, spent: 220, remaining: -20 })],
    });
    openBudgetScreenAt(LIST_URL);

    expect(await screen.findByText('Over the limit by 20,00 €')).toBeTruthy();
    expect(screen.queryByText(/left/)).toBeNull();
  });

  it('hides its amounts when the app hides the money', async () => {
    useUIStore.setState({ moneyIsVisible: false });
    serveBudgetsByMonth({ '2026-03': [FOOD_BUDGET] });
    openBudgetScreenAt(LIST_URL);

    expect(await screen.findByText('Food')).toBeTruthy();
    expect(screen.getByText('Spent -- of --')).toBeTruthy();
    expect(screen.queryByText(/€/)).toBeNull();
  });
});

describe('the list of the budgets, when there is nothing to show', () => {
  it('explains how to create a budget', async () => {
    serveBudgetsByMonth({});
    openBudgetScreenAt(LIST_URL);

    expect(
      await screen.findByText(
        'To create one, choose an expense category and the most you want to spend on it each month.',
      ),
    ).toBeTruthy();
  });

  it('offers a retry with the true reason when the server fails', async () => {
    serveBudgetsByMonth({}, () => {
      throw new FakeApiFailure(500);
    });
    openBudgetScreenAt(LIST_URL);
    const retryButton = await screen.findByText('Retry');
    expect(screen.getByText('Try again later.')).toBeTruthy();
    expect(screen.queryByText('No budgets')).toBeNull();
    serveBudgetsByMonth({ '2026-03': [FOOD_BUDGET] });

    fireEvent.press(retryButton);

    expect(await screen.findByText('Food')).toBeTruthy();
  });

  it('offers a retry, not an empty list, without a network', async () => {
    onlineManager.setOnline(false);
    serveBudgetsByMonth({});
    openBudgetScreenAt(LIST_URL);

    expect(await screen.findByText('Retry')).toBeTruthy();
    expect(screen.getByText(CHECK_CONNECTION)).toBeTruthy();
    expect(screen.queryByText('No budgets')).toBeNull();
  });
});

describe('the outdated list of the budgets', () => {
  it('keeps the budgets with a notice until a retry succeeds', async () => {
    serveBudgetsByMonth({ '2026-03': [FOOD_BUDGET] });
    openBudgetScreenAt(LIST_URL);
    await screen.findByText('Food');
    serveBudgetsByMonth({}, () => {
      throw new FakeApiFailure(500);
    });

    await readBudgetsAgain();
    expect(await screen.findByText(OUTDATED_NOTICE)).toBeTruthy();
    expect(screen.getByText('Try again later.')).toBeTruthy();
    expect(screen.getByText('Food')).toBeTruthy();
    serveBudgetsByMonth({ '2026-03': [HOME_BUDGET] });
    fireEvent.press(screen.getByText('Retry'));

    expect(await screen.findByText('Home')).toBeTruthy();
    expect(screen.queryByText(OUTDATED_NOTICE)).toBeNull();
  });

  it('keeps the budgets with a notice when the network goes away', async () => {
    serveBudgetsByMonth({ '2026-03': [FOOD_BUDGET] });
    openBudgetScreenAt(LIST_URL);
    await screen.findByText('Food');
    onlineManager.setOnline(false);

    await readBudgetsAgain();

    expect(await screen.findByText(OUTDATED_NOTICE)).toBeTruthy();
    expect(screen.getByText(CHECK_CONNECTION)).toBeTruthy();
    expect(screen.getByText('Food')).toBeTruthy();
  });

  it('does not call an old empty list empty', async () => {
    serveBudgetsByMonth({});
    openBudgetScreenAt(LIST_URL);
    await screen.findByText('No budgets');
    serveBudgetsByMonth({}, () => {
      throw new FakeApiFailure(500);
    });

    await readBudgetsAgain();

    expect(await screen.findByText(OUTDATED_NOTICE)).toBeTruthy();
    await waitFor(() => expect(screen.queryByText('No budgets')).toBeNull());
  });

  it('shows the loading, not an empty list, while an empty month reloads', async () => {
    const { waitForRelease, release } = holdAnswer();
    serveBudgetsByMonth({});
    openBudgetScreenAt(LIST_URL);
    await screen.findByText('No budgets');
    serveBudgetsByMonth({ '2026-03': [FOOD_BUDGET] }, waitForRelease);

    await readBudgetsAgain();

    await waitFor(() => expect(screen.queryByText('No budgets')).toBeNull());
    await release();
    expect(await screen.findByText('Food')).toBeTruthy();
  });
});
