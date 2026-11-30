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
      sendOTP: async ({ code, phoneNumber }) => {
        const isTestPhoneNumber = /^\+39\d{6}$/.test(phoneNumber)
        if (process.env.NODE_ENV !== "production" || isTestPhoneNumber) {
          console.log(`OTP for ${phoneNumber}: ${code}`)
          return
        }
        const response = await fetch("https://api.telnyx.com/v2/messages", {
          body: JSON.stringify({
            from: process.env.TELNYX_SENDER_ID,
            messaging_profile_id: process.env.TELNYX_MESSAGING_PROFILE_ID,
            text: `Il tuo codice di verifica è ${code}. Non condividerlo con nessuno.`,
            to: phoneNumber,
          }),
          headers: {
            Authorization: `Bearer ${process.env.TELNYX_API_KEY}`,
            "Content-Type": "application/json",
          },
          method: "POST",
        })
        if (!response.ok) {
          const body = await response.text()
          console.error("Telnyx sendOTP failed", response.status, body)
          throw new Error("Failed to send OTP via Telnyx")
        }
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
  session: {
    cookieCache: { enabled: true, maxAge: 60 * 5 },
    expiresIn: 60 * 60 * 24 * 60,
  },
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
