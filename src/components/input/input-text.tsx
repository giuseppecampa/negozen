import { useTranslations } from "next-intl"
import { Controller, FieldValues } from "react-hook-form"

import { FormInputProps } from "@/components/input/types"
import { Field, FieldError, FieldLabel } from "@/components/ui/field"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupClearButton,
  InputGroupInput,
} from "@/components/ui/input-group"
import { hasErrors } from "@/utils/input.utils"

type InputTextProps = {
  addons?: {
    align: NonNullable<React.ComponentProps<typeof InputGroupAddon>["align"]>
    children: React.ReactNode
  }[]
  errors?: React.ComponentProps<typeof FieldError>["errors"]
  label?: string | null
  onChangeValue?: React.Dispatch<React.SetStateAction<string>>
} & React.ComponentProps<typeof InputGroupInput>

function InputText(allProps: InputTextProps) {
  const t = useTranslations("components.InputText")
  const {
    addons = [],
    className,
    errors,
    label,
    onChangeValue,
    placeholder = t("placeholder"),
    ...props
  } = allProps

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    onChangeValue?.(e.target.value)
    props.onChange?.(e)
  }

  return (
    <Field className={className}>
      <FieldLabel aria-disabled={props.disabled} aria-required={props.required} htmlFor={props.id}>
        {label}
      </FieldLabel>
      <InputGroup>
        <InputGroupInput
          {...props}
          aria-invalid={hasErrors(errors)}
          onChange={handleChange}
          placeholder={placeholder}
        />
        {!!props.value && !props.disabled && (
          <InputGroupAddon align="inline-end">
            <InputGroupClearButton
              onClick={() => {
                handleChange({ target: { value: "" } } as React.ChangeEvent<HTMLInputElement>)
              }}
            />
          </InputGroupAddon>
        )}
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

function FormInputText<
  TFieldValues extends FieldValues = FieldValues,
  TTransformedValues extends FieldValues = TFieldValues,
>({
  control,
  name,
  id = name,
  ...props
}: FormInputProps<TFieldValues, TTransformedValues> & InputTextProps) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <InputText errors={[fieldState.error]} id={id} {...field} {...props} />
      )}
    />
  )
}

export { FormInputText, InputText }
