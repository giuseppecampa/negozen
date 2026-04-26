/* eslint-disable eqeqeq */

import { FieldValues, UseFormReturn, useWatch } from "react-hook-form"

import { getTypedKeys } from "@/utils/basic.utils"

export default function useIsFormDirty<
  TFieldValues extends FieldValues,
  TTransformedValues extends FieldValues = TFieldValues,
>(form: UseFormReturn<TFieldValues, unknown, TTransformedValues>) {
  const currentValues = useWatch({ control: form.control }) as Partial<TFieldValues>
  const defaultValues = form.formState.defaultValues as Partial<TFieldValues>
  return getTypedKeys(currentValues).some((key) => currentValues[key] != defaultValues[key])
}
