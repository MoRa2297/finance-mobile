import React from 'react';
import type { FC, PropsWithChildren } from 'react';
import * as eva from '@eva-design/eva';
import { ApplicationProvider, IconRegistry } from '@ui-kitten/components';
import { EvaIconsPack } from '@ui-kitten/eva-icons';

/** The icons and the theme that the UI Kitten components need. */
export const UiKittenProviders: FC<PropsWithChildren> = ({ children }) => (
  <>
    <IconRegistry icons={EvaIconsPack} />
    <ApplicationProvider {...eva} theme={eva.dark}>
      {children}
    </ApplicationProvider>
  </>
);
