import { song } from "../../songs";
import { query } from "../../store";
import { partBytes } from "../../songLimits";
async function serve(r, { params }) {
  const path = "/songs/" + (await params).file;
  const info = await song(path);
  if (!info) return new Response(null, { status: 404 });
  const size = info.total,
    range = r.headers.get("range");
  const match = range?.match(/^bytes=(\d*)-(\d*)$/);
  const start =
    match && !match[1]
      ? Math.max(0, size - Number(match[2]))
      : Number(match?.[1] || 0);
  const end =
    match?.[1] && match[2] ? Math.min(size - 1, Number(match[2])) : size - 1;
  if (start > end || (range && !match))
    return new Response(null, {
      status: 416,
      headers: { "Content-Range": "bytes */" + size },
    });
  const headers = {
    "Content-Type": "audio/mpeg",
    "X-Content-Type-Options": "nosniff",
    "Accept-Ranges": "bytes",
    "Content-Length": String(end - start + 1),
    "Cache-Control": "private, max-age=86400, immutable",
  };
  if (match)
    headers["Content-Range"] = "bytes " + start + "-" + end + "/" + size;
  let offset = start;
  const stream =
    r.method === "HEAD"
      ? null
      : new ReadableStream({
          async pull(controller) {
            const part = Math.floor(offset / partBytes);
            const length = Math.min(
              end - offset + 1,
              partBytes - (offset % partBytes),
            );
            const { rows } = await query(
              "SELECT substring(audio FROM $3::int FOR $4::int) AS bytes FROM song_parts WHERE path=$1 AND part=$2",
              [path, part, (offset % partBytes) + 1, length],
            );
            controller.enqueue(rows[0].bytes);
            offset += length;
            if (offset > end) controller.close();
          },
        });
  return new Response(stream, { headers, status: match ? 206 : 200 });
}
export { serve as GET, serve as HEAD };
