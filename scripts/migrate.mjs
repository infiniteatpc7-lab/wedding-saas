import pg from "pg";
import { createHash } from "node:crypto";
import { copyClients } from "./copy-clients.mjs";
import { existsSync, readdirSync, readFileSync } from "node:fs";
if (!process.env.DATABASE_URL) throw Error("Set DATABASE_URL before migration");
const copy = process.argv.includes("--copy");
if (
  copy &&
  (!process.env.TARGET_DATABASE_URL || process.argv.includes("--sqlite"))
)
  throw Error(
    "Set TARGET_DATABASE_URL and run db:copy separately from --sqlite",
  );
const client = new pg.Client({
  connectionString: copy
    ? process.env.TARGET_DATABASE_URL
    : process.env.DATABASE_URL,
  connectionTimeoutMillis: 15000,
});
await client.connect();
try {
  await client.query("BEGIN");
  await client.query("SELECT pg_advisory_xact_lock(94427812)");
  await client.query(`CREATE TABLE IF NOT EXISTS wedding_migrations (
    filename text PRIMARY KEY, checksum text NOT NULL,
    applied_at timestamptz NOT NULL DEFAULT now()
  )`);
  const folder = new URL("./migrations/", import.meta.url);
  const files = readdirSync(folder)
    .filter((f) => f.endsWith(".sql"))
    .sort();
  const { rows } = await client.query(
    'SELECT filename, checksum FROM wedding_migrations ORDER BY filename COLLATE "C"',
  );
  if (!files.length || rows.length > files.length)
    throw Error("Missing migrations");
  for (const [i, file] of files.entries()) {
    if (
      !/^\d{4}_[a-z0-9_]+\.sql$/.test(file) ||
      files[i - 1]?.slice(0, 4) === file.slice(0, 4)
    )
      throw Error("Invalid or repeated migration number: " + file);
    const sql = readFileSync(new URL(file, folder), "utf8").replaceAll(
      "\r\n",
      "\n",
    );
    const checksum = createHash("sha256").update(sql).digest("hex");
    if (rows[i]) {
      if (rows[i].filename !== file || rows[i].checksum !== checksum)
        throw Error("Migration history differs at " + file);
      continue;
    }
    await client.query(sql);
    await client.query(
      "INSERT INTO wedding_migrations(filename,checksum) VALUES ($1,$2)",
      [file, checksum],
    );
    console.log("Running", file);
  }
  if (copy) await copyClients(client, process.env.DATABASE_URL);
  if (
    process.argv.includes("--sqlite") &&
    existsSync(".data/weddings.sqlite")
  ) {
    const { DatabaseSync } = await import("node:sqlite");
    const source = new DatabaseSync(".data/weddings.sqlite", {
      readOnly: true,
    });
    try {
      source.exec("BEGIN");
      for (const table of ["invites", "replies"]) {
        const rows = source.prepare("SELECT * FROM " + table).all();
        let inserted = 0;
        for (const r of rows) {
          const result =
            table === "invites"
              ? await client.query(
                  "INSERT INTO invites (slug,draft,live,modified) VALUES ($1,$2,$3,$4) ON CONFLICT DO NOTHING",
                  [r.slug, r.draft, r.live, r.modified],
                )
              : await client.query(
                  "INSERT INTO replies (slug,phone,name,count,message,updated) VALUES ($1,$2,$3,$4,$5,$6) ON CONFLICT DO NOTHING",
                  [
                    r.slug,
                    r.phone,
                    r.name,
                    r.count,
                    r.message || "",
                    r.updated,
                  ],
                );
          inserted += result.rowCount;
        }
        console.log(
          table,
          rows.length,
          "source records,",
          inserted,
          "inserted",
        );
      }
    } finally {
      source.close();
    }
  }
  await client.query("COMMIT");
  console.log("Postgres schema ready");
} catch (e) {
  await client.query("ROLLBACK");
  throw e;
} finally {
  await client.end();
}
