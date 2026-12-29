import type { TFunction } from 'i18next';
import * as Yup from 'yup';

interface IAmountMessages {
  required: string;
  invalid: string;
}

const AMOUNT_PATTERN = /^-?(\d+([.,]\d{0,2})?|[.,]\d{1,2})$/;

/** Returns `NaN` when the text is not an amount. */
export const parseAmount = (text: string): number => {
  const trimmedText = text.trim();
  if (!AMOUNT_PATTERN.test(trimmedText)) return NaN;
  return Number(trimmedText.replace(',', '.'));
};

export const roundToCents = (amount: number): number =>
  Number(amount.toFixed(2));

/** The text of a saved amount, rounded to the decimals that a form accepts. */
export const toAmountText = (amount: number): string =>
  String(roundToCents(amount));

export const formatEuro = (amount: number): string =>
  `${amount.toLocaleString('it-IT', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })} €`;

/** For the setting of the app that hides the money. */
export const formatEuroOrHidden = ({
  amount,
  isVisible,
}: {
  amount: number;
  isVisible: boolean;
}): string => (isVisible ? formatEuro(amount) : '--');

export const amountSchema = (messages: IAmountMessages) =>
  Yup.number()
    .transform((_value, originalValue) => parseAmount(String(originalValue)))
    .typeError(messages.invalid)
    .required(messages.required);

export const amountAboveZeroSchema = (t: TFunction) => {
  const notAboveZero = t('validation:amountAboveZero');
  return amountSchema({
    required: notAboveZero,
    invalid: t('validation:amount'),
  }).moreThan(0, notAboveZero);
};
