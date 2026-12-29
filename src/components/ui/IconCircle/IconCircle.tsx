import React, { FC } from 'react';
import { StyleSheet, View } from 'react-native';

import { theme } from '@/config/theme';
import { Icon } from '@components/ui/Icon';

interface IIconCircleProps {
  iconName: string;
  backgroundColor: string;
}

const CIRCLE_SIZE = 45;
const ICON_SIZE = 24;

export const IconCircle: FC<IIconCircleProps> = ({
  iconName,
  backgroundColor,
}) => (
  <View style={[styles.circle, { backgroundColor }]}>
    <Icon name={iconName} color={theme.colors.basic100} size={ICON_SIZE} />
  </View>
);

const styles = StyleSheet.create({
  circle: {
    alignItems: 'center',
    justifyContent: 'center',
    width: CIRCLE_SIZE,
    height: CIRCLE_SIZE,
    borderRadius: theme.borderRadius.full,
  },
});
