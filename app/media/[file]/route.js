import { stat } from "node:fs/promises";
import { createReadStream } from "node:fs";
import { Readable } from "node:stream";
export async function GET(r, { params }) {
  const { file } = await params;
  if (!/^[a-f0-9]{40}\.(webp|mp3|mp4)$/.test(file))
    return new Response(null, { status: 404 });
  const path = ".data/media/" + file;
  const info = await stat(path).catch(() => null);
  if (!info) return new Response(null, { status: 404 });
  const range = r.headers.get("range");
  const match = range?.match(/^bytes=(\d*)-(\d*)$/);
  const size = info.size;
  const start =
    match && !match[1]
      ? Math.max(0, size - Number(match[2]))
      : Number(match?.[1] || 0);
  const end =
    match?.[1] && match[2] ? Math.min(size - 1, Number(match[2])) : size - 1;
  if (start > end)
    return new Response(null, {
      status: 416,
      headers: { "Content-Range": "bytes */" + size },
    });
  const headers = {
    "Content-Type": { webp: "image/webp", mp3: "audio/mpeg", mp4: "video/mp4" }[
      file.split(".")[1]
    ],
    "X-Content-Type-Options": "nosniff",
    "Accept-Ranges": "bytes",
    "Content-Length": String(end - start + 1),
    "Cache-Control": "private, max-age=86400",
  };
  if (match)
    headers["Content-Range"] = "bytes " + start + "-" + end + "/" + size;
  return new Response(Readable.toWeb(createReadStream(path, { start, end })), {
    headers,
    status: match ? 206 : 200,
  });
}
