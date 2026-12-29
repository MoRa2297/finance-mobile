import { onlineManager } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react-native';
import { SheetManager } from 'react-native-actions-sheet';

import '@/i18n';
import { AppProviders } from '@/test/app-providers';
import { buildCategory } from '@/test/build-category';
import { buildRule } from '@/test/build-recurring-rule';
import {
  FakeApiFailure,
  getWrites,
  holdAnswer,
  installFakeApi,
} from '@/test/fake-api';
import { useRecurringRuleForm } from './useRecurringRuleForm';

const mockGoBack = jest.fn();

jest.mock('expo-router', () => ({
  useRouter: () => ({ back: mockGoBack }),
}));

const RENT = buildRule({ id: 5, description: 'Rent' });

const renderForm = (rule = RENT) =>
  renderHook(useRecurringRuleForm, {
    wrapper: AppProviders,
    initialProps: rule,
  });

type TForm = ReturnType<typeof renderForm>['result'];

const typeDescription = (form: TForm, description: string) =>
  act(async () => {
    await form.current.handleDescriptionChange(description);
  });

const pressSave = (form: TForm) => act(() => form.current.handleSubmit());

/** For an answer that must change nothing: no fact says that it arrived. */
const waitForLateAnswer = () =>
  act(() => new Promise<void>(resolve => setTimeout(resolve, 20)));

afterEach(() => {
  jest.restoreAllMocks();
  mockGoBack.mockClear();
  onlineManager.setOnline(true);
});

describe('useRecurringRuleForm, on a save', () => {
  it('sends the six fields, and none of the fixed ones', async () => {
    const requests = installFakeApi(() => undefined);
    const { result: form } = renderForm();
    jest
      .spyOn(SheetManager, 'show')
      .mockResolvedValueOnce({ item: { id: 8, name: 'Travel' } })
      .mockResolvedValueOnce({ frequency: 'YEARLY' })
      .mockResolvedValueOnce({ day: '31', month: '12', year: '2027' });

    await act(async () => {
      await form.current.handleAmountChange('12,50');
      await form.current.handleDescriptionChange(' New rent ');
      await form.current.handleNoteChange('');
      await form.current.handleOpenCategorySheet();
      await form.current.handleOpenFrequencySheet();
      await form.current.handleOpenEndDatePicker();
    });
    await pressSave(form);

    await waitFor(() => expect(mockGoBack).toHaveBeenCalledTimes(1));
    expect(getWrites(requests)).toEqual([
      {
        method: 'put',
        url: '/recurring/5',
        params: undefined,
        body: {
          amount: 12.5,
          description: 'New rent',
          categoryId: 8,
          frequency: 'YEARLY',
          endDate: '2027-12-31T00:00:00.000Z',
          note: '',
        },
      },
    ]);
  });

  it('sends a transfer without a category and without an end date', async () => {
    const requests = installFakeApi(() => undefined);
    const { result: form } = renderForm(
      buildRule({
        type: 'TRANSFER',
        category: null,
        amount: 50,
        frequency: 'MONTHLY',
        endDate: null,
        note: '',
      }),
    );

    await typeDescription(form, 'Savings');
    await pressSave(form);

    await waitFor(() => expect(mockGoBack).toHaveBeenCalledTimes(1));
    expect(getWrites(requests)[0].body).toEqual({
      amount: 50,
      description: 'Savings',
      frequency: 'MONTHLY',
      note: '',
    });
  });

  it.each([
    {
      problem: 'an amount of zero',
      rule: buildRule({ amount: 0 }),
      reason: 'Enter an amount greater than zero, for example 12.50.',
    },
    {
      problem: 'a negative amount',
      rule: buildRule({ amount: -5 }),
      reason: 'Enter an amount greater than zero, for example 12.50.',
    },
    {
      problem: 'a description of spaces',
      rule: buildRule({ description: '   ' }),
      reason: 'Enter a description.',
    },
    {
      problem: 'no category',
      rule: buildRule({ category: null }),
      reason: 'Choose a category.',
    },
    {
      problem: 'an end before the start',
      rule: buildRule({
        startDate: '2026-01-15T00:00:00.000Z',
        endDate: '2026-01-14T00:00:00.000Z',
      }),
      reason: 'The end date cannot be before the start.',
    },
  ])('refuses $problem, and sends nothing', async ({ rule, reason }) => {
    const requests = installFakeApi(() => undefined);
    const { result: form } = renderForm(rule);

    await act(async () => {
      await form.current.handleNoteChange('A new note');
    });
    await pressSave(form);

    await waitFor(() => expect(form.current.alertReason).toBe(reason));
    expect(getWrites(requests)).toEqual([]);
    expect(mockGoBack).not.toHaveBeenCalled();
  });

  it('accepts an end on the day of the start', async () => {
    const requests = installFakeApi(() => undefined);
    const { result: form } = renderForm(
      buildRule({
        startDate: '2026-01-15T00:00:00.000Z',
        endDate: '2026-01-15T00:00:00.000Z',
      }),
    );

    await typeDescription(form, 'New rent');
    await pressSave(form);

    await waitFor(() => expect(mockGoBack).toHaveBeenCalledTimes(1));
    expect(getWrites(requests)).toHaveLength(1);
  });

  it('closes, and sends nothing, without a change', async () => {
    const requests = installFakeApi(() => undefined);
    const { result: form } = renderForm();

    await pressSave(form);

    await waitFor(() => expect(mockGoBack).toHaveBeenCalledTimes(1));
    expect(getWrites(requests)).toEqual([]);
  });

  it('goes back one time after two fast saves without a change', async () => {
    installFakeApi(() => undefined);
    const { result: form } = renderForm();

    await act(async () => {
      await Promise.all([
        form.current.handleSubmit(),
        form.current.handleSubmit(),
      ]);
    });

    expect(mockGoBack).toHaveBeenCalledTimes(1);
  });

  it.each([
    {
      failure: 'an error of the API',
      breakSave: () => {
        throw new FakeApiFailure(500);
      },
      isOnline: true,
      reason: 'Try again later.',
    },
    {
      failure: 'a missing network',
      breakSave: () => {
        throw new Error('No network');
      },
      isOnline: false,
      reason: 'Check your connection, then try again.',
    },
  ])(
    'says "$reason" after $failure, keeps the typed data, and a second save succeeds',
    async ({ breakSave, isOnline, reason }) => {
      onlineManager.setOnline(isOnline);
      installFakeApi(breakSave);
      const { result: form } = renderForm();
      await typeDescription(form, 'New rent');

      await pressSave(form);
      await waitFor(() => expect(form.current.alertReason).toBe(reason));
      expect(form.current.values.description).toBe('New rent');
      expect(mockGoBack).not.toHaveBeenCalled();

      onlineManager.setOnline(true);
      const requests = installFakeApi(() => undefined);
      act(() => form.current.handleAlertClose());
      expect(form.current.alertReason).toBeNull();
      await pressSave(form);

      await waitFor(() => expect(mockGoBack).toHaveBeenCalledTimes(1));
      expect(getWrites(requests)[0].body).toMatchObject({
        description: 'New rent',
      });
    },
  );

  it('says that the rule or its category no longer exists after a 404', async () => {
    installFakeApi(() => {
      throw new FakeApiFailure(404);
    });
    const { result: form } = renderForm();
    await typeDescription(form, 'New rent');

    await pressSave(form);

    await waitFor(() =>
      expect(form.current.alertReason).toBe(
        'The recurring item or its category no longer exists. Choose another category, or go back to the list.',
      ),
    );
    expect(form.current.values.description).toBe('New rent');
    expect(mockGoBack).not.toHaveBeenCalled();
  });

  it('sends one request when the person saves again during the wait', async () => {
    const { waitForRelease, release } = holdAnswer();
    const requests = installFakeApi(waitForRelease);
    const { result: form } = renderForm();
    await typeDescription(form, 'New rent');
    await pressSave(form);
    await waitFor(() => expect(form.current.isSaving).toBe(true));

    await pressSave(form);
    await release();

    await waitFor(() => expect(mockGoBack).toHaveBeenCalledTimes(1));
    expect(getWrites(requests)).toHaveLength(1);
  });

  it('does not go back again when the person left during the save', async () => {
    const { waitForRelease, release } = holdAnswer();
    const requests = installFakeApi(waitForRelease);
    const { result: form, unmount } = renderForm();
    await typeDescription(form, 'New rent');
    await pressSave(form);
    await waitFor(() => expect(getWrites(requests)).toHaveLength(1));

    unmount();
    await release();
    await waitForLateAnswer();

    expect(mockGoBack).not.toHaveBeenCalled();
  });
});

describe('useRecurringRuleForm, on "Cancel"', () => {
  it('goes back and sends nothing, with typed data', async () => {
    const requests = installFakeApi(() => undefined);
    const { result: form } = renderForm();
    await typeDescription(form, 'New rent');

    act(() => form.current.handleCancel());
    await waitForLateAnswer();

    expect(mockGoBack).toHaveBeenCalledTimes(1);
    expect(getWrites(requests)).toEqual([]);
  });
});

describe('useRecurringRuleForm, on the typed data', () => {
  it.each([
    { field: 'category', openSheet: 'handleOpenCategorySheet' },
    { field: 'frequency', openSheet: 'handleOpenFrequencySheet' },
    { field: 'end date', openSheet: 'handleOpenEndDatePicker' },
  ] as const)(
    'keeps the $field when its sheet closes without a choice',
    async ({ openSheet }) => {
      const showSheet = jest
        .spyOn(SheetManager, 'show')
        .mockResolvedValueOnce(undefined);
      const { result: form } = renderForm(
        buildRule({
          category: buildCategory({ id: 3, name: 'Home' }),
          frequency: 'MONTHLY',
          endDate: '2027-12-31T00:00:00.000Z',
        }),
      );

      await act(() => form.current[openSheet]());

      expect(showSheet).toHaveBeenCalledTimes(1);
      expect(form.current.values).toMatchObject({
        category: { id: 3, name: 'Home' },
        frequency: 'MONTHLY',
        endDate: '31-12-2027',
      });
    },
  );

  it('offers the income categories for an income', async () => {
    const showSheet = jest
      .spyOn(SheetManager, 'show')
      .mockResolvedValueOnce(undefined);
    const { result: form } = renderForm(buildRule({ type: 'INCOME' }));

    await act(() => form.current.handleOpenCategorySheet());

    expect(showSheet).toHaveBeenCalledWith('select-category-sheet', {
      payload: { type: 'INCOME' },
    });
  });

  it('keeps it when the rule arrives again with other data', async () => {
    const { result: form, rerender } = renderForm(buildRule({ amount: 750 }));
    await typeDescription(form, 'New rent');

    rerender(buildRule({ description: 'Changed elsewhere', amount: 1 }));

    expect(form.current.values).toMatchObject({
      description: 'New rent',
      amount: '750',
    });
  });
});
