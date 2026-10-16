import { db } from "@/lib/db";
import { cookies } from "next/headers";
import crypto from "crypto";

const SESSION_COOKIE = "rh_admin_session";
const DEVELOPMENT_SECRET = "rony-hossain-articles-dev-secret-2026";

function getSecret() {
  const secret = process.env.ADMIN_SECRET;
  if (secret) return secret;
  if (process.env.NODE_ENV === "production") {
    throw new Error("ADMIN_SECRET must be configured before using admin authentication in production.");
  }
  return DEVELOPMENT_SECRET;
}

function sign(payload: string): string {
  const hmac = crypto.createHmac("sha256", getSecret()).update(payload).digest("hex");
  return `${payload}.${hmac}`;
}

function verify(token: string): string | null {
  const [payload, sig] = token.split(".");
  if (!payload || !sig) return null;
  const expected = crypto.createHmac("sha256", getSecret()).update(payload).digest("hex");
  // Use timing-safe comparison to prevent timing attacks
  if (sig.length !== expected.length) return null;
  if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return null;
  return payload;
}

export async function createSession(adminId: string) {
  const token = sign(adminId);
  const store = await cookies();
  store.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7, // 7 days
  });
}

export async function destroySession() {
  const store = await cookies();
  store.delete(SESSION_COOKIE);
}

export async function getAdmin() {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const adminId = verify(token);
  if (!adminId) return null;
  const admin = await db.admin.findUnique({ where: { id: adminId } });
  if (!admin) return null;
  return { id: admin.id, email: admin.email, name: admin.name, role: admin.role };
}

// Use bcrypt for password hashing (imported dynamically for Edge compatibility)
export async function hashPassword(p: string): Promise<string> {
  const bcrypt = await import("bcryptjs");
  return bcrypt.default.hash(p, 10);
}

export async function verifyPassword(p: string, hash: string): Promise<boolean> {
  const bcrypt = await import("bcryptjs");
  return bcrypt.default.compare(p, hash);
}
