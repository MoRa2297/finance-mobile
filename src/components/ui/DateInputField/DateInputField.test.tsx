import React from 'react';
import { render, screen } from '@testing-library/react-native';

import { UiKittenProviders } from '@/test/ui-kitten-providers';
import { DateInputField } from './DateInputField';

describe('DateInputField', () => {
  it('says its name and its date when it is filled', () => {
    render(
      <DateInputField
        placeholder="End date"
        value="05-03-2026"
        onPress={jest.fn()}
      />,
      { wrapper: UiKittenProviders },
    );

    expect(
      screen.getByRole('button', { name: 'End date, 05-03-2026' }),
    ).toBeOnTheScreen();
  });
});
