import "server-only"
import { render } from "@react-email/render"
import { ReactElement } from "react"
import { Resend } from "resend"

const resend = new Resend(process.env.RESEND_API_KEY)

type EmailAttachment = {
  content: Buffer
  filename: string
}

type SendEmailParams = {
  attachments?: EmailAttachment[]
  subject: string
  template: ReactElement
  to: string | string[]
}

export async function sendEmail({ attachments, subject, template, to }: SendEmailParams) {
  const recipients = Array.isArray(to) ? to : [to]
  if (recipients.length === 0) return

  const [html, text] = await Promise.all([render(template), render(template, { plainText: true })])

  try {
    await resend.emails.send({
      attachments: attachments?.map((a) => ({ content: a.content, filename: a.filename })),
      from: `Negozen <info@negozen.it>`,
      html,
      subject,
      text,
      to: recipients,
    })
  } catch (error) {
    console.error("[email] send failed", error)
  }
}
