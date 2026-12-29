import { act, fireEvent, waitFor } from '@testing-library/react-native';
import { router } from 'expo-router';
import { screen } from 'expo-router/testing-library';
import { AccessibilityInfo } from 'react-native';
import { SheetManager } from 'react-native-actions-sheet';

import { useUIStore } from '@/stores';
import { buildCategory } from './build-category';
import {
  buildBudget,
  LIST_URL,
  openBudgetScreenAt,
  readBudgetsAgain,
  serveEditableBudgets,
} from './budgets-app';
import { FakeApiFailure, getWrites, holdAnswer } from './fake-api';
import { waitForPendingAnswers } from './render-app';

const FOOD = buildCategory({ id: 1, name: 'Food' });
const HOME = buildCategory({ id: 2, name: 'Home' });
const SALARY = buildCategory({ id: 4, name: 'Salary', type: 'INCOME' });
const FOOD_BUDGET = buildBudget({
  id: 1,
  amount: 200,
  spent: 120,
  remaining: 80,
  category: FOOD,
});

const NEW_BUDGET_URL = '/budgets/new-budget';
const FOOD_BUDGET_URL = '/budgets/edit-budget?id=1&month=2026-03';
const AMOUNT_LABEL = 'Amount, in euros';
const AMOUNT_NOT_ABOVE_ZERO =
  'Enter an amount greater than zero, for example 12.50.';
const AMOUNT_NOT_VALID =
  'Write only the number, with two decimals at most and no thousands separator, for example 1250.50.';
const CATEGORY_MISSING = 'Choose a category.';
const ALL_HAVE_BUDGET = 'All your expense categories already have a budget.';
const DELETE_QUESTION = 'Delete the “Food” budget?';

const BAD_AMOUNTS = [
  { amount: '', message: AMOUNT_NOT_ABOVE_ZERO },
  { amount: '0', message: AMOUNT_NOT_ABOVE_ZERO },
  { amount: '-5', message: AMOUNT_NOT_ABOVE_ZERO },
  { amount: 'abc', message: AMOUNT_NOT_VALID },
  { amount: '1.234,56', message: AMOUNT_NOT_VALID },
];

const press = async (text: string) =>
  fireEvent.press(await screen.findByText(text));

/** The second tap arrives before the screen draws again. */
const pressTwiceAtOnce = (text: string) => {
  const target = screen.getByText(text);
  act(() => {
    fireEvent.press(target);
    fireEvent.press(target);
  });
};

const typeAmount = async (amount: string) => {
  fireEvent.changeText(await screen.findByLabelText(AMOUNT_LABEL), amount);
  await waitForPendingAnswers();
};

const spyOnCategorySheet = () =>
  jest.spyOn(SheetManager, 'show').mockResolvedValue(undefined);

const chooseCategory = async (category: typeof FOOD) => {
  spyOnCategorySheet().mockResolvedValueOnce({ item: category });
  fireEvent.press(await screen.findByLabelText(/^Category/));
  await screen.findByLabelText(`Category, ${category.name}`);
};

const fillNewBudget = async () => {
  await typeAmount('50');
  await chooseCategory(HOME);
};

const failWrites = (status: number) => (request: { method: string }) => {
  if (request.method !== 'get') throw new FakeApiFailure(status);
};

const failReads = () => {
  throw new FakeApiFailure(500);
};

const cutNetworkOnWrites = ({ method }: { method: string }) => {
  if (method !== 'get') throw new Error('Network Error');
};

beforeEach(() => useUIStore.setState({ moneyIsVisible: true }));

afterEach(() => jest.restoreAllMocks());

describe('the form of a new budget', () => {
  it('opens from the "+", and the list shows the created budget', async () => {
    const requests = serveEditableBudgets({
      budgets: [FOOD_BUDGET],
      categories: [FOOD, HOME],
    });
    openBudgetScreenAt(LIST_URL);
    await screen.findByText('Food');

    fireEvent.press(screen.getByRole('button', { name: 'New budget' }));
    await typeAmount('50');
    await chooseCategory(HOME);
    await press('Save');

    expect(await screen.findByText('50,00 € left')).toBeTruthy();
    expect(getWrites(requests)).toEqual([
      expect.objectContaining({
        method: 'post',
        body: { categoryId: HOME.id, amount: 50 },
      }),
    ]);
  });

  it('opens from the empty list', async () => {
    serveEditableBudgets({ budgets: [], categories: [FOOD] });
    openBudgetScreenAt(LIST_URL);

    await press('Create a budget');

    expect(await screen.findByLabelText('Category')).toBeTruthy();
  });

  it('opens once after two fast taps', async () => {
    serveEditableBudgets({ budgets: [], categories: [HOME] });
    openBudgetScreenAt(LIST_URL);
    await screen.findByText('Create a budget');

    pressTwiceAtOnce('Create a budget');
    await press('Cancel');

    expect(await screen.findByText('Create a budget')).toBeTruthy();
  });

  it('closes once after two fast taps on "Cancel" during the load', async () => {
    const { waitForRelease, release } = holdAnswer();
    serveEditableBudgets({ budgets: [], categories: [HOME] }, ({ url }) =>
      url === '/categories' ? waitForRelease() : undefined,
    );
    openBudgetScreenAt(LIST_URL);
    await press('Create a budget');
    await screen.findByText('New budget');

    pressTwiceAtOnce('Cancel');

    expect(await screen.findByText('Create a budget')).toBeTruthy();
    await release();
  });

  it('offers the expense categories without a budget', async () => {
    serveEditableBudgets({ budgets: [FOOD_BUDGET], categories: [FOOD, HOME] });
    openBudgetScreenAt(NEW_BUDGET_URL);
    const showSheet = spyOnCategorySheet();

    fireEvent.press(await screen.findByLabelText('Category'));

    expect(showSheet).toHaveBeenCalledWith('select-category-sheet', {
      payload: { type: 'EXPENSE', excludedCategoryIds: [FOOD.id] },
    });
  });

  it.each([
    {
      missing: 'an expense category',
      budgets: [],
      categories: [SALARY],
      reason: 'There are no expense categories. Create one first.',
    },
    {
      missing: 'a category without a budget',
      budgets: [FOOD_BUDGET],
      categories: [FOOD, SALARY],
      reason: ALL_HAVE_BUDGET,
    },
  ])(
    'says why there is nothing to choose without $missing',
    async ({ budgets, categories, reason }) => {
      serveEditableBudgets({ budgets, categories });
      openBudgetScreenAt(NEW_BUDGET_URL);
      const showSheet = spyOnCategorySheet();

      expect(await screen.findByText(reason)).toBeTruthy();
      fireEvent.press(screen.getByLabelText('Category'));
      await press('Save');
      await screen.findByText(AMOUNT_NOT_ABOVE_ZERO);

      expect(showSheet).not.toHaveBeenCalled();
      expect(screen.getAllByText(reason)).toHaveLength(1);
      expect(screen.queryByText(CATEGORY_MISSING)).toBeNull();
    },
  );

  it('changes the reason when the last category gets a budget after "Save"', async () => {
    const saved = { budgets: [], categories: [HOME] };
    serveEditableBudgets(saved);
    openBudgetScreenAt(NEW_BUDGET_URL);
    await press('Save');
    await screen.findByText(CATEGORY_MISSING);
    serveEditableBudgets({
      ...saved,
      budgets: [buildBudget({ id: 9, category: HOME })],
    });

    await readBudgetsAgain();

    expect(await screen.findByText(ALL_HAVE_BUDGET)).toBeTruthy();
    expect(screen.queryByText(CATEGORY_MISSING)).toBeNull();
  });

  it.each([
    { typed: '12,5', sent: 12.5 },
    { typed: '12.5', sent: 12.5 },
  ])('accepts the amount $typed', async ({ typed, sent }) => {
    const requests = serveEditableBudgets({ budgets: [], categories: [HOME] });
    openBudgetScreenAt(LIST_URL);
    await press('Create a budget');
    await typeAmount(typed);
    await chooseCategory(HOME);

    await press('Save');
    await waitForPendingAnswers();

    expect(getWrites(requests).map(({ body }) => body)).toEqual([
      { categoryId: HOME.id, amount: sent },
    ]);
  });

  it.each(BAD_AMOUNTS)(
    'refuses the amount "$amount" and sends nothing',
    async ({ amount, message }) => {
      const requests = serveEditableBudgets({
        budgets: [],
        categories: [HOME],
      });
      openBudgetScreenAt(NEW_BUDGET_URL);
      await typeAmount(amount);
      await chooseCategory(HOME);

      await press('Save');

      expect(await screen.findByText(message)).toBeTruthy();
      expect(getWrites(requests)).toEqual([]);
    },
  );

  it('shows and says the errors only after "Save"', async () => {
    const say = jest.spyOn(AccessibilityInfo, 'announceForAccessibility');
    const requests = serveEditableBudgets({ budgets: [], categories: [HOME] });
    openBudgetScreenAt(NEW_BUDGET_URL);
    await typeAmount('50');
    expect(screen.queryByText(CATEGORY_MISSING)).toBeNull();

    await press('Save');

    expect(await screen.findByText(CATEGORY_MISSING)).toBeTruthy();
    expect(say).toHaveBeenCalledWith(CATEGORY_MISSING);
    expect(getWrites(requests)).toEqual([]);
  });

  it('sends one request after two fast taps on "Save"', async () => {
    const requests = serveEditableBudgets({ budgets: [], categories: [HOME] });
    openBudgetScreenAt(LIST_URL);
    await press('Create a budget');
    await fillNewBudget();

    pressTwiceAtOnce('Save');
    await waitForPendingAnswers();

    expect(getWrites(requests)).toHaveLength(1);
  });

  it.each([
    {
      failure: 'the category already has a budget',
      beforeAnswer: failWrites(409),
      reason:
        'This category already has a budget. You can change it from the list.',
    },
    {
      failure: 'the category is deleted',
      beforeAnswer: failWrites(404),
      reason: 'This category no longer exists.',
    },
    {
      failure: 'the server refuses',
      beforeAnswer: failWrites(400),
      reason: 'The server did not accept the request.',
    },
    {
      failure: 'the server fails',
      beforeAnswer: failWrites(500),
      reason: 'Try again later.',
    },
    {
      failure: 'no answer arrives',
      beforeAnswer: cutNetworkOnWrites,
      title: 'No answer arrived',
      reason:
        'The budget may have been saved. Check your connection, then look at the list before you try again.',
    },
  ])(
    'says that $failure, and keeps what is written',
    async ({ beforeAnswer, title = 'The budget was not created', reason }) => {
      serveEditableBudgets({ budgets: [], categories: [HOME] }, beforeAnswer);
      openBudgetScreenAt(NEW_BUDGET_URL);
      await fillNewBudget();

      await press('Save');
      expect(await screen.findByText(title)).toBeTruthy();
      expect(screen.getByText(reason)).toBeTruthy();
      await press('Got it');

      await waitFor(() => expect(screen.queryByText(reason)).toBeNull());
      expect(screen.getByDisplayValue('50')).toBeTruthy();
      expect(screen.getByLabelText('Category, Home')).toBeTruthy();
    },
  );

  it('shows in the list a budget that the server saved without an answer', async () => {
    const saved = { budgets: [FOOD_BUDGET], categories: [FOOD, HOME] };
    serveEditableBudgets(saved, cutNetworkOnWrites);
    openBudgetScreenAt(LIST_URL);
    fireEvent.press(await screen.findByRole('button', { name: 'New budget' }));
    await fillNewBudget();
    await press('Save');
    await press('Got it');
    await waitForPendingAnswers();
    serveEditableBudgets({
      ...saved,
      budgets: [FOOD_BUDGET, buildBudget({ id: 9, category: HOME })],
    });

    await press('Cancel');

    expect(await screen.findByText('Home')).toBeTruthy();
  });

  it('does not read a fresh list again after "Cancel"', async () => {
    const requests = serveEditableBudgets({ budgets: [], categories: [HOME] });
    openBudgetScreenAt(LIST_URL);
    await press('Create a budget');
    await screen.findByLabelText('Category');
    const readingCount = requests.length;

    await press('Cancel');

    expect(await screen.findByText('Create a budget')).toBeTruthy();
    await waitForPendingAnswers();
    expect(requests).toHaveLength(readingCount);
  });

  it('does not say that no category is left while the page closes', async () => {
    const closePage = jest.spyOn(router, 'back').mockReturnValue(undefined);
    serveEditableBudgets({ budgets: [], categories: [HOME] });
    openBudgetScreenAt(NEW_BUDGET_URL);
    await fillNewBudget();

    await press('Save');

    await waitFor(() => expect(closePage).toHaveBeenCalled());
    await waitForPendingAnswers();
    expect(screen.queryByText(ALL_HAVE_BUDGET)).toBeNull();
  });

  it('saves at the second try after a failure', async () => {
    let hasFailed = false;
    serveEditableBudgets({ budgets: [], categories: [HOME] }, ({ method }) => {
      if (method === 'get' || hasFailed) return;
      hasFailed = true;
      throw new FakeApiFailure(500);
    });
    openBudgetScreenAt(LIST_URL);
    await press('Create a budget');
    await fillNewBudget();
    await press('Save');
    await press('Got it');

    await press('Save');

    expect(await screen.findByText('50,00 € left')).toBeTruthy();
  });

  it('keeps the form while an empty list is read again after a failure', async () => {
    const { waitForRelease, release } = holdAnswer();
    let hasFailed = false;
    serveEditableBudgets({ budgets: [], categories: [HOME] }, ({ method }) => {
      if (method === 'get') return hasFailed ? waitForRelease() : undefined;
      hasFailed = true;
      throw new FakeApiFailure(500);
    });
    openBudgetScreenAt(NEW_BUDGET_URL);
    await fillNewBudget();

    await press('Save');
    await screen.findByText('Try again later.');
    await waitForPendingAnswers();

    expect(screen.getByText('Try again later.')).toBeTruthy();
    expect(screen.getByDisplayValue('50')).toBeTruthy();
    await release();
  });

  it('keeps the form when the last category gets a budget elsewhere', async () => {
    serveEditableBudgets(
      { budgets: [], categories: [HOME] },
      ({ method }, saved) => {
        if (method === 'get') return;
        saved.budgets = [buildBudget({ id: 9, category: HOME })];
      },
    );
    openBudgetScreenAt(NEW_BUDGET_URL);
    await fillNewBudget();

    await press('Save');
    await press('Got it');

    expect(await screen.findByText(ALL_HAVE_BUDGET)).toBeTruthy();
    expect(screen.getByDisplayValue('50')).toBeTruthy();
  });

  it.each([
    { status: 500, reason: 'Try again later.' },
    { status: 404, reason: 'The server did not accept the request.' },
  ])(
    'offers a retry when the categories answer $status',
    async ({ status, reason }) => {
      serveEditableBudgets({ budgets: [], categories: [] }, ({ url }) => {
        if (url === '/categories') throw new FakeApiFailure(status);
      });
      openBudgetScreenAt(NEW_BUDGET_URL);
      const retryButton = await screen.findByText('Retry');
      expect(screen.getByText(reason)).toBeTruthy();
      serveEditableBudgets({ budgets: [], categories: [HOME] });

      fireEvent.press(retryButton);

      expect(await screen.findByLabelText('Category')).toBeTruthy();
    },
  );

  it('offers a retry when the budgets do not load', async () => {
    serveEditableBudgets({ budgets: [], categories: [HOME] }, ({ url }) => {
      if (url === '/budgets') throw new FakeApiFailure(500);
    });
    openBudgetScreenAt(NEW_BUDGET_URL);

    expect(await screen.findByText('Retry')).toBeTruthy();
    expect(screen.queryByText('Save')).toBeNull();
  });

  it('does not say that categories are missing until the lists are new', async () => {
    const { waitForRelease, release } = holdAnswer();
    serveEditableBudgets({ budgets: [FOOD_BUDGET], categories: [FOOD] });
    openBudgetScreenAt(NEW_BUDGET_URL);
    await screen.findByText(ALL_HAVE_BUDGET);
    serveEditableBudgets({ budgets: [], categories: [FOOD] }, async () => {
      await waitForRelease();
      throw new FakeApiFailure(500);
    });

    await readBudgetsAgain();
    expect(await screen.findByText('Loading...')).toBeTruthy();
    await release();

    expect(
      await screen.findByText(
        'The categories are not up to date. Go back, then open this page again.',
      ),
    ).toBeTruthy();
    expect(screen.queryByText(ALL_HAVE_BUDGET)).toBeNull();
  });

  it('keeps the form after midnight on the last day of the month', async () => {
    serveEditableBudgets(
      { budgets: [], categories: [FOOD, HOME] },
      failWrites(409),
    );
    openBudgetScreenAt(NEW_BUDGET_URL);
    await fillNewBudget();
    act(() => {
      jest.setSystemTime(new Date('2026-04-01T00:01:00'));
    });

    await press('Save');
    await press('Got it');
    await waitForPendingAnswers();

    expect(screen.getByDisplayValue('50')).toBeTruthy();
  });
});

describe('the form of a budget', () => {
  it('opens from its row, and the list shows the new amount', async () => {
    const requests = serveEditableBudgets({
      budgets: [FOOD_BUDGET],
      categories: [FOOD],
    });
    openBudgetScreenAt(LIST_URL);

    fireEvent.press(await screen.findByRole('button', { name: /Food/ }));
    expect(await screen.findByDisplayValue('200')).toBeTruthy();
    expect(screen.getByText('Food budget')).toBeTruthy();
    await typeAmount('350,50');
    await press('Save');

    expect(await screen.findByText('Spent 120,00 € of 350,50 €')).toBeTruthy();
    expect(getWrites(requests)).toEqual([
      expect.objectContaining({
        method: 'put',
        url: '/budgets/1',
        body: { amount: 350.5 },
      }),
    ]);
  });

  it('opens the amount of the tapped row, when another month is old', async () => {
    serveEditableBudgets(
      { budgets: [FOOD_BUDGET], categories: [FOOD] },
      ({ params }, saved) => {
        const amount = params?.month === '2026-04' ? 300 : 200;
        saved.budgets = [buildBudget({ ...FOOD_BUDGET, amount })];
      },
    );
    openBudgetScreenAt(LIST_URL);
    await screen.findByText('Food');
    fireEvent.press(screen.getByRole('button', { name: 'Next month' }));
    await screen.findByText('Spent 120,00 € of 300,00 €');

    await press('Food');

    expect(await screen.findByDisplayValue('300')).toBeTruthy();
  });

  it('shows the budget of a link that opens over another one', async () => {
    const homeBudget = buildBudget({ id: 2, amount: 90, category: HOME });
    serveEditableBudgets({
      budgets: [FOOD_BUDGET, homeBudget],
      categories: [FOOD, HOME],
    });
    openBudgetScreenAt(FOOD_BUDGET_URL);
    await typeAmount('300');

    act(() => router.navigate('/budgets/edit-budget?id=2&month=2026-03'));

    expect(await screen.findByText('Home budget')).toBeTruthy();
    expect(screen.getByDisplayValue('90')).toBeTruthy();
  });

  it('opens once after two fast taps on its row', async () => {
    serveEditableBudgets({ budgets: [FOOD_BUDGET], categories: [FOOD] });
    openBudgetScreenAt(LIST_URL);
    await screen.findByText('Food');

    pressTwiceAtOnce('Food');
    await press('Cancel');

    expect(await screen.findByText('80,00 € left')).toBeTruthy();
  });

  it('does not show the amount when the app hides the money', async () => {
    useUIStore.setState({ moneyIsVisible: false });
    serveEditableBudgets({ budgets: [FOOD_BUDGET], categories: [FOOD] });
    openBudgetScreenAt(FOOD_BUDGET_URL);

    const amountField = await screen.findByLabelText(AMOUNT_LABEL);

    expect(amountField.props.value).toBe('');
  });

  it.each([{ moneyIsVisible: true }, { moneyIsVisible: false }])(
    'closes without a request when nothing changed, with moneyIsVisible: $moneyIsVisible',
    async ({ moneyIsVisible }) => {
      useUIStore.setState({ moneyIsVisible });
      const requests = serveEditableBudgets({
        budgets: [FOOD_BUDGET],
        categories: [FOOD],
      });
      openBudgetScreenAt(LIST_URL);
      await press('Food');

      await press('Save');

      expect(await screen.findByText(/^Spent/)).toBeTruthy();
      expect(getWrites(requests)).toEqual([]);
    },
  );

  it.each(BAD_AMOUNTS)(
    'refuses the amount "$amount" and sends nothing',
    async ({ amount, message }) => {
      const requests = serveEditableBudgets({
        budgets: [FOOD_BUDGET],
        categories: [FOOD],
      });
      openBudgetScreenAt(FOOD_BUDGET_URL);
      await typeAmount(amount);

      await press('Save');

      expect(await screen.findByText(message)).toBeTruthy();
      expect(getWrites(requests)).toEqual([]);
    },
  );

  it('sends one request after two fast taps on "Save"', async () => {
    const requests = serveEditableBudgets({
      budgets: [FOOD_BUDGET],
      categories: [FOOD],
    });
    openBudgetScreenAt(LIST_URL);
    await press('Food');
    await typeAmount('300');

    pressTwiceAtOnce('Save');
    await waitForPendingAnswers();

    expect(getWrites(requests)).toHaveLength(1);
  });

  it('keeps what is written when the budget was deleted elsewhere', async () => {
    serveEditableBudgets(
      { budgets: [FOOD_BUDGET], categories: [FOOD] },
      ({ method }, saved) => {
        if (method !== 'get') saved.budgets = [];
      },
    );
    openBudgetScreenAt(FOOD_BUDGET_URL);
    await typeAmount('300');

    await press('Save');
    expect(await screen.findByText('The budget was not changed')).toBeTruthy();
    expect(
      screen.getByText('This budget no longer exists. Go back to the list.'),
    ).toBeTruthy();
    await press('Got it');
    await waitForPendingAnswers();

    expect(screen.getByDisplayValue('300')).toBeTruthy();
  });

  it('gives the cause of another failure', async () => {
    serveEditableBudgets(
      { budgets: [FOOD_BUDGET], categories: [FOOD] },
      failWrites(500),
    );
    openBudgetScreenAt(FOOD_BUDGET_URL);
    await typeAmount('300');

    await press('Save');

    expect(await screen.findByText('Try again later.')).toBeTruthy();
    expect(screen.getByDisplayValue('300')).toBeTruthy();
  });

  it.each([
    { address: 'a budget that is not there', url: `${FOOD_BUDGET_URL}0` },
    { address: 'no id', url: '/budgets/edit-budget' },
  ])('says that $address no longer exists', async ({ url }) => {
    serveEditableBudgets({ budgets: [], categories: [FOOD] });
    openBudgetScreenAt(url);

    expect(await screen.findByText('This item no longer exists')).toBeTruthy();
    expect(screen.queryByText('Save')).toBeNull();
  });

  it('reads the current month when the address has a wrong one', async () => {
    const requests = serveEditableBudgets({
      budgets: [FOOD_BUDGET],
      categories: [FOOD],
    });
    openBudgetScreenAt('/budgets/edit-budget?id=1&month=2026-13');

    expect(await screen.findByDisplayValue('200')).toBeTruthy();
    expect(requests.map(({ params }) => params)).toEqual([
      { month: '2026-03' },
    ]);
  });

  it('refuses a cleared amount after an error, with the money hidden', async () => {
    useUIStore.setState({ moneyIsVisible: false });
    serveEditableBudgets({ budgets: [FOOD_BUDGET], categories: [FOOD] });
    openBudgetScreenAt(FOOD_BUDGET_URL);
    await typeAmount('0');
    await press('Save');
    await screen.findByText(AMOUNT_NOT_ABOVE_ZERO);

    await typeAmount('');
    await press('Save');
    await waitForPendingAnswers();

    expect(screen.getByText(AMOUNT_NOT_ABOVE_ZERO)).toBeTruthy();
  });

  it('does not close or change during a save, and shows its failure', async () => {
    const { waitForRelease, release } = holdAnswer();
    serveEditableBudgets(
      { budgets: [FOOD_BUDGET], categories: [FOOD] },
      async ({ method }) => {
        if (method === 'get') return;
        await waitForRelease();
        throw new FakeApiFailure(500);
      },
    );
    openBudgetScreenAt(LIST_URL);
    await press('Food');
    await typeAmount('300');
    await press('Save');
    await waitForPendingAnswers();

    act(() => router.back());

    const amountField = screen.getByLabelText(AMOUNT_LABEL);
    expect(amountField.props.editable).toBe(false);
    expect(
      screen.getByRole('button', { name: 'Delete budget' }),
    ).toBeDisabled();
    await release();
    expect(await screen.findByText('Try again later.')).toBeTruthy();
    await press('Got it');
    act(() => router.back());
    expect(await screen.findByText('80,00 € left')).toBeTruthy();
  });

  it('closes when the list has the new amount', async () => {
    const { waitForRelease, release } = holdAnswer();
    let isSaved = false;
    serveEditableBudgets(
      { budgets: [FOOD_BUDGET], categories: [FOOD] },
      ({ method }) => {
        if (method !== 'get') isSaved = true;
        else if (isSaved) return waitForRelease();
      },
    );
    openBudgetScreenAt(LIST_URL);
    await press('Food');
    await typeAmount('300');

    await press('Save');
    await waitForPendingAnswers();

    expect(screen.getByText('Food budget')).toBeTruthy();
    await release();
    expect(await screen.findByText('Spent 120,00 € of 300,00 €')).toBeTruthy();
  });

  it('closes after a few seconds when the list does not answer', async () => {
    const { waitForRelease, release } = holdAnswer();
    let isSaved = false;
    serveEditableBudgets(
      { budgets: [FOOD_BUDGET], categories: [FOOD] },
      ({ method }) => {
        if (method !== 'get') isSaved = true;
        else if (isSaved) return waitForRelease();
      },
    );
    openBudgetScreenAt(LIST_URL);
    await press('Food');
    await typeAmount('300');
    await press('Save');
    await waitForPendingAnswers();

    await act(() => jest.advanceTimersByTimeAsync(5000));

    expect(screen.queryByText('Food budget')).toBeNull();
    await release();
  });

  it('offers a retry when the budget does not load', async () => {
    serveEditableBudgets({ budgets: [], categories: [] }, failReads);
    openBudgetScreenAt(FOOD_BUDGET_URL);
    const retryButton = await screen.findByText('Retry');
    expect(screen.getByText('Try again later.')).toBeTruthy();
    serveEditableBudgets({ budgets: [FOOD_BUDGET], categories: [FOOD] });

    fireEvent.press(retryButton);

    expect(await screen.findByDisplayValue('200')).toBeTruthy();
  });

  it('does not call a budget deleted when the list is old', async () => {
    serveEditableBudgets({ budgets: [FOOD_BUDGET], categories: [FOOD] });
    openBudgetScreenAt(LIST_URL);
    await screen.findByText('Food');
    serveEditableBudgets({ budgets: [], categories: [] }, failReads);
    await readBudgetsAgain();
    await screen.findByText('The list is not up to date');

    act(() => router.navigate('/budgets/edit-budget?id=9&month=2026-03'));

    expect(await screen.findByText('The data did not load')).toBeTruthy();
  });
});

describe('the deletion of a budget', () => {
  const openQuestion = async () => {
    await press('Delete budget');
    await screen.findByText(DELETE_QUESTION);
  };

  it('asks first, then takes the budget out of the list', async () => {
    const requests = serveEditableBudgets({
      budgets: [FOOD_BUDGET],
      categories: [FOOD],
    });
    openBudgetScreenAt(LIST_URL);
    await press('Food');

    await openQuestion();
    expect(getWrites(requests)).toEqual([]);
    await press('Delete');

    expect(await screen.findByText('No budgets')).toBeTruthy();
    expect(getWrites(requests)).toEqual([
      expect.objectContaining({ method: 'delete', url: '/budgets/1' }),
    ]);
  });

  it('deletes nothing after "Cancel"', async () => {
    const requests = serveEditableBudgets({
      budgets: [FOOD_BUDGET],
      categories: [FOOD],
    });
    openBudgetScreenAt(FOOD_BUDGET_URL);
    await openQuestion();

    const cancelButtons = screen.getAllByText('Cancel');
    fireEvent.press(cancelButtons[cancelButtons.length - 1]);

    await waitFor(() => expect(screen.queryByText(DELETE_QUESTION)).toBeNull());
    expect(screen.getByText('Save')).toBeTruthy();
    expect(getWrites(requests)).toEqual([]);
  });

  it('sends one request after two fast taps on "Delete"', async () => {
    const requests = serveEditableBudgets({
      budgets: [FOOD_BUDGET],
      categories: [FOOD],
    });
    openBudgetScreenAt(LIST_URL);
    await press('Food');
    await openQuestion();

    pressTwiceAtOnce('Delete');
    await waitForPendingAnswers();

    expect(getWrites(requests)).toHaveLength(1);
  });

  it('counts a budget that is already deleted as deleted', async () => {
    serveEditableBudgets(
      { budgets: [FOOD_BUDGET], categories: [FOOD] },
      ({ method }, saved) => {
        if (method !== 'get') saved.budgets = [];
      },
    );
    openBudgetScreenAt(LIST_URL);
    await press('Food');
    await openQuestion();

    await press('Delete');

    expect(await screen.findByText('No budgets')).toBeTruthy();
  });

  it('keeps the question with the cause of a failure, and tries again', async () => {
    let isServerBroken = true;
    serveEditableBudgets(
      { budgets: [FOOD_BUDGET], categories: [FOOD] },
      ({ method }) => {
        if (method !== 'get' && isServerBroken) throw new FakeApiFailure(500);
      },
    );
    openBudgetScreenAt(LIST_URL);
    await press('Food');
    await openQuestion();

    await press('Delete');
    expect(
      await screen.findByText('The budget was not deleted. Try again later.'),
    ).toBeTruthy();
    expect(screen.getByText(DELETE_QUESTION)).toBeTruthy();
    isServerBroken = false;
    await press('Delete');

    expect(await screen.findByText('No budgets')).toBeTruthy();
  });

  it('asks again without the old failure', async () => {
    serveEditableBudgets(
      { budgets: [FOOD_BUDGET], categories: [FOOD] },
      failWrites(500),
    );
    openBudgetScreenAt(FOOD_BUDGET_URL);
    await openQuestion();
    await press('Delete');
    await screen.findByText(/^The budget was not deleted/);
    const cancelButtons = screen.getAllByText('Cancel');
    fireEvent.press(cancelButtons[cancelButtons.length - 1]);
    await waitFor(() => expect(screen.queryByText(DELETE_QUESTION)).toBeNull());

    await openQuestion();

    expect(screen.queryByText(/^The budget was not deleted/)).toBeNull();
  });

  it('stays in the question when "Cancel" comes during the deletion', async () => {
    const { waitForRelease, release } = holdAnswer();
    serveEditableBudgets(
      { budgets: [FOOD_BUDGET], categories: [FOOD] },
      async ({ method }) => {
        if (method === 'get') return;
        await waitForRelease();
        throw new Error('Network Error');
      },
    );
    openBudgetScreenAt(FOOD_BUDGET_URL);
    await openQuestion();
    await press('Delete');
    await screen.findByText('Loading...');

    const cancelButtons = screen.getAllByText('Cancel');
    fireEvent.press(cancelButtons[cancelButtons.length - 1]);

    expect(screen.getByText(DELETE_QUESTION)).toBeTruthy();
    await release();
    expect(
      await screen.findByText(
        'No answer arrived, so the budget may have been deleted. Check your connection, then try again.',
      ),
    ).toBeTruthy();
  });
});
