import { Resend } from "resend";

const apiKey = process.env.RESEND_API_KEY;
const from = process.env.EMAIL_FROM ?? "Dindelion Hijab <care@dindelion.test>";

const resend = apiKey ? new Resend(apiKey) : null;

interface SendEmailInput {
  to: string;
  subject: string;
  html: string;
}

/**
 * Kirim email lewat Resend. Bila RESEND_API_KEY belum diisi, email tidak
 * dikirim dan dicatat di log server agar alur pengembangan tetap jalan.
 * Tautan dan token tidak dicatat (Bab 8, Task 3.4).
 */
export async function sendEmail({ to, subject, html }: SendEmailInput): Promise<boolean> {
  if (!resend) {
    console.warn(`[email] RESEND_API_KEY belum diisi. Email ke ${maskEmail(to)} dilewati.`);
    return false;
  }
  try {
    await resend.emails.send({ from, to, subject, html });
    return true;
  } catch (error) {
    console.error("[email] gagal mengirim", error);
    return false;
  }
}

function maskEmail(email: string): string {
  const [local, domain] = email.split("@");
  if (!domain) return "***";
  return `${local.slice(0, 2)}***@${domain}`;
}

export function emailShell(title: string, bodyHtml: string, ctaLabel?: string, ctaUrl?: string): string {
  const cta =
    ctaLabel && ctaUrl
      ? `<p style="margin:24px 0"><a href="${ctaUrl}" style="background:#813A50;color:#FAF5EC;padding:12px 20px;border-radius:8px;text-decoration:none">${ctaLabel}</a></p>`
      : "";
  return `
  <div style="font-family:Georgia,serif;background:#FAF5EC;padding:32px">
    <div style="max-width:520px;margin:0 auto;background:#ffffff;border-radius:16px;padding:32px;color:#594039">
      <h1 style="font-size:22px;margin:0 0 12px">${title}</h1>
      <div style="font-size:15px;line-height:1.6">${bodyHtml}</div>
      ${cta}
      <p style="margin-top:24px;font-size:12px;color:#A89189">Dindelion Hijab. Pashmina Viscose Modal untuk harimu.</p>
    </div>
  </div>`;
}
