import { useTranslations } from "next-intl"
import { Controller, FieldValues } from "react-hook-form"

import { FormInputProps } from "@/components/input/types"
import { Field, FieldError, FieldLabel } from "@/components/ui/field"
import { InputGroup, InputGroupAddon, InputGroupTextarea } from "@/components/ui/input-group"
import { hasErrors } from "@/utils/input.utils"

type InputTextareaProps = {
  addons?: {
    align: NonNullable<React.ComponentProps<typeof InputGroupAddon>["align"]>
    children: React.ReactNode
  }[]
  errors?: React.ComponentProps<typeof FieldError>["errors"]
  label?: string | null
  onChangeValue?: React.Dispatch<React.SetStateAction<string>>
} & React.ComponentProps<typeof InputGroupTextarea>

function InputTextarea(allProps: InputTextareaProps) {
  const t = useTranslations("components.InputTextarea")
  const {
    addons = [],
    className,
    errors,
    label,
    onChangeValue,
    placeholder = t("placeholder"),
    ...props
  } = allProps
  return (
    <Field className={className}>
      <FieldLabel aria-disabled={props.disabled} aria-required={props.required} htmlFor={props.id}>
        {label}
      </FieldLabel>
      <InputGroup>
        <InputGroupTextarea
          {...props}
          aria-invalid={hasErrors(errors)}
          onChange={(e) => {
            onChangeValue?.(e.target.value)
            props.onChange?.(e)
          }}
          placeholder={placeholder}
        />
        {addons.map((addon, index) => (
          <InputGroupAddon align={addon.align} key={index}>
            {addon.children}
          </InputGroupAddon>
        ))}
      </InputGroup>
      <FieldError errors={errors} />
    </Field>
  )
}

function FormInputTextarea<
  TFieldValues extends FieldValues = FieldValues,
  TTransformedValues extends FieldValues = TFieldValues,
>({
  control,
  name,
  id = name,
  ...props
}: FormInputProps<TFieldValues, TTransformedValues> & InputTextareaProps) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <InputTextarea errors={[fieldState.error]} id={id} {...field} {...props} />
      )}
    />
  )
}

export { FormInputTextarea, InputTextarea }
