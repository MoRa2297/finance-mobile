import React from 'react';
import { render, screen } from '@testing-library/react-native';

import { UiKittenProviders } from '@/test/ui-kitten-providers';
import { SelectInput } from './SelectInput';

describe('SelectInput', () => {
  it('says its name and its value when it is filled', () => {
    render(
      <SelectInput placeholder="Category" value="Home" onPress={jest.fn()} />,
      { wrapper: UiKittenProviders },
    );

    expect(
      screen.getByRole('button', { name: 'Category, Home' }),
    ).toBeOnTheScreen();
  });

  it('says only its name when it is empty', () => {
    render(<SelectInput placeholder="Category" onPress={jest.fn()} />, {
      wrapper: UiKittenProviders,
    });

    expect(screen.getByRole('button')).toHaveAccessibleName('Category');
  });
});
