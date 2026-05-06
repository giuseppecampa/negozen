import { Controller, FieldValues } from "react-hook-form"

import { FormInputProps } from "@/components/input/types"
import { Field, FieldContent, FieldError, FieldLabel } from "@/components/ui/field"
import { Switch } from "@/components/ui/switch"
import { hasErrors } from "@/utils/input.utils"
import { cn } from "@/utils/tailwind.utils"

type InputSwitchProps = {
  errors?: React.ComponentProps<typeof FieldError>["errors"]
  label?: string | null
} & React.ComponentProps<typeof Switch>

function InputSwitch({ className, errors, label, ...props }: InputSwitchProps) {
  return (
    <Field
      className={cn(
        "group-aria-busy/fieldset:pointer-events-none group-aria-busy/fieldset:opacity-50",
        className
      )}
      orientation="horizontal"
    >
      <Switch aria-invalid={hasErrors(errors)} className="mt-1" {...props} />
      <FieldContent>
        <FieldLabel
          aria-disabled={props.disabled}
          aria-required={props.required}
          className="cursor-pointer text-base"
          htmlFor={props.id}
        >
          {label}
        </FieldLabel>
        <FieldError errors={errors} />
      </FieldContent>
    </Field>
  )
}

function FormInputSwitch<
  TFieldValues extends FieldValues = FieldValues,
  TTransformedValues extends FieldValues = TFieldValues,
>({
  control,
  name,
  id = name,
  ...props
}: FormInputProps<TFieldValues, TTransformedValues> & InputSwitchProps) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <InputSwitch
          checked={field.value}
          errors={[fieldState.error]}
          id={id}
          onCheckedChange={field.onChange}
          {...field}
          {...props}
        />
      )}
    />
  )
}

export { FormInputSwitch, InputSwitch }
