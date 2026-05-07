import { NextResponse } from "next/server"

import prisma from "@/clients/prisma.client"
import { getUser } from "@/features/access/queries"
import { renderOrderPdf } from "@/features/orders/pdf"
import { TenantMemberRole, UserRole } from "@/generated/prisma/client"
import { getUserDisplayName } from "@/utils/user.utils"

export async function GET(_request: Request, { params }: { params: Promise<{ orderId: string }> }) {
  const { orderId } = await params

  const user = await getUser()
  if (!user) {
    return new NextResponse("Unauthorized", { status: 401 })
  }

  const order = await prisma.order.findUnique({
    include: {
      items: {
        select: {
          discount: true,
          excise: true,
          itemName: true,
          packagingSize: true,
          price: true,
          quantity: true,
          subtotal: true,
          unitPrice: true,
          vat: true,
        },
      },
      user: { select: { businessName: true, name: true, surname: true } },
    },
    where: { id: orderId },
  })

  if (!order) {
    return new NextResponse("Not found", { status: 404 })
  }

  const isPlatformOwner = user.role === UserRole.PLATFORM_OWNER
  const isOrderOwner = order.userId === user.id

  let isTenantAdmin = false
  if (!isPlatformOwner && !isOrderOwner) {
    const membership = await prisma.tenantMember.findUnique({
      where: { userId_tenantId: { tenantId: order.tenantId, userId: user.id } },
    })
    isTenantAdmin = membership?.role === TenantMemberRole.ADMIN
  }

  if (!isPlatformOwner && !isOrderOwner && !isTenantAdmin) {
    return new NextResponse("Forbidden", { status: 403 })
  }

  const pdf = await renderOrderPdf({
    customerName: getUserDisplayName(order.user),
    order,
  })

  return new NextResponse(new Uint8Array(pdf), {
    headers: {
      "Cache-Control": "private, no-store",
      "Content-Disposition": `inline; filename="order-${order.id}.pdf"`,
      "Content-Type": "application/pdf",
    },
  })
}
