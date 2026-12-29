import { SheetDefinition, registerSheet } from 'react-native-actions-sheet';
import { CardTypeSelectSheet } from '@components/sheets/CardTypeSelectSheet/CardTypeSelectSheet';
import { BankAccountSelectSheet } from '@components/sheets/BankAccountSelectSheet/BankAccountSelectSheet';
import {
  PickerItem,
  PickerSheet,
} from '@components/sheets/PickerSheet/PickerSheet';
import {
  BankCard,
  Category,
  CategoryIcon,
  CategoryType,
  Color,
  Frequency,
  Transaction,
} from '@/types';
import { ColorSheet } from '@components/sheets/ColorSheet/ColorSheet';
import { IconSheet } from '@components/sheets/IconSheet/IconSheet';
import { CategoryFormSheet } from '@components/sheets/CategoryFormSheet/CategoryFormSheet';
import { BankSelectSheet } from '@components/sheets/BankSelectSheet/BankSelectSheet';
import { BankAccountTypeSheet } from '@components/sheets/BankAccountTypeSheet/BankAccountTypeSheet';
import { DatePickerSheet } from '@components/sheets/DatePickerSheet/DatePickerSheet';
import { TransactionDetailSheet } from '@components/sheets/TransactionDetailSheet/TransactionDetailSheet';
import { SelectCategorySheet } from '@components/sheets/SelectCategorySheet/SelectCategorySheet';
import {
  SelectCardSheet,
  SelectCardSheetPayload,
} from '@components/sheets/SelectCardSheet/SelectCardSheet';
import { SelectFrequencySheet } from '@components/sheets/SelectFrequencySheet/SelectFrequencySheet';
import { LanguageCode } from '@/config';
import type { IYearRange } from '@/utils';
import { LanguageSheet } from '@components/sheets/LanguageSheet/LanguageSheet';

registerSheet('color-sheet', ColorSheet);
registerSheet('icon-sheet', IconSheet);
registerSheet('category-form-sheet', CategoryFormSheet);
registerSheet('bank-select-sheet', BankSelectSheet);
registerSheet('bank-account-type-sheet', BankAccountTypeSheet);
registerSheet('card-type-select-sheet', CardTypeSelectSheet);
registerSheet('bank-account-select-sheet', BankAccountSelectSheet);
registerSheet('picker-sheet', PickerSheet);
registerSheet('date-picker-sheet', DatePickerSheet);
registerSheet('transaction-detail-sheet', TransactionDetailSheet);
registerSheet('select-category-sheet', SelectCategorySheet);
registerSheet('select-card-sheet', SelectCardSheet);
registerSheet('select-frequency-sheet', SelectFrequencySheet);
registerSheet('language-sheet', LanguageSheet);

// TODO improve the typos
declare module 'react-native-actions-sheet' {
  interface Sheets {
    'color-sheet': SheetDefinition<{
      payload: { selected: string; colors: Color[] };
      returnValue: { color: string };
    }>;
    'icon-sheet': SheetDefinition<{
      payload: {
        selected: string;
        selectedColor: string;
        categoryIcons: CategoryIcon[];
      };
      returnValue: { icon: string };
    }>;
    'category-form-sheet': SheetDefinition<{
      payload: { category: any | null; type: CategoryType };
    }>;
    'bank-select-sheet': SheetDefinition<{
      returnValue: { bank: any };
    }>;
    'bank-account-type-sheet': SheetDefinition<{
      returnValue: { accountType: any };
    }>;
    'card-type-select-sheet': SheetDefinition<{
      returnValue: { cardType: any };
    }>;
    'bank-account-select-sheet': SheetDefinition<{
      returnValue: { bankAccount: any };
    }>;
    'picker-sheet': SheetDefinition<{
      payload: { data: { id: number; name?: string; value?: number }[] };
      returnValue: { item: PickerItem };
    }>;
    'date-picker-sheet': SheetDefinition<{
      payload: {
        day: string;
        month: string;
        year: string;
        years: IYearRange;
      };
      returnValue: { day: string; month: string; year: string };
    }>;
    'transaction-detail-sheet': SheetDefinition<{
      payload: {
        transaction: Transaction;
        onEdit: (transaction: Transaction) => void;
        onDelete: (transaction: Transaction) => void;
      };
    }>;
    'select-category-sheet': SheetDefinition<{
      payload: { type: CategoryType; excludedCategoryIds?: number[] };
      returnValue: { item: Category };
    }>;
    'select-card-sheet': SheetDefinition<{
      payload: SelectCardSheetPayload;
      returnValue: { item: BankCard };
    }>;
    'select-frequency-sheet': {
      returnValue: { frequency: Frequency };
    };
    'language-sheet': SheetDefinition<{
      payload: {
        currentLanguage: LanguageCode;
      };
      returnValue: {
        code: LanguageCode;
      };
    }>;
  }
}

export {};
