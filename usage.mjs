// Optional installation counting. No workout fields, personal account or time of day.
export async function onRequest({ request, env }) {
  const db = env.DB;
  const reply = (body, status = 200) =>
    Response.json(body, {
      status,
      headers: { "Cache-Control": "private, no-store" },
    });
  if (!db) return reply({ disabled: true }, 503);
  const method = request.method;
  const now = Date.now(),
    day = (n = 0) => new Date(now - n * 86400000).toISOString().slice(0, 10);
  if (!["GET", "POST", "DELETE"].includes(method)) return reply({}, 405);
  if (method !== "GET") {
    if (
      request.headers.get("x-wellness") !== "1" ||
      (request.headers.has("Origin") &&
        request.headers.get("Origin") !== new URL(request.url).origin)
    )
      return reply({}, 403);
    const id = await request.text();
    if (!/^[a-f0-9]{32}$/.test(id)) return reply({}, 400);
    const digest = await crypto.subtle.digest(
      "SHA-256",
      new TextEncoder().encode(id),
    );
    const hash = Array.from(new Uint8Array(digest), (b) =>
      b.toString(16).padStart(2, "0"),
    ).join("");
    if (method === "DELETE")
      await db.prepare("DELETE FROM visits WHERE device=?").bind(hash).run();
    else
      await db
        .prepare("INSERT OR IGNORE INTO visits(device,day) VALUES (?,?)")
        .bind(hash, day())
        .run();
  }
  await db.prepare("DELETE FROM visits WHERE day < ?").bind(day(27)).run();
  if (method !== "GET") return reply({ saved: true });
  const q = await db
    .prepare(
      `SELECT COUNT(*) AS active, COALESCE(SUM(n),0) AS days,
 COALESCE(SUM(n>1),0) AS "returning", COALESCE(SUM(seven),0) AS weekly
 FROM (SELECT COUNT(*) n, MAX(day>=?) seven FROM visits WHERE day BETWEEN ? AND ? GROUP BY device)`,
    )
    .bind(day(6), day(27), day())
    .first();
  const { results } = await db
    .prepare(
      "SELECT day, COUNT(*) AS n FROM visits WHERE day BETWEEN ? AND ? GROUP BY day ORDER BY day",
    )
    .bind(day(27), day())
    .all();
  return reply({ ...q, from: day(27), to: day(), daily: results });
}
