"use server"

import "server-only"
import { getLocale, getTranslations } from "next-intl/server"
import { updateTag } from "next/cache"

import prisma from "@/clients/prisma.client"
import { TENANT_ROUTES } from "@/constants/routes.constants"
import { TAGS } from "@/constants/tag.constants"
import { NewOrderEmail } from "@/emails/new-order.email"
import { requireTenantAdmin, requireTenantCustomer } from "@/features/access/dal"
import { renderOrderPdf } from "@/features/orders/pdf"
import { tenantRedirect } from "@/features/tenants/utils"
import { OrderStatus, TenantMemberStatus } from "@/generated/prisma/client"
import { sendEmail } from "@/services/email.service"
import { createActionError } from "@/utils/action.utils"
import { isValorized } from "@/utils/basic.utils"
import { safeArray, safeNumber } from "@/utils/safety.utils"
import { getUserDisplayName } from "@/utils/user.utils"

const eurFormatter = new Intl.NumberFormat("it-IT", { currency: "EUR", style: "currency" })

export async function createOrderFromCart() {
  const { tenant, tenantMember, user } = await requireTenantCustomer()
  const t = await getTranslations("actions.orders")

  if (tenantMember?.status !== TenantMemberStatus.APPROVED) {
    return createActionError(t("notApproved"))
  }

  const cart = await prisma.cart.findUnique({
    include: { items: { include: { item: true } } },
    where: { tenantId_userId: { tenantId: tenant.id, userId: user.id } },
  })

  const orderableItems = safeArray(
    cart?.items.filter(
      (i) => isValorized(i.item.effectivePrice) && i.item.available && i.quantity > 0
    )
  )

  if (orderableItems.length === 0) {
    return createActionError(t("noOrderableItems"))
  }

  const lineGross = (unitPrice: number, quantity: number, vat: number | null) =>
    safeNumber(unitPrice) * quantity * (1 + safeNumber(vat) / 100)

  const total = orderableItems.reduce(
    (acc, i) =>
      acc +
      lineGross(
        safeNumber(i.item.effectivePrice) * i.item.packagingSize,
        i.quantity,
        i.item.vat ?? null
      ),
    0
  )

  try {
    const createdOrder = await prisma.$transaction(async (tx) => {
      const order = await tx.order.create({
        data: {
          items: {
            create: orderableItems.map((cartItem) => {
              const unitPrice =
                safeNumber(cartItem.item.effectivePrice) * cartItem.item.packagingSize
              const vat = cartItem.item.vat
              return {
                imageUrl: cartItem.item.imageUrl,
                itemId: cartItem.item.id,
                itemName: cartItem.item.name,
                quantity: cartItem.quantity,
                subtotal: lineGross(unitPrice, cartItem.quantity, vat),
                unitPrice,
                vat,
              }
            }),
          },
          tenantId: tenant.id,
          total,
          userId: user.id,
        },
        include: {
          items: {
            select: { itemName: true, quantity: true, subtotal: true, unitPrice: true, vat: true },
          },
        },
      })

      if (cart) {
        await tx.cartItem.deleteMany({ where: { cartId: cart.id } })
        await tx.cart.delete({ where: { id: cart.id } })
      }

      return order
    })

    try {
      if (tenant.email && process.env.NEXT_PUBLIC_APP_URL) {
        const emailLocale = "it"
        const tEmails = await getTranslations({
          locale: emailLocale,
          namespace: "emails.newOrder",
        })
        const customerName = getUserDisplayName(user)
        let pdfAttachment: { content: Buffer; filename: string } | undefined
        try {
          const pdf = await renderOrderPdf({
            customerName,
            order: createdOrder,
          })
          pdfAttachment = { content: pdf, filename: `order-${createdOrder.id}.pdf` }
        } catch (error) {
          console.error("[pdf] new order render failed", error)
        }
        await sendEmail({
          attachments: pdfAttachment ? [pdfAttachment] : undefined,
          subject: tEmails("subject", {
            customerName,
            tenantName: tenant.name,
          }),
          template: NewOrderEmail({
            ctaUrl: `${process.env.NEXT_PUBLIC_APP_URL}/${tenant.slug}${TENANT_ROUTES.ADMIN_ORDERS}`,
            customerName,
            lines: createdOrder.items.map((line) => ({
              label: `${line.quantity} × ${line.itemName}`,
              subtotalFormatted: eurFormatter.format(line.subtotal),
            })),
            locale: emailLocale,
            t: tEmails,
            tenantName: tenant.name,
            totalFormatted: eurFormatter.format(createdOrder.total),
          }),
          to: tenant.email,
        })
      }
    } catch (error) {
      console.error("[email] new order failed", error)
    }
  } catch (error) {
    return createActionError(error)
  }

  updateTag(TAGS.TENANT_ORDERS(tenant.id))
  updateTag(TAGS.TENANT_ORDER_SUGGESTIONS(tenant.id))
  updateTag(TAGS.TENANT_CUSTOMER_ORDERS(tenant.id, user.id))
  tenantRedirect({
    locale: await getLocale(),
    path: TENANT_ROUTES.CUSTOMER_ORDERS,
    slug: tenant.slug,
  })
}

const ALLOWED_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  ACCEPTED: [OrderStatus.CLOSED, OrderStatus.REJECTED],
  CLOSED: [],
  OPEN: [OrderStatus.ACCEPTED, OrderStatus.REJECTED],
  REJECTED: [],
}

export async function updateOrderStatus(orderId: string, nextStatus: OrderStatus) {
  const { tenant } = await requireTenantAdmin()
  const t = await getTranslations("actions.orders")
  try {
    const order = await prisma.order.findUnique({
      select: { status: true, userId: true },
      where: { id: orderId, tenantId: tenant.id },
    })
    if (!order) {
      return createActionError(t("notFound"))
    }
    if (!ALLOWED_TRANSITIONS[order.status].includes(nextStatus)) {
      return createActionError(t("invalidStatusTransition"))
    }
    await prisma.order.update({
      data: { status: nextStatus },
      where: { id: orderId, tenantId: tenant.id },
    })
    updateTag(TAGS.TENANT_ORDERS(tenant.id))
    updateTag(TAGS.TENANT_ORDER_SUGGESTIONS(tenant.id))
    updateTag(TAGS.TENANT_CUSTOMER_ORDERS(tenant.id, order.userId))
    return { success: t("statusUpdated") }
  } catch (error) {
    return createActionError(error)
  }
}
