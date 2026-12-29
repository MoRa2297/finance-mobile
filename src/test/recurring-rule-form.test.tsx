import { fireEvent, waitFor } from '@testing-library/react-native';
import { screen } from 'expo-router/testing-library';

import { buildBankAccount, buildRule } from './build-recurring-rule';
import { FakeApiFailure, holdAnswer } from './fake-api';
import {
  chooseOption,
  LIST_URL,
  openScreenAt,
  serveRules,
} from './recurring-rules-app';
import { getSpokenElement, waitForPendingAnswers } from './render-app';

const RENT = buildRule({ id: 1, description: 'Rent' });
const GYM = buildRule({ id: 2, description: 'Gym' });
const RENT_FORM_URL = '/recurring-rules/recurring-rule-form?id=1';

const pressRule = async (description: string) =>
  fireEvent.press(await screen.findByText(description));

const typeDescription = async (description: string) => {
  fireEvent.changeText(
    await screen.findByLabelText('Description'),
    description,
  );
  await waitForPendingAnswers();
};

afterEach(() => jest.restoreAllMocks());

describe('the form of a recurring rule', () => {
  it.each([
    { gesture: 'a tap on its row', openForm: () => pressRule('Gym') },
    {
      gesture: '"Edit" in its menu',
      openForm: () => chooseOption('Gym', 'Edit'),
    },
  ])('opens on the rule after $gesture', async ({ openForm }) => {
    serveRules([RENT, GYM]);
    openScreenAt(LIST_URL);

    await openForm();

    expect(await screen.findByDisplayValue('Gym')).toBeTruthy();
    expect(screen.getByText('Save')).toBeTruthy();
  });

  it('goes back to the list after a save', async () => {
    serveRules([RENT]);
    openScreenAt(LIST_URL);
    await pressRule('Rent');

    await typeDescription('New rent');
    fireEvent.press(screen.getByText('Save'));

    expect(await screen.findByText('New rent')).toBeTruthy();
    expect(screen.queryByText('Save')).toBeNull();
  });

  it('says that the account is deleted', async () => {
    serveRules([buildRule({ id: 1, bankAccount: null })]);
    openScreenAt(RENT_FORM_URL);

    expect(
      await screen.findByLabelText('Account, Account deleted'),
    ).toBeTruthy();
  });

  it('asks for the deleted category in a notice that closes', async () => {
    serveRules([buildRule({ id: 1, category: null })]);
    openScreenAt(RENT_FORM_URL);

    fireEvent.press(await screen.findByText('Save'));
    expect(await screen.findByText('Choose a category.')).toBeTruthy();
    fireEvent.press(screen.getByText('Got it'));

    await waitFor(() =>
      expect(screen.queryByText('Choose a category.')).toBeNull(),
    );
    expect(screen.getByText('Save')).toBeTruthy();
  });

  it('shows the two accounts of a transfer, and no category', async () => {
    serveRules([
      buildRule({
        id: 1,
        type: 'TRANSFER',
        category: null,
        bankAccount: null,
        fromAccount: buildBankAccount({ id: 1, name: 'Main' }),
        toAccount: buildBankAccount({ id: 2, name: 'Savings' }),
      }),
    ]);
    openScreenAt(RENT_FORM_URL);

    expect(await screen.findByLabelText('From account, Main')).toBeTruthy();
    expect(screen.getByLabelText('To account, Savings')).toBeTruthy();
    expect(screen.queryByLabelText(/^Category/)).toBeNull();
  });

  it('says that a deleted rule no longer exists', async () => {
    serveRules([]);
    openScreenAt(RENT_FORM_URL);

    expect(await screen.findByText('This item no longer exists')).toBeTruthy();
    expect(screen.queryByText('Save')).toBeNull();
  });

  it('takes a rule deleted elsewhere out of the list after "Cancel"', async () => {
    serveRules([RENT, GYM]);
    openScreenAt(LIST_URL);
    await screen.findByText('Rent');
    serveRules([GYM]);

    await pressRule('Rent');
    await screen.findByText('This item no longer exists');
    fireEvent.press(screen.getByText('Cancel'));

    expect(await screen.findByText('Gym')).toBeTruthy();
    await waitFor(() => expect(screen.queryByText('Rent')).toBeNull());
  });

  it('offers a retry when the rule does not load', async () => {
    serveRules([RENT], () => {
      throw new FakeApiFailure(500);
    });
    openScreenAt(RENT_FORM_URL);
    const retryButton = await screen.findByText('Retry');
    expect(screen.getByText('Try again later.')).toBeTruthy();
    expect(screen.queryByText('Save')).toBeNull();
    serveRules([RENT]);

    fireEvent.press(retryButton);

    expect(await screen.findByDisplayValue('Rent')).toBeTruthy();
  });

  it('stays open when the person cancels during the save', async () => {
    const { waitForRelease, release } = holdAnswer();
    serveRules([RENT], ({ method }) =>
      method === 'put' ? waitForRelease() : undefined,
    );
    openScreenAt(LIST_URL);
    await pressRule('Rent');
    await typeDescription('New rent');
    fireEvent.press(screen.getByText('Save'));
    await waitFor(() =>
      expect(screen.getByRole('button', { name: 'Save' })).toBeDisabled(),
    );

    fireEvent.press(screen.getByText('Cancel'));
    await waitForPendingAnswers();

    expect(screen.getByDisplayValue('New rent')).toBeTruthy();
    await release();
    expect(await screen.findByText('New rent')).toBeTruthy();
  });

  it('does not open during a pause, and its row says that it is disabled', async () => {
    const { waitForRelease, release } = holdAnswer();
    serveRules([RENT], ({ method }) =>
      method === 'put' ? waitForRelease() : undefined,
    );
    openScreenAt(LIST_URL);
    await chooseOption('Rent', 'Pause');
    await waitFor(() => expect(getSpokenElement('Rent')).toBeDisabled());

    await pressRule('Rent');
    await waitForPendingAnswers();

    expect(screen.queryByText('Save')).toBeNull();
    expect(screen.getByText('Rent')).toBeTruthy();
    await release();
  });
});
