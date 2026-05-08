import "server-only"
import { jsPDF } from "jspdf"
import autoTable from "jspdf-autotable"
import { getTranslations } from "next-intl/server"
import fs from "node:fs/promises"
import path from "node:path"

import { LineBreakdown } from "@/features/items/types"
import { computeLineBreakdown } from "@/features/items/utils"
import { OrderStatus } from "@/generated/prisma/client"
import { formats } from "@/i18n/formats"
import { formatAmount, formatCurrency } from "@/utils/format.utils"

type BreakdownTranslator = (key: string, values?: Record<string, number | string>) => string
type BreakdownRow = { label: string; value: string }

function buildBreakdownRows(b: LineBreakdown, t: BreakdownTranslator): BreakdownRow[] {
  const showPackaging = b.packagingSize > 1
  const showEffective = b.hasDiscount || b.hasExcise || showPackaging
  const make = (label: string, sign: string, value: string): BreakdownRow => ({
    label,
    value: sign ? `${sign} ${value}` : value,
  })

  const rows: BreakdownRow[] = [make(t("price"), "", formatCurrency(b.price))]
  if (showPackaging) {
    rows.push(
      make(t("packaging", { size: b.packagingSize }), "×", formatCurrency(b.packageBasePrice))
    )
  }
  if (b.hasDiscount) {
    rows.push(
      make(
        t("discount", { percent: formatAmount(b.discount ?? 0, 0) }),
        "-",
        formatCurrency(b.packageBasePrice - b.packageEffectivePrice)
      )
    )
  }
  if (b.hasExcise) {
    rows.push(make(t("excise"), "+", formatCurrency(b.packageExciseAmount)))
  }
  if (showEffective) {
    rows.push(make(t("preTaxUnit"), "=", formatCurrency(b.packagePreTaxPrice)))
  }
  rows.push(make(t("quantity", { quantity: b.quantity }), "=", formatCurrency(b.preTaxLine)))
  if (b.hasVat) {
    rows.push(
      make(t("vat", { percent: formatAmount(b.vat ?? 0, 0) }), "+", formatCurrency(b.vatAmount))
    )
  }
  return rows
}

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
    discount: null | number
    excise: null | number
    itemName: string
    packagingSize: number
    price: null | number
    quantity: number
    subtotal: number
    unitPrice: number
    vat: null | number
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

  const tBreakdown = await getTranslations({
    locale: "it",
    namespace: "features.items.ItemPriceBreakdown",
  })

  const head: [string, string][] = [[t("colItem"), t("colSubtotal")]]
  type Cell = string | { colSpan?: number; content: string; styles?: Record<string, unknown> }
  const body: Cell[][] = []
  const breakdownRowIndices: number[] = []

  for (const line of order.items) {
    const breakdown = computeLineBreakdown({
      discount: line.discount,
      excise: line.excise,
      packagingSize: line.packagingSize,
      price: line.price,
      quantity: line.quantity,
      vat: line.vat,
    })
    body.push([`${line.quantity} × ${line.itemName}`, formatCurrency(line.subtotal)])
    const breakdownRows = buildBreakdownRows(breakdown, tBreakdown)
    for (const br of breakdownRows) {
      breakdownRowIndices.push(body.length)
      body.push([br.label, br.value])
    }
  }

  const totalRowIndex = body.length
  body.push([
    {
      colSpan: 2,
      content: `${t("pdfTotalLabel")}: ${formatCurrency(order.total)}`,
    },
  ])

  autoTable(doc, {
    body,
    columnStyles: {
      0: { cellWidth: "auto" },
      1: { cellWidth: 32, halign: "right" },
    },
    didDrawPage: () => {
      doc.setFont("helvetica", "normal")
      doc.setFontSize(8)
      doc.setTextColor(...COLORS.muted)
      doc.text(
        t("generatedOn", { date: dateFormatter.format(new Date()) }),
        margin,
        pageHeight - 12
      )
    },
    didParseCell: (data) => {
      if (data.section === "head" && data.column.index > 0) {
        data.cell.styles.halign = "right"
      }
      if (data.section === "body" && breakdownRowIndices.includes(data.row.index)) {
        data.cell.styles.fontSize = 8
        data.cell.styles.textColor = COLORS.muted
        data.cell.styles.fillColor = [255, 255, 255]
        data.cell.styles.cellPadding = { bottom: 1, left: 3, right: 3, top: 1 }
      }
      if (data.section === "body" && data.row.index === totalRowIndex) {
        data.cell.styles.fontStyle = "bold"
        data.cell.styles.fontSize = 11
        data.cell.styles.halign = "right"
      }
    },
    head,
    headStyles: {
      fillColor: [244, 245, 247],
      fontSize: 9,
      fontStyle: "bold",
      textColor: COLORS.muted,
    },
    margin: { bottom: 22, left: margin, right: margin, top: margin },
    startY: headingY + 4,
    styles: {
      cellPadding: 3,
      fillColor: [244, 245, 247],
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
