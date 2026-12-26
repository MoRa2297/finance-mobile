import { act, fireEvent } from '@testing-library/react-native';
import { Slot } from 'expo-router';
import { renderRouter, screen } from 'expo-router/testing-library';
import { ActionSheetIOS } from 'react-native';

import SettingsScreen from '@/app/(auth)/(tabs)/settings';
import RecurringRulesScreen from '@/app/(auth)/recurring-rules/index';
import RecurringRuleFormScreen from '@/app/(auth)/recurring-rules/recurring-rule-form';
import '@/i18n';
import type { RecurringRuleWithRelations } from '@/types';
import { AppProviders } from './app-providers';
import { FakeApiFailure, installFakeApi } from './fake-api';
import type { IFakeRequest } from './fake-api';
import { UiKittenProviders } from './ui-kitten-providers';

type TElement = ReturnType<typeof screen.getByText>;

export const LIST_URL = '/recurring-rules';

/** Keeps the rules as the API does. `beforeAnswer` can fail, or wait. */
export const serveRules = (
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
    if (method === 'get') return rule;

    const otherRules = currentRules.filter(({ id }) => id !== rule.id);
    currentRules =
      method === 'delete'
        ? otherRules
        : [...otherRules, Object.assign({}, rule, body)];
    return rule;
  });
};

export const openScreenAt = (initialUrl: string) =>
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
      '(auth)/recurring-rules/recurring-rule-form': RecurringRuleFormScreen,
    },
    { initialUrl },
  );

/** The element that a screen reader reads when it reaches this text. */
export const getSpokenElement = (text: string): TElement => {
  let element: TElement | null = screen.getByText(text).parent;
  while (element && !element.props.accessible) element = element.parent;
  if (!element) throw new Error(`"${text}" is not inside a single element`);
  return element;
};

/** Opens the menu of a rule and chooses the option with this text. */
export const chooseOption = async (description: string, option: string) => {
  jest
    .spyOn(ActionSheetIOS, 'showActionSheetWithOptions')
    .mockImplementationOnce(({ options }, onSelect) => {
      const index = options.indexOf(option);
      if (index === -1) throw new Error(`"${option}" is not in the menu`);
      onSelect(index);
    });

  fireEvent.press(await screen.findByLabelText(`Actions for ${description}`));
};

// `renderRouter` turns on the fake timers, so the time moves by hand.
export const waitForPendingAnswers = () =>
  act(() => jest.advanceTimersByTimeAsync(50));
