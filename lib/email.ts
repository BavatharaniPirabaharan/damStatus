import "server-only"
import nodemailer, { type Transporter } from "nodemailer"

export interface MailMessage {
  to: string
  subject: string
  text: string
  html: string
}

export function emailConfigured() {
  return Boolean(process.env.SMTP_HOST && process.env.SMTP_PORT && process.env.SMTP_USER && process.env.SMTP_PASS)
}

let transporter: Transporter | null = null

function getTransporter() {
  if (!transporter) {
    const port = Number(process.env.SMTP_PORT)
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port,
      secure: port === 465,
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    })
  }
  return transporter
}

export async function sendMail(message: MailMessage): Promise<boolean> {
  if (!emailConfigured()) {
    console.warn(`[email] SMTP is not configured; skipped "${message.subject}" to ${message.to}`)
    return false
  }
  try {
    await getTransporter().sendMail({
      from: process.env.SMTP_FROM || process.env.SMTP_USER,
      ...message,
    })
    return true
  } catch (error) {
    console.error(`[email] failed to send "${message.subject}" to ${message.to}`, error)
    return false
  }
}

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!)
}

export function emailLayout(opts: { heading: string; paragraphs: string[]; button?: { label: string; url: string }; footer?: string }) {
  const body = opts.paragraphs.map((p) => `<p style="margin:0 0 14px;font-size:17px;line-height:1.55">${escapeHtml(p)}</p>`).join("")
  const button = opts.button
    ? `<p style="margin:22px 0"><a href="${opts.button.url}" style="background:#1d5c96;color:#fff;padding:13px 22px;border-radius:10px;text-decoration:none;font-size:17px;font-weight:600;display:inline-block">${escapeHtml(opts.button.label)}</a></p>`
    : ""
  const footer = opts.footer
    ? `<p style="margin:26px 0 0;font-size:14px;color:#5b6675;line-height:1.5">${opts.footer}</p>`
    : ""
  const html = `<!doctype html><html><body style="margin:0;background:#f3f6f9;font-family:Arial,Helvetica,sans-serif;color:#17212b"><div style="max-width:560px;margin:0 auto;padding:28px 20px"><div style="background:#fff;border-radius:14px;padding:28px;border:1px solid #dde4ea"><h1 style="margin:0 0 16px;font-size:22px;color:#123f6b">${escapeHtml(opts.heading)}</h1>${body}${button}${footer}</div></div></body></html>`
  const text = [opts.heading, "", ...opts.paragraphs, opts.button ? `\n${opts.button.label}: ${opts.button.url}` : ""].join("\n")
  return { html, text }
}
