import React, { useState } from 'react';
import type { ComponentType } from 'react';
import { act } from '@testing-library/react-native';
import { Slot } from 'expo-router';
import { renderRouter, screen } from 'expo-router/testing-library';

import '@/i18n';
import { AppProviders } from './app-providers';
import { UiKittenProviders } from './ui-kitten-providers';

type TElement = ReturnType<typeof screen.getByText>;

interface IRenderAppOptions {
  screens: Record<string, ComponentType>;
  initialUrl: string;
  /** Without it, the clock starts from the real date. */
  today?: string;
}

// `renderRouter` starts the fake clock itself, so the date can only change
// at the first render, before the first screen.
const useFakeToday = (today?: string) =>
  useState(() => today && jest.setSystemTime(new Date(today)));

/** The screens at their addresses, inside the providers of the app. */
export const renderApp = ({
  screens,
  initialUrl,
  today,
}: IRenderAppOptions) => {
  const RootLayout = () => {
    useFakeToday(today);

    return (
      <UiKittenProviders>
        <AppProviders>
          <Slot />
        </AppProviders>
      </UiKittenProviders>
    );
  };

  return renderRouter({ _layout: RootLayout, ...screens }, { initialUrl });
};

/** The element that a screen reader reads when it reaches this text. */
export const getSpokenElement = (text: string): TElement => {
  let element: TElement | null = screen.getByText(text).parent;
  while (element && !element.props.accessible) element = element.parent;
  if (!element) throw new Error(`"${text}" is not inside a single element`);
  return element;
};

// `renderRouter` turns on the fake timers, so the time moves by hand.
export const waitForPendingAnswers = () =>
  act(() => jest.advanceTimersByTimeAsync(50));
