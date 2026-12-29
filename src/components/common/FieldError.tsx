import React, { FC } from 'react';
import { StyleSheet } from 'react-native';
import { Text } from '@ui-kitten/components';

import { theme } from '@/config/theme';

interface IFieldErrorProps {
  message: string;
}

export const FieldError: FC<IFieldErrorProps> = ({ message }) => (
  <Text style={styles.message}>{message}</Text>
);

const styles = StyleSheet.create({
  message: {
    color: theme.colors.red,
    fontSize: theme.fontSize.sm,
  },
});
