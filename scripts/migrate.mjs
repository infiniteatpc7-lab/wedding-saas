import pg from "pg";
import { existsSync, readFileSync } from "node:fs";
if (!process.env.DATABASE_URL) throw Error("Set DATABASE_URL before migration");
const client = new pg.Client({
  connectionString: process.env.DATABASE_URL,
  connectionTimeoutMillis: 15000,
});
await client.connect();
try {
  await client.query("BEGIN");
  await client.query(
    readFileSync(new URL("./schema.sql", import.meta.url), "utf8"),
  );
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
