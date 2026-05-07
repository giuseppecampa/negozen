const LOGO_URL = "https://res.cloudinary.com/djkutwzd8/image/upload/v1777885501/logo_yddpwh.png"

const COLORS = {
  bg: "#f4f5f7",
  border: "#e5e7eb",
  card: "#ffffff",
  muted: "#64748b",
  primary: "#0f172a",
  primaryText: "#ffffff",
  text: "#0f172a",
}

type NewOrderEmailLine = {
  breakdownRows: string[]
  label: string
  subtotalFormatted: string
}

type NewOrderEmailProps = {
  ctaUrl: string
  customerName: string
  lines: NewOrderEmailLine[]
  locale: string
  t: (key: string, values?: Record<string, number | string>) => string
  tenantName: string
  totalFormatted: string
}

export function NewOrderEmail({
  ctaUrl,
  customerName,
  lines,
  locale,
  t,
  tenantName,
  totalFormatted,
}: NewOrderEmailProps) {
  return (
    <html lang={locale}>
      <head>
        <meta charSet="utf-8" />
        <meta content="width=device-width,initial-scale=1" name="viewport" />
        <title>{t("title")}</title>
      </head>
      <body
        style={{
          backgroundColor: COLORS.bg,
          color: COLORS.text,
          fontFamily:
            "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
          margin: 0,
          padding: "32px 16px",
        }}
      >
        <table
          align="center"
          cellPadding={0}
          cellSpacing={0}
          role="presentation"
          style={{ margin: "0 auto", maxWidth: 560 }}
          width="100%"
        >
          <tr>
            <td
              style={{
                backgroundColor: COLORS.card,
                border: `1px solid ${COLORS.border}`,
                borderRadius: 12,
                padding: "32px 32px 28px",
              }}
            >
              <div style={{ marginBottom: 42, marginTop: 24, textAlign: "center" }}>
                <img
                  alt="Negozen"
                  height={32}
                  src={LOGO_URL}
                  style={{ display: "inline-block", height: 32 }}
                />
              </div>
              <h1
                style={{
                  fontSize: 20,
                  fontWeight: 600,
                  lineHeight: 1.35,
                  margin: "0 0 12px",
                }}
              >
                {t("title")}
              </h1>
              <p
                style={{
                  color: COLORS.muted,
                  fontSize: 15,
                  lineHeight: 1.6,
                  margin: "0 0 24px",
                }}
              >
                {t("intro", { customerName, tenantName })}
              </p>
              <div
                style={{
                  color: COLORS.muted,
                  fontSize: 12,
                  letterSpacing: 0.4,
                  marginBottom: 8,
                  textTransform: "uppercase",
                }}
              >
                {t("linesHeading")}
              </div>
              <table
                cellPadding={0}
                cellSpacing={0}
                role="presentation"
                style={{
                  backgroundColor: COLORS.bg,
                  border: `1px solid ${COLORS.border}`,
                  borderRadius: 8,
                  marginBottom: 20,
                  width: "100%",
                }}
              >
                <tbody>
                  {lines.map((line, idx) => (
                    <tr key={`${line.label}-${idx}`}>
                      <td
                        colSpan={2}
                        style={{
                          borderTop: idx === 0 ? undefined : `1px solid ${COLORS.border}`,
                          padding: "10px 16px",
                        }}
                      >
                        <div
                          style={{
                            display: "flex",
                            fontSize: 14,
                            justifyContent: "space-between",
                            marginBottom: line.breakdownRows.length > 0 ? 6 : 0,
                          }}
                        >
                          <span>{line.label}</span>
                          <span
                            style={{
                              fontVariantNumeric: "tabular-nums",
                              fontWeight: 500,
                              whiteSpace: "nowrap",
                            }}
                          >
                            {line.subtotalFormatted}
                          </span>
                        </div>
                        {line.breakdownRows.length > 0 && (
                          <div
                            style={{
                              color: COLORS.muted,
                              fontSize: 12,
                              fontVariantNumeric: "tabular-nums",
                              lineHeight: 1.6,
                            }}
                          >
                            {line.breakdownRows.map((row, rowIdx) => (
                              <div key={rowIdx}>{row}</div>
                            ))}
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                  <tr>
                    <td
                      style={{
                        borderTop: `1px solid ${COLORS.border}`,
                        fontSize: 15,
                        fontWeight: 600,
                        padding: "12px 16px",
                      }}
                    >
                      {t("totalLabel")}
                    </td>
                    <td
                      style={{
                        borderTop: `1px solid ${COLORS.border}`,
                        fontSize: 15,
                        fontVariantNumeric: "tabular-nums",
                        fontWeight: 600,
                        padding: "12px 16px",
                        textAlign: "right",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {totalFormatted}
                    </td>
                  </tr>
                </tbody>
              </table>
              <table cellPadding={0} cellSpacing={0} role="presentation" width="100%">
                <tr>
                  <td style={{ textAlign: "center" }}>
                    <a
                      href={ctaUrl}
                      style={{
                        backgroundColor: COLORS.primary,
                        borderRadius: 8,
                        color: COLORS.primaryText,
                        display: "inline-block",
                        fontSize: 14,
                        fontWeight: 500,
                        padding: "12px 22px",
                        textDecoration: "none",
                      }}
                    >
                      {t("ctaLabel")}
                    </a>
                  </td>
                </tr>
              </table>
              <p
                style={{
                  color: COLORS.muted,
                  fontSize: 13,
                  lineHeight: 1.6,
                  margin: "24px 0 0",
                }}
              >
                {t("fallbackLink")}
                <br />
                <a href={ctaUrl} style={{ color: COLORS.muted, wordBreak: "break-all" }}>
                  {ctaUrl}
                </a>
              </p>
            </td>
          </tr>
          <tr>
            <td
              style={{
                color: COLORS.muted,
                fontSize: 12,
                paddingTop: 20,
                textAlign: "center",
              }}
            >
              {t("footerNote", { tenantName })}
              <br />
              <br />
              {t("noReply")}
            </td>
          </tr>
        </table>
      </body>
    </html>
  )
}
