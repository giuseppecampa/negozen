import { jsPDF } from "jspdf"
import autoTable from "jspdf-autotable"

import { LineBreakdown } from "@/features/items/types"
import { computeLineBreakdown, formatItemQuantity } from "@/features/items/utils"
import { ItemQuantityUnit, OrderStatus } from "@/generated/prisma/browser"
import { formats } from "@/i18n/formats"
import { formatAmount, formatCurrency } from "@/utils/format.utils"

const orderCardLongDateFormatter = new Intl.DateTimeFormat("it-IT", formats.dateTime.long)
const dateFormatter = new Intl.DateTimeFormat("it-IT", { dateStyle: "long" })

const COLORS = {
  border: [229, 231, 235] as [number, number, number],
  muted: [100, 116, 139] as [number, number, number],
  text: [11, 11, 11] as [number, number, number],
}

export type Translator = (key: string, values?: Record<string, number | string>) => string

export type OrderForPdf = {
  createdAt: Date
  id: string
  items: {
    discount: null | number
    excise: null | number
    itemName: string
    packagingSize: number
    price: null | number
    quantity: number
    quantityUnit: ItemQuantityUnit
    subtotal: number
    unitPrice: number
    vat: null | number
    weightPerPiece: null | number
  }[]
  status: OrderStatus
  total: number
}

export type RenderOrderPdfParams = {
  customerName: string
  logo: Uint8Array
  order: OrderForPdf
  t: Translator
  tBreakdown: Translator
  tStatus: Translator
}

function buildBreakdownChain(b: LineBreakdown, t: Translator): string {
  const showPackaging = b.packagingSize > 1
  const showEffective = b.hasDiscount || b.hasExcise || showPackaging
  const segments = b.hasPieceWeight
    ? [
        `${formatCurrency(b.unitPrice)} (${t("pricePerKG")})`,
        `× ${t("weightPerPiece", { weight: formatAmount(b.weightPerPiece, 2) })} = ${formatCurrency(b.price)}`,
      ]
    : [formatCurrency(b.price)]

  if (showPackaging) {
    segments.push(
      `× ${b.packagingSize} (${t("chainPack", { quantityUnit: b.quantityUnit })}) = ${formatCurrency(b.packageBasePrice)}`
    )
  }
  if (b.hasDiscount) {
    segments.push(
      `– ${formatCurrency(b.packageBasePrice - b.packageEffectivePrice)} (${t("discount", { percent: formatAmount(b.discount ?? 0, 0) })})`
    )
  }
  if (b.hasExcise) {
    segments.push(`+ ${formatCurrency(b.packageExciseAmount)} (${t("excise")})`)
  }
  if (showEffective) {
    segments.push(`= ${formatCurrency(b.packagePreTaxPrice)} (${t("preTaxUnit")})`)
  }
  segments.push(
    `× ${formatItemQuantity(b.quantity, b.quantityUnit)} (${t("chainQty")}) = ${formatCurrency(b.preTaxLine)}`
  )
  if (b.hasVat) {
    segments.push(
      `+ ${formatCurrency(b.vatAmount)} (${t("vat", { percent: formatAmount(b.vat ?? 0, 0) })})`
    )
  }
  return segments.join(" ")
}

export function renderOrderPdf({
  customerName,
  logo,
  order,
  t,
  tBreakdown,
  tStatus,
}: RenderOrderPdfParams): Uint8Array {
  const doc = new jsPDF({ format: "a4", unit: "mm" })
  const pageWidth = doc.internal.pageSize.getWidth()
  const pageHeight = doc.internal.pageSize.getHeight()
  const margin = 24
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

  const head: [string, string][] = [[t("colItem"), t("colSubtotal")]]
  type Cell = string | { colSpan?: number; content: string; styles?: Record<string, unknown> }
  const body: Cell[][] = []
  const breakdownRowIndices = new Set<number>()

  const breakdownPad = { bottom: 2, left: 7, right: 3, top: 2 }
  const breakdownWidth = pageWidth - margin * 2 - breakdownPad.left - breakdownPad.right
  const breakdownFontSize = 9
  doc.setFont("helvetica", "normal")
  doc.setFontSize(breakdownFontSize)

  for (const line of order.items) {
    const breakdown = computeLineBreakdown({
      discount: line.discount,
      excise: line.excise,
      packagingSize: line.packagingSize,
      price: line.price,
      quantity: line.quantity,
      quantityUnit: line.quantityUnit,
      vat: line.vat,
      weightPerPiece: line.weightPerPiece,
    })
    const qtyLabel = formatItemQuantity(line.quantity, line.quantityUnit)
    body.push([`${qtyLabel} × ${line.itemName}`, formatCurrency(line.subtotal)])
    const breakdownLine = doc
      .splitTextToSize(buildBreakdownChain(breakdown, tBreakdown), breakdownWidth)
      .join("\n")
    breakdownRowIndices.add(body.length)
    body.push([{ colSpan: 2, content: breakdownLine }])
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
    didDrawCell: (data) => {
      if (
        data.section !== "body" ||
        data.column.index !== 0 ||
        !breakdownRowIndices.has(data.row.index)
      ) {
        return
      }
      const cx = data.cell.x + 3.3
      const cy = data.cell.y + 3.7
      doc.setDrawColor(...COLORS.muted)
      doc.setLineWidth(0.25)
      doc.circle(cx, cy, 1.4, "S")
      doc.setFont("helvetica", "bold")
      doc.setFontSize(6)
      doc.setTextColor(...COLORS.muted)
      doc.text("i", cx, cy + 0.1, { align: "center", baseline: "middle" })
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
      if (data.section === "body" && breakdownRowIndices.has(data.row.index)) {
        data.cell.styles.fontSize = breakdownFontSize
        data.cell.styles.textColor = COLORS.muted
        data.cell.styles.fillColor = [255, 255, 255]
        data.cell.styles.cellPadding = breakdownPad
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

  return new Uint8Array(doc.output("arraybuffer"))
}
