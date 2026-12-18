import pg from "pg";

// Keep JSON as text so large numbers and nullable published snapshots survive.
const tables = {
  invites: "slug,draft,live,modified",
  replies: "slug,phone,name,count,message,updated",
  song_parts: "path,part,total,filename,audio,created_at",
};

export async function copyClients(target, connectionString) {
  const source = new pg.Client({
    connectionString,
    connectionTimeoutMillis: 15000,
  });
  await source.connect();
  try {
    await source.query("BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY");
    await target.query(
      "LOCK TABLE invites,replies,song_parts IN SHARE ROW EXCLUSIVE MODE NOWAIT",
    );
    for (const table of Object.keys(tables)) {
      if ((await target.query("SELECT 1 FROM " + table + " LIMIT 1")).rowCount)
        throw Error("Destination must be empty: " + table);
    }
    for (const [table, columns] of Object.entries(tables)) {
      const names = columns.split(",");
      const select = names
        .map((name) =>
          ["draft", "live", "created_at"].includes(name)
            ? name + "::text AS " + name
            : name,
        )
        .join(",");
      const values = names.map((_, i) => "$" + (i + 1)).join(",");
      await source.query(
        "DECLARE batch CURSOR FOR SELECT " + select + " FROM " + table,
      );
      let count = 0;
      while (true) {
        const { rows } = await source.query(
          "FETCH FORWARD " + (table === "song_parts" ? 2 : 100) + " FROM batch",
        );
        if (!rows.length) break;
        for (const row of rows) {
          await target.query(
            "INSERT INTO " +
              table +
              " (" +
              columns +
              ") VALUES (" +
              values +
              ")",
            names.map((k) => row[k]),
          );
          count++;
        }
      }
      await source.query("CLOSE batch");
      const result = await target.query("SELECT count(*) FROM " + table);
      if (Number(result.rows[0].count) !== count)
        throw Error("Count mismatch: " + table);
      console.log(table, count, "rows verified");
    }
    await source.query("COMMIT");
  } finally {
    await source.end();
  }
}
