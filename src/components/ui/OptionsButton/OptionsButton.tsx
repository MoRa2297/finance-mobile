import React, { FC } from 'react';
import { Pressable, StyleSheet } from 'react-native';

import { Icon } from '@/components/ui/Icon';
import { theme } from '@/config/theme';

interface IOptionsButtonProps {
  onPress: () => void;
  size?: number;
  color?: string;
  iconName?: string;
  disabled?: boolean;
  accessibilityLabel?: string;
}

export const OptionsButton: FC<IOptionsButtonProps> = ({
  onPress,
  size = 28,
  color = theme.colors.basic100,
  iconName = 'more-horizontal-outline',
  disabled = false,
  accessibilityLabel,
}) => (
  <Pressable
    onPress={onPress}
    disabled={disabled}
    style={disabled && styles.disabled}
    hitSlop={10}
    accessibilityRole="button"
    accessibilityLabel={accessibilityLabel}>
    <Icon name={iconName} color={color} size={size} />
  </Pressable>
);

const styles = StyleSheet.create({
  disabled: {
    opacity: 0.5,
  },
});
