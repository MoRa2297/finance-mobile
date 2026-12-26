import React from 'react';
import * as eva from '@eva-design/eva';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { ApplicationProvider, IconRegistry } from '@ui-kitten/components';
import { EvaIconsPack } from '@ui-kitten/eva-icons';
import { SheetManager } from 'react-native-actions-sheet';

import '@/i18n';
import { RecurrenceSelector } from './RecurrenceSelector';

describe('RecurrenceSelector', () => {
  it('keeps the end date when the person closes the sheet without a choice', async () => {
    const showSheet = jest
      .spyOn(SheetManager, 'show')
      .mockResolvedValueOnce(undefined);
    const onChange = jest.fn();
    render(
      <>
        <IconRegistry icons={EvaIconsPack} />
        <ApplicationProvider {...eva} theme={eva.dark}>
          <RecurrenceSelector
            values={{
              recurrent: true,
              frequency: 'MONTHLY',
              endDate: '05-03-2026',
            }}
            onChange={onChange}
          />
        </ApplicationProvider>
      </>,
    );

    await act(async () => {
      fireEvent.press(screen.getByText('05-03-2026'));
    });

    expect(showSheet).toHaveBeenCalledTimes(1);
    expect(onChange).not.toHaveBeenCalled();
  });
});
