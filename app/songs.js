import { query } from "./store";
export async function song(path) {
  if (!/^\/songs\/[a-f0-9]{40}\.mp3$/.test(path)) return null;
  const { rows } = await query(
    "SELECT total FROM song_parts WHERE path=$1 GROUP BY total HAVING sum(octet_length(audio))=total",
    [path],
  );
  return rows[0];
}
