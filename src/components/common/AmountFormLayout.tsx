import React, { FC } from 'react';
import type { PropsWithChildren } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Text } from '@ui-kitten/components';
import { useTranslation } from 'react-i18next';

import { GLOBAL_BORDER_RADIUS, HORIZONTAL_PADDING } from '@/config/constants';
import { theme } from '@/config/theme';
import { Alert } from '@components/ui/Alert';
import { Button } from '@components/ui/Button';
import { Header } from '@components/ui/Header';
import { InputIconField } from '@components/ui/InputIconField';
import { FieldError } from './FieldError';

interface IAmountFormLayoutProps {
  title: string;
  amount: string;
  amountError?: string;
  isSaving: boolean;
  saveFailure: { title: string; reason: string } | null;
  onAmountChange: (amount: string) => void;
  onSave: () => void;
  onCancel: () => void;
  onSaveFailureClose: () => void;
}

/** The page of a form with the amount at the top. The children are the fields. */
export const AmountFormLayout: FC<
  PropsWithChildren<IAmountFormLayoutProps>
> = ({
  title,
  amount,
  amountError,
  isSaving,
  saveFailure,
  onAmountChange,
  onSave,
  onCancel,
  onSaveFailureClose,
  children,
}) => {
  const { t } = useTranslation('common');

  return (
    <>
      <Header
        left={{
          type: 'back',
          variant: 'text',
          text: t('common:cancel'),
          onPress: onCancel,
        }}
        center={{ type: 'title', title }}
      />

      <View style={styles.amountSection}>
        <Text category="p2" style={styles.amountLabel}>
          {t('common:amountInEuros')}
        </Text>
        <InputIconField
          placeholder={t('common:amountInEuros')}
          value={amount}
          onChange={onAmountChange}
          keyboardType="numeric"
          borderBottom={false}
          editable={!isSaving}
        />
        {amountError && <FieldError message={amountError} />}
      </View>

      <View style={styles.fieldsSection}>
        <ScrollView
          contentContainerStyle={styles.fields}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled">
          {children}
        </ScrollView>

        <View style={styles.saveSection}>
          <Button
            buttonText={t('common:save')}
            onPress={onSave}
            style={styles.saveButton}
            isLoading={isSaving}
            isDisabled={isSaving}
          />
        </View>
      </View>

      {saveFailure && (
        <Alert
          visible
          title={saveFailure.title}
          subtitle={saveFailure.reason}
          primaryButtonText={t('common:gotIt')}
          onPrimaryPress={onSaveFailureClose}
        />
      )}
    </>
  );
};

const styles = StyleSheet.create({
  amountSection: {
    paddingHorizontal: HORIZONTAL_PADDING,
    paddingTop: theme.spacing.md,
    gap: theme.spacing.xs,
  },
  amountLabel: { color: theme.colors.textHint },
  fieldsSection: {
    flex: 1,
    backgroundColor: theme.colors.primaryBK,
    borderTopLeftRadius: GLOBAL_BORDER_RADIUS,
    borderTopRightRadius: GLOBAL_BORDER_RADIUS,
    marginTop: theme.spacing.sm,
  },
  fields: {
    paddingHorizontal: HORIZONTAL_PADDING,
    paddingTop: theme.spacing.md,
    paddingBottom: theme.spacing.lg,
    gap: theme.spacing.sm,
  },
  saveSection: {
    paddingHorizontal: HORIZONTAL_PADDING,
    paddingTop: theme.spacing.md,
    paddingBottom: theme.spacing.lg,
    backgroundColor: theme.colors.primaryBK,
  },
  saveButton: {
    width: '60%',
    alignSelf: 'center',
    borderRadius: GLOBAL_BORDER_RADIUS,
    backgroundColor: theme.colors.primary,
  },
});
