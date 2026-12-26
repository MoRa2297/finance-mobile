export const getSpokenFieldName = (label: string, value?: string): string =>
  value ? `${label}, ${value}` : label;
