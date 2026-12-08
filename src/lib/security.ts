import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import type { User } from "@/lib/db";

const SESSION_COOKIE_NAME = "identifine_session";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

export interface SessionPayload {
  userId: string;
  role: "ADMIN" | "AFFILIATE";
  email: string;
  exp: number;
}

function getSessionSecret(): string {
  const envSecret = process.env.SESSION_SECRET;
  if (envSecret && envSecret.length >= 16) {
    return envSecret;
  }
  // Stable derived fallback so sessions survive restarts even before SESSION_SECRET is configured in cPanel/Vercel env
  return crypto
    .createHash("sha256")
    .update(`identifine-partners-network-session-key:${process.cwd()}`)
    .digest("hex");
}

// =========================================================================
// 1. PASSWORD HASHING (Node native scrypt + timingSafeEqual)
// =========================================================================
export function hashPassword(plainPassword: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(plainPassword, salt, 64).toString("hex");
  return `scrypt$${salt}$${derived}`;
}

export function isPasswordHashed(storedPassword: string): boolean {
  return typeof storedPassword === "string" && storedPassword.startsWith("scrypt$");
}

export function verifyPassword(
  plainPassword: string,
  storedPassword: string
): boolean {
  if (!plainPassword || !storedPassword) return false;

  // Modern scrypt hash check
  if (isPasswordHashed(storedPassword)) {
    const parts = storedPassword.split("$");
    if (parts.length !== 3) return false;
    const [, salt, storedHex] = parts;
    const derivedBuf = crypto.scryptSync(plainPassword, salt, 64);
    const storedBuf = Buffer.from(storedHex, "hex");
    if (derivedBuf.length !== storedBuf.length) return false;
    return crypto.timingSafeEqual(derivedBuf, storedBuf);
  }

  // Legacy plain-text fallback (constant-time compare, auto-upgraded on login)
  const a = Buffer.from(plainPassword, "utf8");
  const b = Buffer.from(storedPassword, "utf8");
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

// =========================================================================
// 2. SIGNED HTTP-ONLY SESSION COOKIES (HMAC-SHA256)
// =========================================================================
function base64UrlEncode(input: string | Buffer): string {
  return Buffer.from(input)
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/g, "");
}

function base64UrlDecode(input: string): string {
  const padded = input.replace(/-/g, "+").replace(/_/g, "/");
  const padLen = (4 - (padded.length % 4)) % 4;
  return Buffer.from(padded + "=".repeat(padLen), "base64").toString("utf8");
}

export function createSessionToken(
  payload: Omit<SessionPayload, "exp">
): string {
  const fullPayload: SessionPayload = {
    ...payload,
    exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
  };
  const encodedPayload = base64UrlEncode(JSON.stringify(fullPayload));
  const signature = base64UrlEncode(
    crypto
      .createHmac("sha256", getSessionSecret())
      .update(encodedPayload)
      .digest()
  );
  return `${encodedPayload}.${signature}`;
}

export function verifySessionToken(token: string | undefined): SessionPayload | null {
  if (!token || !token.includes(".")) return null;
  const [encodedPayload, providedSig] = token.split(".");
  if (!encodedPayload || !providedSig) return null;

  const expectedSig = base64UrlEncode(
    crypto
      .createHmac("sha256", getSessionSecret())
      .update(encodedPayload)
      .digest()
  );

  const a = Buffer.from(providedSig, "utf8");
  const b = Buffer.from(expectedSig, "utf8");
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return null;
  }

  try {
    const parsed = JSON.parse(base64UrlDecode(encodedPayload)) as SessionPayload;
    if (!parsed.userId || !parsed.role || !parsed.exp) return null;
    if (parsed.exp < Math.floor(Date.now() / 1000)) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function getSessionFromRequest(req: NextRequest): SessionPayload | null {
  const token = req.cookies.get(SESSION_COOKIE_NAME)?.value;
  return verifySessionToken(token);
}

export function attachSessionCookie(
  res: NextResponse,
  user: Pick<User, "id" | "role" | "email">
): NextResponse {
  const token = createSessionToken({
    userId: user.id,
    role: user.role,
    email: user.email,
  });

  res.cookies.set({
    name: SESSION_COOKIE_NAME,
    value: token,
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });

  return res;
}

export function clearSessionCookie(res: NextResponse): NextResponse {
  res.cookies.set({
    name: SESSION_COOKIE_NAME,
    value: "",
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
  return res;
}

// =========================================================================
// 3. USER DATA SANITIZER (NEVER LEAK PASSWORDS IN API RESPONSES)
// =========================================================================
export function sanitizeUser<T extends { password?: string }>(
  user: T
): Omit<T, "password"> {
  const { password: _removed, ...safe } = user;
  return safe;
}

// =========================================================================
// 4. IN-MEMORY RATE LIMITER (BRUTE-FORCE PROTECTION)
// =========================================================================
interface RateBucket {
  count: number;
  resetAt: number;
}

const rateBuckets = new Map<string, RateBucket>();

export function getClientIp(req: NextRequest): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  const realIp = req.headers.get("x-real-ip");
  if (realIp) return realIp.trim();
  return "unknown";
}

export function checkRateLimit(
  key: string,
  maxRequests: number,
  windowMs: number
): { allowed: boolean; retryAfterSec: number } {
  const now = Date.now();
  const existing = rateBuckets.get(key);

  if (!existing || now > existing.resetAt) {
    rateBuckets.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, retryAfterSec: 0 };
  }

  if (existing.count >= maxRequests) {
    return {
      allowed: false,
      retryAfterSec: Math.max(1, Math.ceil((existing.resetAt - now) / 1000)),
    };
  }

  existing.count += 1;
  return { allowed: true, retryAfterSec: 0 };
}
