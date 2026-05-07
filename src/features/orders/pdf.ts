import "server-only"
import { jsPDF } from "jspdf"
import autoTable from "jspdf-autotable"
import { getTranslations } from "next-intl/server"
import fs from "node:fs/promises"
import path from "node:path"

import { OrderStatus } from "@/generated/prisma/client"
import { formats } from "@/i18n/formats"
import { isValorized } from "@/utils/basic.utils"

const eurFormatter = new Intl.NumberFormat("it-IT", { currency: "EUR", style: "currency" })
const orderCardLongDateFormatter = new Intl.DateTimeFormat("it-IT", formats.dateTime.long)
const dateFormatter = new Intl.DateTimeFormat("it-IT", { dateStyle: "long" })

const COLORS = {
  border: [229, 231, 235] as [number, number, number],
  muted: [100, 116, 139] as [number, number, number],
  text: [11, 11, 11] as [number, number, number],
}

type OrderForPdf = {
  createdAt: Date
  id: string
  items: {
    itemName: string
    quantity: number
    subtotal: number
    unitPrice: number
    vat: number | null
  }[]
  status: OrderStatus
  total: number
}

let cachedLogo: Uint8Array | null = null

async function getLogo(): Promise<Uint8Array> {
  if (!cachedLogo) {
    const buffer = await fs.readFile(path.join(process.cwd(), "public", "negozen.png"))
    cachedLogo = new Uint8Array(buffer)
  }
  return cachedLogo
}

export async function renderOrderPdf({
  customerName,
  order,
}: {
  customerName: string
  order: OrderForPdf
}) {
  const t = await getTranslations({ locale: "it", namespace: "emails.newOrder" })
  const tStatus = await getTranslations({ locale: "it", namespace: "enums.OrderStatus" })

  const doc = new jsPDF({ format: "a4", unit: "mm" })
  const pageWidth = doc.internal.pageSize.getWidth()
  const pageHeight = doc.internal.pageSize.getHeight()
  const margin = 24

  const logo = await getLogo()
  const logoProps = doc.getImageProperties(logo)
  const logoHeight = 12
  const logoWidth = (logoProps.width / logoProps.height) * logoHeight
  doc.addImage(logo, "PNG", (pageWidth - logoWidth) / 2, margin, logoWidth, logoHeight)

  const titleY = margin + logoHeight + 24
  doc.setFont("helvetica", "bold")
  doc.setFontSize(16)
  doc.setTextColor(...COLORS.text)
  const titleLines = doc.splitTextToSize(
    t("pdfTitle", { customerName, orderDate: orderCardLongDateFormatter.format(order.createdAt) }),
    pageWidth - margin * 2
  )
  doc.text(titleLines, margin, titleY)
  const titleHeight = titleLines.length * 7

  const metaY = titleY + titleHeight + 1
  doc.setFont("helvetica", "normal")
  doc.setFontSize(10)
  doc.setTextColor(...COLORS.muted)
  const metaLine = `${t("statusLabel")}: ${tStatus(order.status)}`
  doc.text(metaLine, margin, metaY)

  const headingY = metaY + 14
  doc.setFontSize(9)
  doc.setTextColor(...COLORS.muted)
  doc.text(t("linesHeading").toUpperCase(), margin, headingY)

  const head: [string, string, string, string][] = [
    [t("colItem"), t("colQuantity"), t("colUnitPrice"), t("colSubtotal")],
  ]
  type Cell = string | { colSpan?: number; content: string }
  const body: Cell[][] = order.items.map((line) => {
    const unitPriceFormatted = eurFormatter.format(line.unitPrice)
    const priceCell =
      isValorized(line.vat) && line.vat > 0
        ? `${unitPriceFormatted} + ${line.vat}% iva`
        : unitPriceFormatted
    return [line.itemName, String(line.quantity), priceCell, eurFormatter.format(line.subtotal)]
  })
  const totalRowIndex = body.length
  body.push([
    {
      colSpan: 4,
      content: `${t("pdfTotalLabel")}: ${eurFormatter.format(order.total)}`,
    },
  ])

  autoTable(doc, {
    body,
    columnStyles: {
      0: { cellWidth: "auto" },
      1: { cellWidth: 18, halign: "right" },
      2: { cellWidth: 40, halign: "right" },
      3: { cellWidth: 32, halign: "right" },
    },
    didDrawPage: () => {
      doc.setFont("helvetica", "normal")
      doc.setFontSize(8)
      doc.setTextColor(...COLORS.muted)
      doc.text(
        `negozen.it  ·  ${t("generatedOn", { date: dateFormatter.format(new Date()) })}`,
        margin,
        pageHeight - 12
      )
    },
    didParseCell: (data) => {
      if (data.section === "head" && data.column.index > 0) {
        data.cell.styles.halign = "right"
      }
      if (data.section === "body" && data.row.index === totalRowIndex) {
        data.cell.styles.fontStyle = "bold"
        data.cell.styles.fontSize = 11
        data.cell.styles.halign = "right"
      }
    },
    head,
    headStyles: {
      fillColor: [249, 250, 251],
      fontSize: 9,
      fontStyle: "bold",
      textColor: COLORS.muted,
    },
    margin: { bottom: 22, left: margin, right: margin, top: margin },
    startY: headingY + 4,
    styles: {
      cellPadding: 3,
      fillColor: [249, 250, 251],
      fontSize: 10,
      lineColor: COLORS.border,
      lineWidth: 0.3,
      textColor: COLORS.text,
    },
    theme: "grid",
  })

  const totalPages = doc.getNumberOfPages()
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i)
    doc.setFont("helvetica", "normal")
    doc.setFontSize(8)
    doc.setTextColor(...COLORS.muted)
    doc.text(
      t("pageLabel", { current: i, total: totalPages }),
      pageWidth - margin,
      pageHeight - 12,
      { align: "right" }
    )
  }

  return Buffer.from(doc.output("arraybuffer"))
}
