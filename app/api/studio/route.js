import {
  query,
  digest,
  sessionKey,
  adminEmail,
  authorized,
  validOrigin,
  error,
  limited,
} from "../../store";
import { defaults, isMedia, sections } from "../../catalog";
import { randomBytes, timingSafeEqual } from "node:crypto";
import { song } from "../../songs";
import { existsSync } from "node:fs";
import { cookies } from "next/headers";
async function list() {
  const { rows } =
    await query(`SELECT i.slug, i.draft, (SELECT filename FROM song_parts WHERE path=i.draft->'fields'->>'music' AND part=0) AS "songName", i.live IS NOT NULL AS published,
 i.live IS DISTINCT FROM i.draft AS changed,
 COALESCE((SELECT json_agg(r ORDER BY r.updated DESC) FROM replies r WHERE r.slug=i.slug),'[]') AS replies
 FROM invites i ORDER BY i.modified DESC`);
  return Response.json(
    rows.map(({ draft, ...row }) => ({ ...row, ...draft })),
    { headers: { "Cache-Control": "no-store" } },
  );
}
export async function GET() {
  return (await authorized()) ? list() : error("Sign in", 401);
}
export async function POST(r) {
  if (!validOrigin(r) || Number(r.headers.get("content-length")) > 50000)
    return error("Invalid request");
  const { action, email, password, slug, template, fields } =
    (await r.json().catch(() => null)) ?? {};
  const secret = process.env.INVITE_ADMIN_PASSWORD;
  const jar = await cookies();
  if (action === "login") {
    if (limited("login", 12)) return error("Try again in one minute", 429);
    if (
      !secret ||
      !adminEmail() ||
      typeof email !== "string" ||
      email.trim().toLowerCase() !== adminEmail() ||
      typeof password !== "string" ||
      !timingSafeEqual(digest(password), digest(secret))
    )
      return error("Incorrect email or password", 401);
    const token = randomBytes(32).toString("hex");
    await query("DELETE FROM sessions WHERE expires <= $1", [Date.now()]);
    await query("INSERT INTO sessions(token,expires) VALUES($1,$2)", [
      sessionKey(token),
      Date.now() + 28800000,
    ]);
    jar.set("wedding_admin", token, {
      httpOnly: true,
      sameSite: "strict",
      secure: r.headers.get("origin").startsWith("https:"),
      path: "/",
      maxAge: 28800,
    });
    return list();
  }
  if (!(await authorized())) return error("Sign in again", 401);
  if (action === "logout") {
    await query("DELETE FROM sessions WHERE token=$1", [
      sessionKey(jar.get("wedding_admin").value),
    ]);
    jar.delete("wedding_admin");
    return Response.json([]);
  }
  if (typeof slug !== "string" || !/^[a-z0-9][a-z0-9-]{2,63}$/.test(slug))
    return error("Choose a link of 3–64 lowercase letters, numbers or hyphens");
  if (action === "unpublish") {
    await query("UPDATE invites SET live=NULL WHERE slug=$1", [slug]);
    return list();
  }
  if (
    !["create", "save", "publish"].includes(action) ||
    !["en", "gu"].includes(template) ||
    !fields
  )
    return error("Invalid draft");
  const clean = defaults(template);
  for (const key in clean) {
    const value = fields[key];
    if (
      typeof value !== "string" ||
      (!value.trim() && !key.startsWith("place")) ||
      value.length > 300
    )
      return error("Check " + key);
    if (key === "music" && value.startsWith("/songs/")) {
      if (!(await song(value)))
        return error("Song not found. Upload it again.");
    } else if (isMedia(key) && value !== clean[key]) {
      const ext = key === "music" ? "mp3" : key === "intro" ? "mp4" : "webp";
      if (
        !/^\/media\/[a-f0-9]{40}\.\w+$/.test(value) ||
        !value.endsWith("." + ext) ||
        !existsSync(".data" + value)
      )
        return error("Invalid media");
    }
    if (key.startsWith("days") && !/^\d{1,3}$/.test(value))
      return error("Days must be 0–999");
    clean[key] = value.trim();
  }
  if (
    !/^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(clean.date) ||
    isNaN(Date.parse(clean.date))
  )
    return error("Check wedding date");
  const hidden = fields.hiddenSections ?? [];
  if (
    !Array.isArray(hidden) ||
    hidden.some(
      (key) =>
        typeof key !== "string" || !Object.hasOwn(sections[template], key),
    )
  )
    return error("Invalid section selection");
  clean.hiddenSections = [...new Set(hidden)];
  const draft = JSON.stringify({ template, fields: clean });
  const result =
    action === "create"
      ? await query(
          "INSERT INTO invites(slug,draft,modified) VALUES($1,$2,$3) ON CONFLICT DO NOTHING",
          [slug, draft, Date.now()],
        )
      : await query(
          "UPDATE invites SET draft=$2::jsonb,live=CASE WHEN $3 THEN $2::jsonb ELSE live END,modified=$4 WHERE slug=$1 AND draft->>'template'=$5",
          [slug, draft, action === "publish", Date.now(), template],
        );
  if (!result.rowCount)
    return error("Check the link. It may already be taken.", 409);
  return list();
}
