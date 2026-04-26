"use client"

import { format } from "date-fns"
import { ChevronDownIcon } from "lucide-react"
import { useTranslations } from "next-intl"
import { useState } from "react"
import { Controller, FieldValues } from "react-hook-form"

import { FormInputProps } from "@/components/input/types"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import { Field, FieldError, FieldLabel } from "@/components/ui/field"
import { InputGroupClearButton } from "@/components/ui/input-group"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { hasErrors } from "@/utils/input.utils"
import { cn } from "@/utils/tailwind.utils"

type InputDateProps = {
  errors?: React.ComponentProps<typeof FieldError>["errors"]
  isDisabled?: boolean
  isRequired?: boolean
  label?: string | null
  onChangeValue?: React.Dispatch<React.SetStateAction<Date | undefined>>
  value?: Date | undefined
} & React.ComponentProps<typeof Calendar>

function InputDate({
  className,
  errors,
  isDisabled,
  isRequired,
  label,
  onChangeValue,
  value,
  ...props
}: InputDateProps) {
  const t = useTranslations("components.InputDate")
  const [open, setOpen] = useState(false)
  return (
    <Field className={className}>
      <FieldLabel aria-disabled={isDisabled} aria-required={isRequired} htmlFor={props.id}>
        {label}
      </FieldLabel>
      <Popover onOpenChange={setOpen} open={open}>
        <PopoverTrigger asChild>
          <Button
            aria-invalid={hasErrors(errors)}
            className={cn({ "text-primary/70": !value })}
            disabled={isDisabled}
            variant="input"
          >
            <span>{value ? format(value, "dd/MM/yyyy") : t("placeholder")}</span>
            <div className="flex items-center gap-2">
              {value && <InputGroupClearButton asSpan onClick={() => onChangeValue?.(undefined)} />}
              <ChevronDownIcon
                className={cn("transition-transform duration-200", { "rotate-180": open })}
              />
            </div>
          </Button>
        </PopoverTrigger>
        <PopoverContent align="end" className="w-auto overflow-hidden rounded-xl p-0">
          <Calendar
            {...props}
            captionLayout="dropdown"
            defaultMonth={value}
            disabled={isDisabled || props.disabled}
            mode="single"
            onSelect={(date) => {
              onChangeValue?.(date)
              setOpen(false)
            }}
            selected={value}
          />
        </PopoverContent>
      </Popover>
      <FieldError errors={errors} />
    </Field>
  )
}

function FormInputDate<
  TFieldValues extends FieldValues = FieldValues,
  TTransformedValues extends FieldValues = TFieldValues,
>({
  control,
  name,
  id = name,
  ...props
}: FormInputProps<TFieldValues, TTransformedValues> & InputDateProps) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <InputDate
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

export { FormInputDate, InputDate }
