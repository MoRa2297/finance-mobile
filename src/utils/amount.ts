import * as Yup from 'yup';

interface IAmountMessages {
  required: string;
  invalid: string;
}

type TAmountAboveZeroMessages = Pick<IAmountMessages, 'invalid'> & {
  /** Also for an amount that is missing. */
  notAboveZero: string;
};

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

export const amountSchema = (messages: IAmountMessages) =>
  Yup.number()
    .transform((_value, originalValue) => parseAmount(String(originalValue)))
    .typeError(messages.invalid)
    .required(messages.required);

export const amountAboveZeroSchema = ({
  notAboveZero,
  invalid,
}: TAmountAboveZeroMessages) =>
  amountSchema({ required: notAboveZero, invalid }).moreThan(0, notAboveZero);
