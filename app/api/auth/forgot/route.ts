"use server"

import nodemailer from "nodemailer"

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as { email?: string }
    const email = (body.email || "").trim()
    if (!email) {
      return Response.json({ ok: false, message: "Email is required" }, { status: 400 })
    }

    // SMTP env vars (set these in your hosting/provider)
    const host = process.env.SMTP_HOST
    const port = process.env.SMTP_PORT ? Number(process.env.SMTP_PORT) : undefined
    const user = process.env.SMTP_USER
    const pass = process.env.SMTP_PASS
    const from = process.env.SMTP_FROM || user

    // Always respond success to avoid user enumeration
    if (!host || !port || !user || !pass || !from) {
      return Response.json({
        ok: true,
        message:
          "If that email exists, a reset email has been sent. (SMTP not configured on this server.)",
      })
    }

    const transporter = nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      auth: { user, pass },
    })

    // NOTE: This demo does not persist tokens. In production, store a token server-side.
    const resetCode = Math.random().toString(36).slice(2, 8).toUpperCase()

    await transporter.sendMail({
      from,
      to: email,
      subject: "DamStatus - Password reset confirmation",
      text: `You requested a password reset.\n\nReset code: ${resetCode}\n\nIf you did not request this, ignore this email.`,
    })

    return Response.json({ ok: true, message: "If that email exists, a reset email has been sent." })
  } catch {
    return Response.json({ ok: true, message: "If that email exists, a reset email has been sent." })
  }
}


