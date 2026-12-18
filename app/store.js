import { Pool } from "pg";
import { createHash } from "node:crypto";
import { cookies } from "next/headers";
export const digest = (s) => createHash("sha256").update(s).digest();
export const adminEmail = () =>
  process.env.INVITE_ADMIN_EMAIL?.trim().toLowerCase();
export const sessionKey = (token) =>
  digest(
    JSON.stringify([token, adminEmail(), process.env.INVITE_ADMIN_PASSWORD]),
  ).toString("hex");
export function query(sql, values = []) {
  if (!process.env.DATABASE_URL) throw Error("Missing DATABASE_URL");
  const pool = (globalThis.weddingPool ??= new Pool({
    connectionString: process.env.DATABASE_URL,
    max: 5,
    idleTimeoutMillis: 15000,
    connectionTimeoutMillis: 12000,
  }));
  return pool.query(sql, values);
}
export async function live(slug) {
  const result = await query("SELECT live FROM invites WHERE slug=$1", [slug]);
  return result.rows[0]?.live ?? null;
}
export async function authorized() {
  const token = (await cookies()).get("wedding_admin")?.value;
  if (!token || !adminEmail() || !process.env.INVITE_ADMIN_PASSWORD)
    return false;
  const result = await query(
    "SELECT 1 FROM sessions WHERE token=$1 AND expires>$2",
    [sessionKey(token), Date.now()],
  );
  return result.rowCount === 1;
}
export function validOrigin(r) {
  const origin = r.headers.get("origin");
  return (
    origin &&
    r.headers.get("host") === URL.parse(origin)?.host &&
    r.headers.get("content-type")?.startsWith("application/json")
  );
}
export const error = (message, status = 400) =>
  Response.json({ message }, { status });
export function limited(key, max) {
  const limits = (globalThis.weddingLimits ??= new Map());
  const now = Date.now();
  for (const [id, x] of limits) if (x.until < now) limits.delete(id);
  if (!limits.has(key)) limits.set(key, { until: now + 60000, n: 0 });
  return ++limits.get(key).n > max;
}
