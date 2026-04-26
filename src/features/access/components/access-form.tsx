"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { motion, type Transition } from "framer-motion"
import { REGEXP_ONLY_DIGITS } from "input-otp"
import { ArrowLeft, ArrowRight, RefreshCcw } from "lucide-react"
import { useEffect, useState } from "react"
import { Controller, useForm } from "react-hook-form"
import { toast } from "sonner"
import { useLocalStorage } from "usehooks-ts"

import { authClient } from "@/clients/auth.client"
import { FormInputText } from "@/components/input/input-text"
import { Button } from "@/components/ui/button"
import { Field, FieldSet } from "@/components/ui/field"
import { Heading } from "@/components/ui/heading"
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp"
import { PageShell } from "@/components/ui/page-shell"
import { Text } from "@/components/ui/text"
import { redirectAfterAccess } from "@/features/access/actions"
import { acceptTenantInvite } from "@/features/tenants/actions"
import { UserRole } from "@/generated/prisma/enums"
import { focusInput, selectInput } from "@/utils/input.utils"
import { cn } from "@/utils/tailwind.utils"

import { OtpOutput, otpSchema, PhoneOutput, phoneSchema } from "../schema"

const SLIDE_X = 28
const TRANSITION: Transition = { duration: 0.38, ease: [0.4, 0, 0.2, 1] }

type AccessFormStep = "phone" | "otp"

type AccessFormPhoneProps = {
  defaultPhone: string
  onSuccess: (phone: string) => void
}

function AccessFormPhone({ defaultPhone, onSuccess }: AccessFormPhoneProps) {
  const form = useForm({
    defaultValues: { phone: defaultPhone },
    resolver: zodResolver(phoneSchema),
  })

  async function handleSubmit({ phone }: PhoneOutput) {
    toast.promise(() => authClient.phoneNumber.sendOtp({ phoneNumber: phone }), {
      error: "Si è verificato un errore nell'invio del codice di verifica",
      loading: "Invio del codice di verifica in corso...",
      success: () => {
        onSuccess(phone)
        return "Codice di verifica inviato"
      },
    })
  }

  return (
    <FieldSet className="contents">
      <form className="flex w-full flex-col gap-6" onSubmit={form.handleSubmit(handleSubmit)}>
        <div className="flex flex-col gap-2">
          <Heading as="h1">{"Accedi al tuo account"}</Heading>
          <Text tone="muted" variant="helper">
            {"Ti invieremo un codice di verifica via SMS"}
          </Text>
        </div>
        <FormInputText
          autoFocus
          className="w-full"
          control={form.control}
          inputMode="tel"
          name="phone"
          placeholder="+39 000 000 0000"
          type="tel"
        />
        <Button
          className="min-w-0 shrink justify-between text-pretty whitespace-normal"
          type="submit"
        >
          {"Invia codice di verifica"}
          <ArrowRight />
        </Button>
      </form>
    </FieldSet>
  )
}

type AccessFormOtpProps = {
  invitationToken?: string
  onBack: () => void
  phone: string
}

function AccessFormOtp({ invitationToken, onBack, phone }: AccessFormOtpProps) {
  const form = useForm({
    defaultValues: { otp: "" },
    resolver: zodResolver(otpSchema),
  })

  function handleBack() {
    form.reset()
    onBack()
  }

  function handleResendOtp() {
    form.reset()
    focusInput("otp")
    toast.promise(() => authClient.phoneNumber.sendOtp({ phoneNumber: phone }), {
      error: "Si è verificato un errore nell'invio del codice di verifica",
      loading: "Invio del codice di verifica in corso...",
      success: "Codice di verifica reinviato",
    })
  }

  async function verifyOtp({ otp }: OtpOutput) {
    const result = await authClient.phoneNumber.verify({
      code: otp,
      disableSession: false,
      phoneNumber: phone,
      role: UserRole.TENANT_MEMBER,
      updatePhoneNumber: false,
    })
    if (result.error) {
      throw new Error("invalid_code")
    }
    if (invitationToken) {
      await acceptTenantInvite(invitationToken)
    }
    await redirectAfterAccess(true)
  }

  async function handleSubmit({ otp }: OtpOutput) {
    toast.promise(
      verifyOtp({ otp }).catch(() => {}),
      {
        error: ({ message }) => {
          form.reset()
          focusInput("otp")
          return message === "invalid_code"
            ? "Codice di verifica non valido"
            : "Si è verificato un errore nella verifica del codice"
        },
        loading: "Verifica del codice in corso...",
        success: "Accesso effettuato",
      }
    )
  }

  return (
    <FieldSet className="contents">
      <form className="flex w-full flex-col gap-12" onSubmit={form.handleSubmit(handleSubmit)}>
        <div className="flex w-full max-w-full min-w-0 flex-col gap-2">
          <Heading as="h1">{"Verifica il tuo numero"}</Heading>
          <Text tone="muted" variant="helper">
            {"Inserisci il codice di verifica che ti è stato inviato"}
          </Text>
        </div>
        <Field className="w-full min-w-0">
          <Controller
            control={form.control}
            name="otp"
            render={({ field }) => (
              <InputOTP
                autoFocus
                containerClassName="max-w-full flex-wrap justify-center gap-2"
                id="otp"
                maxLength={4}
                onComplete={() => form.handleSubmit(handleSubmit)()}
                pattern={REGEXP_ONLY_DIGITS}
                {...field}
              >
                <InputOTPGroup>
                  <InputOTPSlot index={0} />
                </InputOTPGroup>
                <InputOTPGroup>
                  <InputOTPSlot index={1} />
                </InputOTPGroup>
                <InputOTPGroup>
                  <InputOTPSlot index={2} />
                </InputOTPGroup>
                <InputOTPGroup>
                  <InputOTPSlot index={3} />
                </InputOTPGroup>
              </InputOTP>
            )}
          />
        </Field>
        <Button
          className="min-w-0 shrink justify-between text-pretty whitespace-normal"
          onClick={handleResendOtp}
          type="button"
          variant="outline"
        >
          {"Rinvia codice di verifica"}
          <RefreshCcw />
        </Button>
        <Button
          className="min-w-0 shrink text-pretty whitespace-normal"
          onClick={handleBack}
          type="button"
          variant="ghostHighlighted"
        >
          <ArrowLeft />
          {"Cambia numero di telefono"}
        </Button>
      </form>
    </FieldSet>
  )
}

type AccessFormProps = {
  className?: string
  invitationToken?: string
}

function AccessForm({ className, invitationToken }: AccessFormProps) {
  const [step, setStep] = useState<AccessFormStep>("phone")
  const [phone, setPhone] = useState("")
  const [defaultPhone, setDefaultPhone] = useLocalStorage("access-phone", "+39 ")

  const styles =
    step === "phone"
      ? {
          otp: { animate: { opacity: 0, x: SLIDE_X }, className: "pointer-events-none z-0" },
          phone: { animate: { opacity: 1, x: 0 }, className: "pointer-events-auto z-1" },
        }
      : {
          otp: { animate: { opacity: 1, x: 0 }, className: "pointer-events-auto z-1" },
          phone: { animate: { opacity: 0, x: -SLIDE_X }, className: "pointer-events-none z-0" },
        }

  function handleSuccessPhone(submittedPhone: string) {
    setPhone(submittedPhone)
    setDefaultPhone(submittedPhone.split("+39").join("+39 "))
    setStep("otp")
  }

  useEffect(() => {
    focusInput(step)
    selectInput(step)
  }, [step])

  return (
    <PageShell
      centered
      className={cn("w-full max-w-full min-w-0 px-4", className)}
      offset="header-footer"
    >
      <div className="mx-auto grid w-full max-w-xs min-w-0 overflow-x-clip">
        <motion.div
          animate={styles.phone.animate}
          className={cn(
            "col-start-1 row-start-1 flex w-full min-w-0 flex-col gap-4",
            styles.phone.className
          )}
          initial={false}
          transition={TRANSITION}
        >
          <AccessFormPhone defaultPhone={defaultPhone} onSuccess={handleSuccessPhone} />
        </motion.div>
        <motion.div
          animate={styles.otp.animate}
          className={cn(
            "col-start-1 row-start-1 flex w-full min-w-0 flex-col gap-12",
            styles.otp.className
          )}
          initial={false}
          transition={TRANSITION}
        >
          <AccessFormOtp
            invitationToken={invitationToken}
            onBack={() => setStep("phone")}
            phone={phone}
          />
        </motion.div>
      </div>
    </PageShell>
  )
}

export { AccessForm, AccessFormOtp, AccessFormPhone }
