import React, { FC } from 'react';
import { Pressable } from 'react-native';

import { Icon } from '@/components/ui/Icon';
import { theme } from '@/config/theme';

interface IOptionsButtonProps {
  onPress: () => void;
  size?: number;
  color?: string;
  iconName?: string;
  accessibilityLabel?: string;
}

export const OptionsButton: FC<IOptionsButtonProps> = ({
  onPress,
  size = 28,
  color = theme.colors.basic100,
  iconName = 'more-horizontal-outline',
  accessibilityLabel,
}) => (
  <Pressable
    onPress={onPress}
    hitSlop={10}
    accessibilityRole="button"
    accessibilityLabel={accessibilityLabel}>
    <Icon name={iconName} color={color} size={size} />
  </Pressable>
);
