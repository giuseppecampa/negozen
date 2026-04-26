import { inferAdditionalFields, phoneNumberClient } from "better-auth/client/plugins"
import { createAuthClient } from "better-auth/react"

import { auth } from "@/features/access/auth"

export const authClient = createAuthClient({
  plugins: [phoneNumberClient(), inferAdditionalFields<typeof auth>()],
})
