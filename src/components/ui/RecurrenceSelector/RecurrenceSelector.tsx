import React, { FC, useCallback } from 'react';
import { View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { SheetManager } from 'react-native-actions-sheet';
import dayjs from 'dayjs';

import { Frequency } from '@/types';
import { DISPLAY_DATE_FORMAT, getYearRange } from '@/utils';
import { getFrequencyTextKey } from '@/utils/frequency-text-key';
import { pickDate } from '@components/sheets/DatePickerSheet/pick-date';
import { SelectInput } from '@components/ui/SelectInput';
import { SwitchInput } from '@components/ui/SwitchInput';
import { DateInputField } from '@components/ui/DateInputField';

export interface RecurrenceValues {
  recurrent: boolean;
  frequency: Frequency | null;
  endDate: string | null;
}

interface RecurrenceSelectorProps {
  values: RecurrenceValues;
  onChange: (values: RecurrenceValues) => void;
  disabled?: boolean;
}

export const RecurrenceSelector: FC<RecurrenceSelectorProps> = ({
  values,
  onChange,
  disabled = false,
}) => {
  const { t } = useTranslation('transactionPage');

  const handleToggle = useCallback(
    (v: boolean) => {
      onChange({
        recurrent: v,
        frequency: null,
        endDate: null,
      });
    },
    [onChange],
  );

  const handleOpenFrequencySheet = useCallback(async () => {
    const result = await SheetManager.show('select-frequency-sheet');
    if (result?.frequency) {
      onChange({ ...values, frequency: result.frequency });
    }
  }, [values, onChange]);

  const handleOpenEndDatePicker = useCallback(async () => {
    const pickedDate = await pickDate({
      initialDate:
        values.endDate || dayjs().add(1, 'month').format(DISPLAY_DATE_FORMAT),
      years: getYearRange({ yearsBack: 0, yearsAhead: 14 }),
    });
    if (pickedDate) onChange({ ...values, endDate: pickedDate });
  }, [values, onChange]);

  const frequencyLabel = values.frequency
    ? t(getFrequencyTextKey(values.frequency))
    : undefined;

  return (
    <View>
      <SwitchInput
        placeholder={t('recurrentPlaceholder')}
        value={values.recurrent}
        iconName="sync-outline"
        onValueChange={handleToggle}
        disabled={disabled}
      />

      {values.recurrent && (
        <>
          <SelectInput
            placeholder={t('recurrence.frequencyPlaceholder')}
            value={frequencyLabel}
            iconName="repeat-outline"
            valueBordered
            onPress={handleOpenFrequencySheet}
            disabled={disabled}
          />

          <DateInputField
            value={values.endDate ?? ''}
            iconName="calendar-outline"
            placeholder={t('recurrence.endDatePlaceholder')}
            onPress={handleOpenEndDatePicker}
            disabled={disabled}
          />
        </>
      )}
    </View>
  );
};
