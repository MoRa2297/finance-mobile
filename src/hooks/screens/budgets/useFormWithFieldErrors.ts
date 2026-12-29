import { useState } from 'react';
import { AccessibilityInfo } from 'react-native';
import { useFormik } from 'formik';
import type { FormikConfig, FormikErrors, FormikValues } from 'formik';

interface IFormOptions<TValues> extends Pick<
  FormikConfig<TValues>,
  'initialValues' | 'validationSchema'
> {
  onSave: (values: TValues) => void;
}

/** A form that shows its errors from the first "Save" on, and says them. */
export const useFormWithFieldErrors = <TValues extends FormikValues>({
  initialValues,
  validationSchema,
  onSave,
}: IFormOptions<TValues>) => {
  const [hasTriedToSave, setHasTriedToSave] = useState(false);
  const formik = useFormik<TValues>({
    initialValues,
    validationSchema,
    // Formik requires it, but nothing here calls `submitForm`.
    onSubmit: onSave,
  });
  const fieldErrors: FormikErrors<TValues> = hasTriedToSave
    ? formik.errors
    : {};

  const handleSave = async () => {
    const errorTexts = Object.values(await formik.validateForm());
    setHasTriedToSave(true);
    if (errorTexts.length > 0) {
      AccessibilityInfo.announceForAccessibility(errorTexts.join(' '));
      return;
    }
    onSave(formik.values);
  };

  return {
    values: formik.values,
    isChanged: formik.dirty,
    fieldErrors,
    setFieldValue: formik.setFieldValue,
    handleSave,
  };
};
