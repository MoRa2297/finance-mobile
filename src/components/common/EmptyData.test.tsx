import React from 'react';
import { render, screen, within } from '@testing-library/react-native';

import { UiKittenProviders } from '@/test/ui-kitten-providers';
import { EmptyData } from './EmptyData';

describe('EmptyData', () => {
  it('keeps the action outside the element that reads the message', () => {
    render(
      <EmptyData
        title="The data did not load"
        subtitle="Try again."
        action={{ label: 'Retry', onPress: jest.fn() }}
      />,
      { wrapper: UiKittenProviders },
    );

    const message = screen.getByRole('summary', {
      name: 'The data did not load. Try again.',
    });

    expect(screen.getByRole('button', { name: 'Retry' })).toBeOnTheScreen();
    expect(within(message).queryByRole('button')).toBeNull();
  });
});
