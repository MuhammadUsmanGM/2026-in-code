import { readFileSync, writeFileSync } from "node:fs";
import assert from "node:assert/strict";
const path = (file) => new URL(file, import.meta.url);
const days = JSON.parse(readFileSync(path("../app/github-2026.json"), "utf8"));
assert.equal(days.length, 365);
days.forEach(({ date, count }, i) => {
  assert.equal(
    date,
    new Date(Date.UTC(2026, 0, i + 1)).toISOString().slice(0, 10),
  );
  assert(Number.isInteger(count) && count >= 0);
});
if (!process.argv[2]) {
  const sql = readFileSync(path("archive.sql"), "utf8");
  console.log(sql.replace("{{counts}}", days.map((d) => d.count).join(",")));
} else {
  const [header, ...rows] = readFileSync(process.argv[2], "utf8")
    .trim()
    .split(/\r?\n/);
  assert.equal(header, "M,TOTAL,ACTIVE,WEEKEND,PEAK,PEAK_DAY,NOTES");
  assert.equal(rows.length, 12);
  const result = rows.map((row, i) => {
    const [m, total, active, weekend, peak, date, notes] = row.split(",");
    assert.equal(+m, i + 1);
    const month = days.filter((d) => +d.date.slice(5, 7) === +m);
    const sum = (list) => list.reduce((acc, d) => acc + d.count, 0);
    assert.equal(+total, sum(month));
    assert.equal(+active, month.filter((d) => d.count).length);
    assert.equal(
      +weekend,
      sum(month.filter((d) => [0, 6].includes(new Date(d.date).getUTCDay()))),
    );
    assert.equal(+peak, Math.max(...month.map((d) => d.count)));
    assert.equal(date, month.find((d) => d.count === +peak).date);
    const events = notes
      ? notes.split(" | ").map((note) => {
          const match = /^(?:(\d{2}) )?(repo|DEV|month) (.+)$/.exec(note);
          assert(match);
          return { day: match[1] || null, kind: match[2], title: match[3] };
        })
      : [];
    return {
      month: new Date(date).toLocaleString("en-US", {
        month: "long",
        timeZone: "UTC",
      }),
      total: +total,
      active: +active,
      weekend: +weekend,
      peak: +peak,
      date,
      events,
    };
  });
  assert.equal(result.flatMap((r) => r.events).length, 12);
  writeFileSync(
    path("../app/snowflake.json"),
    JSON.stringify(result, null, 2) + "\n",
  );
  console.log("Verified 365 contribution days, 12 months and 12 milestones.");
}
