import z from "zod"

import { AccessForm } from "@/features/access/components/access-form"
import { PageProps } from "@/lib/types"

const ParamsSchema = z.object({ token: z.string().default("") })

export default async function ({ params }: PageProps) {
  const { token } = ParamsSchema.parse(await params)
  return <AccessForm invitationToken={token} />
}
