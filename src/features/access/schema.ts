import z from "zod"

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
    .min(1, "Inserisci il numero di telefono")
    .transform((val) => val.replace(/[^\d+]/g, ""))
    .pipe(z.string().regex(/^\+\d{7,15}$/, "Numero di telefono non valido")),
})

export const otpSchema = z.object({
  otp: z.string().length(4, "Il codice deve essere di 4 cifre"),
})

export const customerProfileSchema = z
  .object({
    businessName: z.string().optional(),
    name: z.string().optional(),
    surname: z.string().optional(),
  })
  .refine((data) => [data.businessName, data.name, data.surname].some((v) => v && v.length >= 3), {
    message: "Compila almeno un campo con almeno 3 caratteri",
    path: ["name"],
  })
