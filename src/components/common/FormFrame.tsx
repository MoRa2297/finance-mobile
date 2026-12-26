import React from 'react';
import type { FC, PropsWithChildren } from 'react';
import { StyleSheet } from 'react-native';

import { theme } from '@/config/theme';
import { ScreenContainer } from '@components/ui/ScreenContainer';

export const FormFrame: FC<PropsWithChildren> = ({ children }) => (
  <ScreenContainer
    style={styles.container}
    horizontalPadding={false}
    forceNoBottomPadding>
    {children}
  </ScreenContainer>
);

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.secondaryBK },
});
