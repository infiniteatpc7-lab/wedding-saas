import { authorized, error } from "../../store";
import { randomBytes } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import sharp from "sharp";
export async function POST(r) {
  if (
    URL.parse(r.headers.get("origin"))?.host !== r.headers.get("host") ||
    !(await authorized())
  )
    return error("Sign in", 401);
  const size = Number(r.headers.get("content-length"));
  if (!size || size > 50 * 1024 * 1024) return error("Maximum upload is 50 MB");
  let data = Buffer.from(await r.arrayBuffer());
  let ext = "webp";
  if (
    data.toString("ascii", 4, 8) === "ftyp" &&
    /^(isom|mp4[12]|avc1|iso[256])/.test(data.toString("ascii", 8, 12))
  )
    ext = "mp4";
  else if (
    data.toString("ascii", 0, 3) === "ID3" ||
    (data[0] === 255 && (data[1] & 224) === 224 && data[1] !== 216)
  )
    ext = "mp3";
  else
    try {
      data = await sharp(data, { limitInputPixels: 40000000 })
        .rotate()
        .resize({
          width: 1800,
          height: 2200,
          fit: "inside",
          withoutEnlargement: true,
        })
        .webp({ quality: 88 })
        .toBuffer();
    } catch {
      return error("Invalid image, MP3 or MP4");
    }
  const url = "/media/" + randomBytes(20).toString("hex") + "." + ext;
  await mkdir(".data/media", { recursive: true });
  await writeFile(".data" + url, data);
  return Response.json({ url });
}
