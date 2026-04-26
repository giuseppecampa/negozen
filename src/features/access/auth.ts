import { PrismaPg } from "@prisma/adapter-pg"
import { betterAuth } from "better-auth"
import { prismaAdapter } from "better-auth/adapters/prisma"
import { phoneNumber } from "better-auth/plugins"

import { PrismaClient } from "@/generated/prisma/client"

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL,
})

const prisma = new PrismaClient({
  adapter,
})

export const auth = betterAuth({
  baseURL: process.env.BETTER_AUTH_URL,
  database: prismaAdapter(prisma, {
    provider: "postgresql",
  }),
  plugins: [
    phoneNumber({
      otpLength: 4,
      sendOTP: ({ code, phoneNumber }) => {
        console.log(code, phoneNumber)
        // Implement sending OTP code via SMS
      },
      signUpOnVerification: {
        getTempEmail: (phoneNumber) => {
          return `${phoneNumber}@negozen.it`
        },
        getTempName: () => {
          return ""
        },
      },
    }),
  ],
  user: {
    additionalFields: {
      businessName: { required: false, type: "string" },
      role: { required: true, type: "string" },
      surname: { required: false, type: "string" },
    },
  },
})
