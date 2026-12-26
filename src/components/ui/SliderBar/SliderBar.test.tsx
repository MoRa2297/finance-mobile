import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react-native';

import '@/i18n';
import { UiKittenProviders } from '@/test/ui-kitten-providers';
import { SliderBar } from './SliderBar';

const TABS = [
  { title: 'Active', value: 'active' },
  { title: 'Paused', value: 'paused' },
];

describe('SliderBar', () => {
  it('announces only the pressed tab as selected', () => {
    render(<SliderBar tabs={TABS} onTabChange={jest.fn()} />, {
      wrapper: UiKittenProviders,
    });

    fireEvent.press(screen.getByRole('button', { name: 'Paused' }));

    expect(screen.getByRole('button', { name: 'Paused' })).toBeSelected();
    expect(screen.getByRole('button', { name: 'Active' })).not.toBeSelected();
  });
});
