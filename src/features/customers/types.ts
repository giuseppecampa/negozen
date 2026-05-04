import { TenantMemberStatus } from "@/generated/prisma/enums"

export type Customer = {
  businessName: null | string
  createdAt: Date
  id: string
  name: null | string
  phoneNumber: string
  status: TenantMemberStatus
  surname: null | string
  updatedAt: Date
  userId: string
}
