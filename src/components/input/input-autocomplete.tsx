"use client"

import { useTranslations } from "next-intl"
import { useRef } from "react"
import { Controller, FieldValues } from "react-hook-form"

import { FormInputProps, InputOption } from "@/components/input/types"
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@/components/ui/combobox"
import { Field, FieldError, FieldLabel } from "@/components/ui/field"
import { InputGroupAddon } from "@/components/ui/input-group"
import { Loader } from "@/components/ui/loader"
import { hasErrors } from "@/utils/input.utils"

type InputAutocompleteProps = {
  addons?: {
    align: NonNullable<React.ComponentProps<typeof InputGroupAddon>["align"]>
    children: React.ReactNode
  }[]
  className?: string
  errors?: React.ComponentProps<typeof FieldError>["errors"]
  isDisabled?: boolean
  isFetching?: boolean
  isRequired?: boolean
  label?: string
  onChangeValue?: React.Dispatch<React.SetStateAction<string>>
  onSubmit?: (value: string) => void
  suggestions: InputOption[]
  value?: string
} & Omit<React.ComponentProps<typeof ComboboxInput>, "onSubmit" | "value">

function InputAutocomplete({
  addons = [],
  className,
  errors,
  isDisabled,
  isFetching,
  isRequired,
  label,
  onChangeValue,
  onSubmit,
  suggestions,
  value,
  ...props
}: InputAutocompleteProps) {
  const t = useTranslations("components.InputAutocomplete")

  const displayValue = suggestions.find((s) => s.value === value)?.label ?? value ?? ""
  const lastValueRef = useRef(displayValue)

  function handleOpenChange(open: boolean) {
    if (!open) {
      onSubmit?.(lastValueRef.current)
    }
  }

  function handleChange(newValue: string) {
    lastValueRef.current = newValue
    onChangeValue?.(newValue)
  }

  return (
    <Field className={className}>
      <FieldLabel aria-disabled={isDisabled} aria-required={isRequired} htmlFor={props.id}>
        {label}
      </FieldLabel>
      <Combobox
        items={isFetching ? [{ label: <Loader />, value: "fetching" }] : suggestions}
        onOpenChange={handleOpenChange}
        onValueChange={(v) => handleChange(typeof v === "string" ? v : "")}
        value={value ?? null}
      >
        <ComboboxInput
          aria-invalid={hasErrors(errors)}
          className="w-full"
          disabled={isDisabled}
          onChange={(e) => handleChange(e.target.value)}
          placeholder={t("placeholder")}
          value={displayValue}
          {...props}
        >
          {addons.map((addon, index) => (
            <InputGroupAddon align={addon.align} key={index}>
              {addon.children}
            </InputGroupAddon>
          ))}
        </ComboboxInput>
        <ComboboxContent>
          <ComboboxEmpty>{t("noSuggestions")}</ComboboxEmpty>
          <ComboboxList>
            {(item, i) => (
              <ComboboxItem
                key={item.value + i}
                onClick={() => {
                  lastValueRef.current = item.value
                  onChangeValue?.(item.value)
                }}
                value={item.value}
              >
                {item.label}
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
      <FieldError errors={errors} />
    </Field>
  )
}

function FormInputAutocomplete<
  TFieldValues extends FieldValues = FieldValues,
  TTransformedValues extends FieldValues = TFieldValues,
>({
  control,
  name,
  id = name,
  ...props
}: FormInputProps<TFieldValues, TTransformedValues> & InputAutocompleteProps) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <InputAutocomplete
          errors={[fieldState.error]}
          id={id}
          onChangeValue={field.onChange}
          {...field}
          {...props}
        />
      )}
    />
  )
}

export { FormInputAutocomplete, InputAutocomplete }
