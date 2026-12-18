import { query, error, validOrigin, limited } from "../../store";
export async function POST(r) {
  if (!validOrigin(r) || Number(r.headers.get("content-length")) > 6000)
    return error("Invalid request");
  const { slug, phone, name, message, count } =
    (await r.json().catch(() => null)) ?? {};
  if (
    typeof slug !== "string" ||
    typeof phone !== "string" ||
    !/^\+?[0-9 ]{7,18}$/.test(phone.trim()) ||
    phone.replace(/\D/g, "").length < 7 ||
    typeof name !== "string" ||
    !name.trim() ||
    name.length > 120 ||
    typeof message !== "string" ||
    message.length > 500 ||
    !Number.isInteger(count) ||
    count < 0 ||
    count > 999
  )
    return error("Check details");
  if (limited(slug, 60)) return error("Please retry shortly", 429);
  const result = await query(
    `INSERT INTO replies(slug,phone,name,count,message,updated)
 SELECT slug,$2,$3,$4,$5,$6 FROM invites WHERE slug=$1 AND live IS NOT NULL
 AND NOT COALESCE((live->'fields'->'hiddenSections') ? 'rsvp',false)
 ON CONFLICT (slug,phone) DO UPDATE SET name=excluded.name,count=excluded.count,message=excluded.message,updated=excluded.updated`,
    [slug, phone.replace(/\D/g, ""), name.trim(), count, message, Date.now()],
  );
  if (!result.rowCount) return error("Invitation unavailable", 404);
  return Response.json({ ok: true });
}
