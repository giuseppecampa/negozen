import { Prisma } from "@/generated/prisma/client"

type TenantMemberWithUser = Prisma.TenantMemberGetPayload<{
  include: {
    user: {
      select: {
        businessName: true
        name: true
        phoneNumber: true
        surname: true
      }
    }
  }
}>

export function mapCustomer(member: TenantMemberWithUser) {
  return {
    businessName: member.user.businessName,
    createdAt: member.createdAt,
    id: member.id,
    name: member.user.name,
    phoneNumber: member.user.phoneNumber,
    status: member.status,
    surname: member.user.surname,
    updatedAt: member.updatedAt,
    userId: member.userId,
  }
}
