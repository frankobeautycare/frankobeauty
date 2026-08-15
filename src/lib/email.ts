import type { Inquiry } from "./types";

const ADMIN_EMAIL = process.env.ADMIN_NOTIFICATION_EMAIL || process.env.ADMIN_EMAIL || "info@frankobeauty.com";
const RESEND_API_KEY = process.env.RESEND_API_KEY;
const RESEND_FROM = process.env.RESEND_FROM_EMAIL || "Franko Beauty Website <onboarding@resend.dev>";

export async function sendInquiryNotification(inquiry: Inquiry): Promise<void> {
  const subject = `New inquiry from ${inquiry.name}${inquiry.company ? ` (${inquiry.company})` : ""}`;
  const html = `
    <h2>New website inquiry</h2>
    <table cellpadding="6" style="border-collapse:collapse">
      <tr><td><b>Name</b></td><td>${inquiry.name}</td></tr>
      <tr><td><b>Company</b></td><td>${inquiry.company || "-"}</td></tr>
      <tr><td><b>Country</b></td><td>${inquiry.country || "-"}</td></tr>
      <tr><td><b>Email</b></td><td>${inquiry.email}</td></tr>
      <tr><td><b>Phone</b></td><td>${inquiry.phone || "-"}</td></tr>
      <tr><td><b>Product</b></td><td>${inquiry.product || "General inquiry"}</td></tr>
      <tr><td><b>Message</b></td><td>${inquiry.message}</td></tr>
    </table>`;

  if (!RESEND_API_KEY) {
    console.log("[email] RESEND_API_KEY not set -- inquiry saved but no email sent.", { subject, to: ADMIN_EMAIL });
    return;
  }

  try {
    const { Resend } = await import("resend");
    const resend = new Resend(RESEND_API_KEY);
    await resend.emails.send({ from: RESEND_FROM, to: ADMIN_EMAIL, subject, html, replyTo: inquiry.email });
  } catch (err) {
    console.error("[email] Failed to send inquiry notification", err);
  }
}
