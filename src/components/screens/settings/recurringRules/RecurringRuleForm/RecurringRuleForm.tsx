import React, { FC } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Text } from '@ui-kitten/components';
import { useTranslation } from 'react-i18next';

import { GLOBAL_BORDER_RADIUS, HORIZONTAL_PADDING } from '@/config/constants';
import { theme } from '@/config/theme';
import type { RecurringRuleWithRelations } from '@/types';
import { getFrequencyTextKey } from '@/utils/frequency-text-key';
import { Alert } from '@components/ui/Alert';
import { Button } from '@components/ui/Button';
import { DateInputField } from '@components/ui/DateInputField';
import { Header } from '@components/ui/Header';
import { InputIconField } from '@components/ui/InputIconField';
import { SelectInput } from '@components/ui/SelectInput';
import { useRecurringRuleForm } from '@hooks/screens/recurringRules';
import { ReadOnlyRuleDetails } from '../ReadOnlyRuleDetails';

interface IRecurringRuleFormProps {
  rule: RecurringRuleWithRelations;
}

export const RecurringRuleForm: FC<IRecurringRuleFormProps> = ({ rule }) => {
  const { t } = useTranslation([
    'recurringRulesPage',
    'transactionPage',
    'common',
  ]);

  const {
    values,
    hasCategoryField,
    isSaving,
    alertReason,
    handleSubmit,
    handleCancel,
    handleAlertClose,
    handleAmountChange,
    handleDescriptionChange,
    handleNoteChange,
    handleOpenCategorySheet,
    handleOpenFrequencySheet,
    handleOpenEndDatePicker,
  } = useRecurringRuleForm(rule);

  return (
    <>
      <Header
        left={{
          type: 'back',
          variant: 'text',
          text: t('common:cancel'),
          onPress: handleCancel,
        }}
        center={{ type: 'title', title: t('common:edit') }}
      />

      <View style={styles.topSection}>
        <Text category="p2" style={styles.sectionLabel}>
          {t('common:amountInEuros')}
        </Text>
        <InputIconField
          placeholder={t('common:amountInEuros')}
          value={values.amount}
          onChange={handleAmountChange}
          keyboardType="numeric"
          borderBottom={false}
          editable={!isSaving}
        />
      </View>

      <View style={styles.bottomSection}>
        <ScrollView
          contentContainerStyle={styles.bottomContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled">
          <InputIconField
            placeholder={t('form.description')}
            value={values.description}
            onChange={handleDescriptionChange}
            iconName="edit-outline"
            editable={!isSaving}
          />
          {hasCategoryField && (
            <SelectInput
              placeholder={t('form.category')}
              value={values.category?.name}
              iconName="bookmark-outline"
              valueBordered
              onPress={handleOpenCategorySheet}
              disabled={isSaving}
            />
          )}
          <SelectInput
            placeholder={t('transactionPage:recurrence.frequencyPlaceholder')}
            value={t(getFrequencyTextKey(values.frequency))}
            iconName="repeat-outline"
            valueBordered
            onPress={handleOpenFrequencySheet}
            disabled={isSaving}
          />
          <DateInputField
            placeholder={t('form.endDate')}
            value={values.endDate ?? undefined}
            iconName="calendar-outline"
            onPress={handleOpenEndDatePicker}
            disabled={isSaving}
          />
          <InputIconField
            placeholder={t('form.note')}
            value={values.note}
            onChange={handleNoteChange}
            iconName="file-text-outline"
            editable={!isSaving}
          />
          <ReadOnlyRuleDetails rule={rule} />
        </ScrollView>

        <View style={styles.buttonContainer}>
          <Button
            buttonText={t('common:save')}
            onPress={handleSubmit}
            style={styles.submitButton}
            isLoading={isSaving}
            isDisabled={isSaving}
          />
        </View>
      </View>

      {alertReason && (
        <Alert
          visible
          title={t('form.notSaved')}
          subtitle={alertReason}
          primaryButtonText={t('common:gotIt')}
          onPrimaryPress={handleAlertClose}
        />
      )}
    </>
  );
};

const styles = StyleSheet.create({
  topSection: {
    paddingHorizontal: HORIZONTAL_PADDING,
    paddingTop: theme.spacing.md,
    gap: theme.spacing.xs,
  },
  sectionLabel: { color: theme.colors.textHint },
  bottomSection: {
    flex: 1,
    backgroundColor: theme.colors.primaryBK,
    borderTopLeftRadius: GLOBAL_BORDER_RADIUS,
    borderTopRightRadius: GLOBAL_BORDER_RADIUS,
    marginTop: theme.spacing.sm,
  },
  bottomContent: {
    paddingHorizontal: HORIZONTAL_PADDING,
    paddingTop: theme.spacing.md,
    paddingBottom: theme.spacing.lg,
  },
  buttonContainer: {
    paddingHorizontal: HORIZONTAL_PADDING,
    paddingTop: theme.spacing.md,
    paddingBottom: theme.spacing.lg,
    backgroundColor: theme.colors.primaryBK,
  },
  submitButton: {
    width: '60%',
    alignSelf: 'center',
    borderRadius: GLOBAL_BORDER_RADIUS,
    backgroundColor: theme.colors.primary,
  },
});
