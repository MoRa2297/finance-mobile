export const getFieldAccessibilityLabel = (
  label: string,
  value?: string,
): string => (value ? `${label}, ${value}` : label);
