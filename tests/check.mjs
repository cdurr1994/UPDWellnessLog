import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { readFileSync, readdirSync } from "node:fs";
import { onRequest } from "../usage.mjs";
import {
  machines,
  movements,
  build,
  move,
  convert,
  volume,
  groups,
  rules,
  findExercises,
  muscleRegions,
} from "../public/training.js";
import { gear } from "../public/gear.js";
assert.equal(new Set(movements.map((x) => x.key)).size, movements.length);
for (const m of machines) {
  assert(!gear(m.id).includes("undefined"));
  for (const f of ["Full body", ...groups]) {
    const p = build([m.id], f, 8, 2);
    assert(
      p.every(
        (x) =>
          x.id === m.id &&
          rules[x.mode] &&
          (f === "Full body" || x.group === f),
      ),
    );
    assert.equal(
      p.length,
      Math.min(
        8,
        m.items.filter((x) => x.builder && (f === "Full body" || x.group === f))
          .length,
      ),
    );
  }
}
assert(movements.length >= 459);
assert(
  movements.every(
    (x) => x.steps.length && rules[x.mode] && /^[a-z0-9_-]+$/i.test(x.key),
  ),
);
const coveredMuscles = muscleRegions.flatMap(([, names]) => names);
assert(movements.every((x) => coveredMuscles.includes(x.muscle)));
const curls = findExercises({
  query: "curl",
  equipment: "dumbbell",
  muscles: ["Biceps"],
});
assert(
  curls.length > 4 &&
    curls.every((x) => x.id === "dumbbell" && x.muscle === "Biceps"),
);
// A gym setup limits an existing exercise filter by equipment, including an empty list.
const homeGym = findExercises({
  availableEquipment: ["body", "dumbbell"],
  muscles: ["Biceps"],
});
assert(
  homeGym.length > 0 &&
    homeGym.every(
      (x) => ["body", "dumbbell"].includes(x.id) && x.muscle === "Biceps",
    ),
);
assert.equal(
  findExercises({ availableEquipment: ["body"], equipment: "dumbbell" }).length,
  0,
);
assert.equal(findExercises({ availableEquipment: [] }).length, 0);
assert.equal(move("curl").mode, "pair");
assert.equal(move("walk").mode, "cardio");
assert(
  findExercises({ query: "BENCH press", muscles: ["Chest", "Triceps"] })
    .length > 0,
);
assert.equal(findExercises({ query: "unlikely search word 5236" }).length, 0);
assert.equal(volume(move("curl"), { n: 10, w: 20, u: "lb" }, "lb"), 400);
assert.equal(volume(move("goblet"), { n: 10, w: 20, u: "lb" }, "lb"), 200);
assert.equal(volume(move("dbrow"), { n: 8, w: 20, u: "lb" }, "lb"), 320);
assert(Math.abs(convert(convert(20, "kg", "lb"), "lb", "kg") - 20) < 1e-10);
const db = new DatabaseSync(":memory:");
for (const f of readdirSync("drizzle").filter((f) => f.endsWith(".sql")))
  db.exec(readFileSync("drizzle/" + f, "utf8"));
const env = {
  DB: {
    prepare(sql) {
      const stmt = db.prepare(sql);
      return {
        bind(...args) {
          return {
            run: () => stmt.run(...args),
            first: () => stmt.get(...args),
            all: () => ({ results: stmt.all(...args) }),
          };
        },
      };
    },
  },
};
const request = (method = "GET", body, origin = "https://local.test") =>
  onRequest({
    env,
    request: new Request("https://local.test/api/usage", {
      method,
      body,
      headers: { Origin: origin, "X-Wellness": "1" },
    }),
  });
const summary = async () => await (await request()).json();
const first = "a".repeat(32),
  second = "b".repeat(32);
assert.equal(
  (await request("POST", first, "https://foreign.test")).status,
  403,
);
assert.equal((await request("POST", "bad")).status, 400);
await request("POST", first);
await request("POST", first);
await request("POST", second);
let report = await summary();
assert.equal(report.active, 2);
assert.equal(report.weekly, 2);
assert.equal(report.days, 2);
db.exec(
  "insert into visits select device,date(day,'-10 day') from visits; insert into visits values ('expired',date('now','-60 day'))",
);
report = await summary();
assert.equal(report.days, 4);
assert.equal(report.returning, 2);
assert(!JSON.stringify(report).includes(first));
assert.equal(
  db.prepare("select count(*) as n from visits where device='expired'").get().n,
  0,
);
await request("DELETE", first);
report = await summary();
assert.equal(report.active, 1);
assert.equal(report.days, 2);
assert.equal(
  db.prepare("select length(device) n from visits limit 1").get().n,
  64,
);
console.log(
  "Passing: movement filters, dual weights, conversion, deduplication, scope, retention, aggregate counts and withdrawal.",
);
