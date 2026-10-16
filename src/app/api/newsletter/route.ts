import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { brevoRequest } from "@/lib/brevo";
import { checkRateLimit, getRateLimitKey } from "@/lib/rate-limit";

const newsletterSchema = z.object({
  email: z.string().trim().email().max(254),
  consent: z.literal(true),
});

export async function POST(request: NextRequest) {
  const input: unknown = await request.json().catch(() => null);
  const parsed = newsletterSchema.safeParse(input);
  if (!parsed.success) {
    return NextResponse.json({ error: "Enter a valid email and confirm newsletter consent." }, { status: 400 });
  }

  const { email } = parsed.data;
  const clientIp = request.headers.get("x-real-ip") || request.headers.get("x-forwarded-for")?.split(",")[0].trim() || null;
  const limit = checkRateLimit(getRateLimitKey(clientIp, email));
  if (!limit.allowed) {
    const retryAfter = Math.ceil((limit.resetAt - Date.now()) / 1000);
    return NextResponse.json(
      { error: "Too many signup attempts. Please try again later." },
      { status: 429, headers: { "Retry-After": String(retryAfter) } },
    );
  }

  const listId = Number(process.env.BREVO_NEWSLETTER_LIST_ID);
  if (!Number.isSafeInteger(listId) || listId <= 0) {
    return NextResponse.json({ error: "Newsletter signup is not configured." }, { status: 503 });
  }

  let response: Response;
  try {
    response = await brevoRequest("/contacts", {
      email,
      listIds: [listId],
      updateEnabled: true,
    });
  } catch (error) {
    console.error("Could not subscribe contact through Brevo:", error);
    const message = error instanceof Error ? error.message : "Could not subscribe.";
    const status = message.startsWith("Brevo is not configured") ? 503 : 502;
    return NextResponse.json({ error: status === 503 ? message : "Could not subscribe right now. Please try again later." }, { status });
  }

  if (!response.ok) {
    const details = (await response.text()).slice(0, 500);
    console.error("Brevo rejected the newsletter contact:", response.status, details);
    if (response.status === 401 || response.status === 403) {
      return NextResponse.json(
        { error: "Newsletter service configuration error. Check the Brevo API key and its permissions." },
        { status: 503 },
      );
    }
    if (response.status === 400 || response.status === 404) {
      return NextResponse.json(
        { error: "Newsletter list configuration may be incorrect. Check the Brevo list ID and try again." },
        { status: 503 },
      );
    }
    if (response.status === 429) {
      return NextResponse.json(
        { error: "Newsletter service is busy. Please try again in a few minutes." },
        { status: 503, headers: { "Retry-After": "60" } },
      );
    }
    return NextResponse.json({ error: "Could not subscribe right now. Please try again later." }, { status: 502 });
  }

  return NextResponse.json({ ok: true });
}
