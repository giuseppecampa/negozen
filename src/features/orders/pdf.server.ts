import "server-only"
import { getTranslations } from "next-intl/server"
import fs from "node:fs/promises"
import path from "node:path"

import { OrderForPdf, renderOrderPdf } from "@/features/orders/pdf"

const logoPromise: Promise<Uint8Array> = fs
  .readFile(path.join(process.cwd(), "public", "negozen.png"))
  .then((buffer) => new Uint8Array(buffer))

export async function renderOrderPdfServer({
  customerName,
  order,
}: {
  customerName: string
  order: OrderForPdf
}): Promise<Buffer> {
  const [t, tStatus, tBreakdown, logo] = await Promise.all([
    getTranslations({ locale: "it", namespace: "emails.newOrder" }),
    getTranslations({ locale: "it", namespace: "enums.OrderStatus" }),
    getTranslations({ locale: "it", namespace: "features.items.ItemPriceBreakdown" }),
    logoPromise,
  ])
  const bytes = renderOrderPdf({ customerName, logo, order, t, tBreakdown, tStatus })
  return Buffer.from(bytes)
}
