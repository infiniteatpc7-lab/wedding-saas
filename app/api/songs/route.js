import { randomBytes } from "node:crypto";
import { authorized, error, query } from "../../store";
import { partBytes, maxSongBytes } from "../../songLimits";

// Look for two consecutive Layer III frames after any ID3v2 artwork.
function mp3(bytes) {
  let i = 0;
  if (bytes.toString("ascii", 0, 3) === "ID3") {
    i = 10;
    for (const n of bytes.subarray(6, 10)) if (n > 127) return false;
    i += (bytes[6] << 21) + (bytes[7] << 14) + (bytes[8] << 7) + bytes[9];
  }
  const end = Math.min(i + 4096, bytes.length - 4);
  for (; i <= end; i++) {
    const h = bytes[i + 1],
      version = (h >> 3) & 3;
    if (bytes[i] !== 255 || (h & 230) !== 226 || version === 1) continue;
    const code = bytes[i + 2],
      rate = [44100, 48000, 32000][(code >> 2) & 3];
    const kbps = (
      version === 3
        ? [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320]
        : [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160]
    )[code >> 4];
    if (!kbps || !rate) continue;
    const next =
      i +
      Math.floor(
        ((version === 3 ? 144000 : 72000) * kbps) /
          (rate / (version === 3 ? 1 : version === 2 ? 2 : 4)),
      ) +
      ((code >> 1) & 1);
    if (bytes[next] === 255 && (bytes[next + 1] & 254) === (h & 254))
      return true;
  }
  return false;
}
export async function POST(r) {
  if (
    URL.parse(r.headers.get("origin"))?.host !== r.headers.get("host") ||
    !(await authorized())
  )
    return error("Sign in again", 401);
  const params = new URL(r.url).searchParams;
  const part = Number(params.get("part")),
    total = Number(params.get("total")),
    length = Number(r.headers.get("content-length"));
  const filename = params.get("name")?.trim().slice(0, 160);
  if (
    !filename ||
    !Number.isInteger(total) ||
    total < 1 ||
    total > maxSongBytes ||
    !Number.isInteger(part) ||
    part < 0 ||
    !length ||
    length !== Math.min(partBytes, total - part * partBytes)
  )
    return error("Choose an MP3 up to 16 MB.");
  const data = Buffer.from(await r.arrayBuffer());
  if (data.length !== length) return error("Incomplete upload");
  let path = params.get("path");
  if (part === 0) {
    if (!mp3(data))
      return error(
        "Choose a valid MP3. If the cover artwork is large, remove it and retry.",
      );
    path = "/songs/" + randomBytes(20).toString("hex") + ".mp3";
  } else if (!/^\/songs\/[a-f0-9]{40}\.mp3$/.test(path))
    return error("Invalid song");
  const result = await query(
    `INSERT INTO song_parts(path,part,total,filename,audio)
 SELECT $1,$2,$3,$4,$5 WHERE $2::int=0 OR EXISTS
 (SELECT 1 FROM song_parts WHERE path=$1 AND part=$2::int-1 AND total=$3 AND filename=$4)
 ON CONFLICT DO NOTHING`,
    [path, part, total, filename, data],
  );
  if (!result.rowCount)
    return error("Upload interrupted. Please select the song again.", 409);
  return Response.json({ path });
}
