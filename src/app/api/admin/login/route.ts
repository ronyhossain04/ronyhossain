import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { createSession, verifyPassword } from "@/lib/auth";
import { checkRateLimit, resetRateLimit, getRateLimitKey } from "@/lib/rate-limit";
import { z } from "zod";

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  }
  const { email, password } = parsed.data;

  // Get client IP for rate limiting
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0] || req.headers.get("x-real-ip") || null;
  const rateLimitKey = getRateLimitKey(ip, email);
  const rateLimit = checkRateLimit(rateLimitKey);

  if (!rateLimit.allowed) {
    const retryAfter = Math.ceil((rateLimit.resetAt - Date.now()) / 1000);
    return NextResponse.json(
      { error: `Too many login attempts. Try again in ${Math.ceil(retryAfter / 60)} minutes.`, retryAfter },
      { status: 429, headers: { "Retry-After": String(retryAfter) } }
    );
  }

  const admin = await db.admin.findUnique({ where: { email } });
  if (!admin || !(await verifyPassword(password, admin.password))) {
    return NextResponse.json(
      { error: `Invalid credentials. ${rateLimit.remaining} attempt${rateLimit.remaining === 1 ? "" : "s"} remaining.` },
      { status: 401 }
    );
  }

  // Successful login — reset rate limit
  resetRateLimit(rateLimitKey);
  await createSession(admin.id);
  return NextResponse.json({ admin: { id: admin.id, email: admin.email, name: admin.name, role: admin.role } });
}
