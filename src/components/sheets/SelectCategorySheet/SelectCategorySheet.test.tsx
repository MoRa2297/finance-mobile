import React from 'react';
import type { PropsWithChildren } from 'react';
import { render, screen } from '@testing-library/react-native';

import '@/i18n';
import { AppProviders } from '@/test/app-providers';
import { buildCategory } from '@/test/build-category';
import { installFakeApi } from '@/test/fake-api';
import { UiKittenProviders } from '@/test/ui-kitten-providers';
import { SelectCategorySheet } from './SelectCategorySheet';

// The real frame shows its content only after a measure of the layout.
jest.mock('react-native-actions-sheet', () => ({
  __esModule: true,
  ...jest.requireActual('react-native-actions-sheet'),
  default: ({ children }: PropsWithChildren) => children,
}));

const FOOD = buildCategory({ id: 1, name: 'Food' });
const HOME = buildCategory({ id: 2, name: 'Home' });
const SALARY = buildCategory({ id: 3, name: 'Salary', type: 'INCOME' });

const openSheet = (excludedCategoryIds?: number[]) => {
  installFakeApi(() => [FOOD, HOME, SALARY]);
  render(
    <UiKittenProviders>
      <AppProviders>
        <SelectCategorySheet
          sheetId="select-category-sheet"
          payload={{ type: 'EXPENSE', excludedCategoryIds }}
        />
      </AppProviders>
    </UiKittenProviders>,
  );
};

describe('SelectCategorySheet', () => {
  it('offers all the categories of the type', async () => {
    openSheet();

    expect(await screen.findByText('Food')).toBeTruthy();
    expect(screen.getByText('Home')).toBeTruthy();
    expect(screen.queryByText('Salary')).toBeNull();
  });

  it('does not offer the excluded categories', async () => {
    openSheet([FOOD.id]);

    expect(await screen.findByText('Home')).toBeTruthy();
    expect(screen.queryByText('Food')).toBeNull();
  });
});
