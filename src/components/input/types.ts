import { Control, FieldValues, Path } from "react-hook-form"

export type FormInputProps<
  TFieldValues extends FieldValues = FieldValues,
  TTransformedValues extends FieldValues = TFieldValues,
> = {
  control: Control<TFieldValues, unknown, TTransformedValues>
  name: Path<TFieldValues>
}

export type InputOption = {
  label: string
  value: string
}
