import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react-native';

import { UiKittenProviders } from '@/test/ui-kitten-providers';
import { OptionsButton } from './OptionsButton';

describe('OptionsButton', () => {
  it('is a button with the name that it receives', () => {
    const onPress = jest.fn();
    render(
      <OptionsButton onPress={onPress} accessibilityLabel="Options for Rent" />,
      { wrapper: UiKittenProviders },
    );

    fireEvent.press(screen.getByRole('button', { name: 'Options for Rent' }));

    expect(onPress).toHaveBeenCalledTimes(1);
  });
});
