import * as Yup from 'yup';

const AMOUNT_PATTERN = /^-?(\d+([.,]\d{0,2})?|[.,]\d{1,2})$/;

/** Returns `NaN` when the text is not an amount. */
export const parseAmount = (text: string): number => {
  const trimmedText = text.trim();
  if (!AMOUNT_PATTERN.test(trimmedText)) return NaN;
  return Number(trimmedText.replace(',', '.'));
};

/** The text of a saved amount, rounded to the decimals that a form accepts. */
export const toAmountText = (amount: number): string =>
  String(Number(amount.toFixed(2)));

export const formatEuro = (amount: number): string =>
  `${amount.toLocaleString('it-IT', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })} €`;

export const amountSchema = (messages: { required: string; invalid: string }) =>
  Yup.number()
    .transform((_value, originalValue) => parseAmount(String(originalValue)))
    .typeError(messages.invalid)
    .required(messages.required);

export const amountAboveZeroSchema = (messages: {
  required: string;
  invalid: string;
}) => amountSchema(messages).moreThan(0, messages.required);
