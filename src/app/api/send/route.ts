// TODO: remove this file

import { Resend } from "resend"

import { EmailTemplate } from "@/components/app/app-email-template"

const resend = new Resend(process.env.RESEND_API_KEY)

export async function GET() {
  try {
    console.log("Sending email...")
    const { data, error } = await resend.emails.send({
      from: "Negozen <noreply@negozen.it>",
      react: EmailTemplate({ firstName: "Giuseppe" }),
      subject: "Hello world",
      to: ["giu.campagnolo@gmail.com"],
    })
    console.log("Email sent:", data, error)
    if (error) {
      console.error("Error sending email 1:", error)
      return Response.json({ error }, { status: 500 })
    }
    return Response.json(data)
  } catch (error) {
    console.error("Error sending email 2:", error)
    return Response.json({ error }, { status: 500 })
  }
}
