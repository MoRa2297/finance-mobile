import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react-native';

import '@/i18n';
import { UiKittenProviders } from '@/test/ui-kitten-providers';
import { Header } from './Header';

const mockGoBack = jest.fn();

jest.mock('expo-router', () => ({
  useRouter: () => ({ back: mockGoBack }),
}));

describe('Header', () => {
  it('goes back from the arrow named "Back"', () => {
    render(<Header left={{ type: 'back' }} />, { wrapper: UiKittenProviders });

    fireEvent.press(screen.getByRole('button', { name: 'Back' }));

    expect(mockGoBack).toHaveBeenCalledTimes(1);
  });
});
