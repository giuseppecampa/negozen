import z from "zod"

import { REGEX_PERSON_NAME } from "@/regex"

export type PhoneInput = z.input<typeof phoneSchema>
export type PhoneOutput = z.output<typeof phoneSchema>
export type OtpInput = z.input<typeof otpSchema>
export type OtpOutput = z.output<typeof otpSchema>
export type CustomerProfileInput = z.input<typeof customerProfileSchema>
export type CustomerProfileOutput = z.output<typeof customerProfileSchema>

export const phoneSchema = z.object({
  phone: z
    .string()
    .trim()
    .min(1, "features.access.schema.phone.required")
    .regex(/^[\d+\s\-().]+$/, "features.access.schema.phone.invalid")
    .transform((val) => val.replace(/[\s\-().]/g, ""))
    .pipe(z.string().regex(/^\+\d{7,15}$/, "features.access.schema.phone.invalid")),
})

export const otpSchema = z.object({
  otp: z.string().length(4, "features.access.schema.otp.length"),
})

export const customerProfileSchema = z
  .object({
    businessName: z
      .string()
      .trim()
      .max(30, "features.access.schema.customerProfile.businessName.maxLength")
      .optional(),
    name: z
      .string()
      .trim()
      .max(20, "features.access.schema.customerProfile.name.maxLength")
      .regex(REGEX_PERSON_NAME, "features.access.schema.customerProfile.name.invalid")
      .optional(),
    surname: z
      .string()
      .trim()
      .max(20, "features.access.schema.customerProfile.surname.maxLength")
      .regex(REGEX_PERSON_NAME, "features.access.schema.customerProfile.surname.invalid")
      .optional(),
  })
  .refine((data) => [data.businessName, data.name, data.surname].some((v) => v && v.length >= 3), {
    message: "features.access.schema.customerProfile.atLeastOneField",
    path: ["name"],
  })
