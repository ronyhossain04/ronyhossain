import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { brevoRequest } from "@/lib/brevo";
import { checkRateLimit, getRateLimitKey } from "@/lib/rate-limit";

const contactSchema = z.object({
  name: z.string().trim().min(1).max(120),
  email: z.string().trim().email().max(254),
  subject: z.string().trim().min(1).max(200),
  message: z.string().trim().min(1).max(10000),
});

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[character]!);
}

export async function POST(request: NextRequest) {
  const input: unknown = await request.json().catch(() => null);
  const parsed = contactSchema.safeParse(input);
  if (!parsed.success) {
    return NextResponse.json({ error: "Enter a valid name, email, subject, and message." }, { status: 400 });
  }

  const { name, email, subject, message } = parsed.data;
  const clientIp = request.headers.get("x-real-ip") || request.headers.get("x-forwarded-for")?.split(",")[0].trim() || null;
  const limit = checkRateLimit(getRateLimitKey(clientIp, email));
  if (!limit.allowed) {
    const retryAfter = Math.ceil((limit.resetAt - Date.now()) / 1000);
    return NextResponse.json(
      { error: "Too many messages. Please try again later." },
      { status: 429, headers: { "Retry-After": String(retryAfter) } },
    );
  }

  const senderEmail = process.env.BREVO_SENDER_EMAIL;
  const recipientEmail = process.env.CONTACT_EMAIL || "hello@ronyhossain.com";
  if (!senderEmail) {
    return NextResponse.json({ error: "Contact email is not configured." }, { status: 503 });
  }

  const senderName = process.env.BREVO_SENDER_NAME || "Rony Hossain";
  let response: Response;
  try {
    response = await brevoRequest("/smtp/email", {
      sender: { name: senderName, email: senderEmail },
      to: [{ email: recipientEmail }],
      replyTo: { name, email },
      subject: `[Website contact] ${subject}`,
      textContent: `From: ${name} <${email}>\n\n${message}`,
      htmlContent: `<p><strong>From:</strong> ${escapeHtml(name)} &lt;${escapeHtml(email)}&gt;</p><p>${escapeHtml(message).replace(/\r?\n/g, "<br>")}</p>`,
    });
  } catch (error) {
    console.error("Could not send contact email through Brevo:", error);
    const message = error instanceof Error ? error.message : "Could not send your message.";
    const status = message.startsWith("Brevo is not configured") ? 503 : 502;
    return NextResponse.json({ error: status === 503 ? message : "Could not send your message. Please try again later." }, { status });
  }

  if (!response.ok) {
    const details = (await response.text()).slice(0, 500);
    console.error("Brevo rejected the contact email:", response.status, details);
    return NextResponse.json({ error: "Could not send your message. Please try again later." }, { status: 502 });
  }

  return NextResponse.json({ ok: true });
}
