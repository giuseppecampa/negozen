import { PrismaPg } from "@prisma/adapter-pg"
import { betterAuth } from "better-auth"
import { prismaAdapter } from "better-auth/adapters/prisma"
import { phoneNumber } from "better-auth/plugins"

import { PrismaClient, UserRole } from "@/generated/prisma/client"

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
  databaseHooks: {
    user: {
      create: {
        before: async (user) => ({
          data: { ...user, role: UserRole.TENANT_MEMBER },
        }),
      },
    },
  },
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
  trustedOrigins: [
    ...(process.env.NODE_ENV === "development" ? ["http://localhost:3000"] : []),
    "https://www.negozen.it",
    "https://negozen.it",
    "https://negozen.vercel.app",
  ],
  user: {
    additionalFields: {
      businessName: { input: true, required: false, type: "string" },
      role: { input: false, required: false, type: "string" },
      surname: { input: true, required: false, type: "string" },
    },
  },
})
