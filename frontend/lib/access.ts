import "server-only";
import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

const cookieName = "emora_session";
const lifetime = 8 * 60 * 60;
export function accessConfigured() {
  return Boolean(process.env.STUDIO_ACCESS_PASSWORD && process.env.STUDIO_SESSION_SECRET);
}
export function localOpen() {
  return process.env.NODE_ENV === "development" && !process.env.STUDIO_ACCESS_PASSWORD;
}
function equal(a: string, b: string) {
  const hash = (s: string) => createHash("sha256").update(s).digest();
  return timingSafeEqual(hash(a), hash(b));
}
export function passwordMatches(value: string) {
  return accessConfigured() && equal(value, process.env.STUDIO_ACCESS_PASSWORD!);
}
function signature(payload: string) {
  return createHmac("sha256", process.env.STUDIO_SESSION_SECRET!).update(payload).digest("hex");
}
export function createSession() {
  const payload = `${Math.floor(Date.now() / 1000) + lifetime}.${randomBytes(16).toString("hex")}`;
  return `${payload}.${signature(payload)}`;
}
export async function hasAccess() {
  if (localOpen()) return true;
  if (!accessConfigured()) return false;
  const token = (await cookies()).get(cookieName)?.value;
  if (!token) return false;
  const [expiry, nonce, sig, extra] = token.split(".");
  if (!expiry || !nonce || !sig || extra || !/^\d+$/.test(expiry)) return false;
  return Number(expiry) > Date.now() / 1000 && equal(sig, signature(`${expiry}.${nonce}`));
}
export async function setSession() {
  (await cookies()).set(cookieName, createSession(), {
    httpOnly: true, secure: process.env.NODE_ENV === "production",
    sameSite: "strict", path: "/", maxAge: lifetime,
  });
}
