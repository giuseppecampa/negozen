"use client"

import { Eye, EyeOff } from "lucide-react"
import { useTranslations } from "next-intl"
import { Controller, FieldValues } from "react-hook-form"

import { InputText } from "@/components/input/input-text"
import { FormInputProps } from "@/components/input/types"
import { InputGroupButton } from "@/components/ui/input-group"
import useBoolean from "@/hooks/use-boolean"

type InputPasswordProps = React.ComponentProps<typeof InputText>

function InputPassword({ addons = [], ...props }: InputPasswordProps) {
  const t = useTranslations("components.InputPassword")
  const [isPasswordVisible, setIsPasswordVisible] = useBoolean()
  const title = isPasswordVisible ? t("hidePassword") : t("showPassword")
  return (
    <InputText
      {...props}
      addons={[
        ...addons,
        {
          align: "inline-end",
          children: (
            <InputGroupButton
              aria-label={title}
              onClick={setIsPasswordVisible.toggle}
              size="icon-xs"
              title={title}
              variant="ghost"
            >
              {isPasswordVisible ? <Eye /> : <EyeOff />}
            </InputGroupButton>
          ),
        },
      ]}
      type={isPasswordVisible ? "text" : "password"}
    />
  )
}

function FormInputPassword<
  TFieldValues extends FieldValues = FieldValues,
  TTransformedValues extends FieldValues = TFieldValues,
>({
  control,
  name,
  id = name,
  ...props
}: FormInputProps<TFieldValues, TTransformedValues> & InputPasswordProps) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <InputPassword errors={[fieldState.error]} id={id} {...field} {...props} />
      )}
    />
  )
}

export { FormInputPassword, InputPassword }
