// Public calendar snapshot from github.com/users/MuhammadUsmanGM/contributions
// with from=2026-01-01 and to=2026-12-31. Levels follow GitHub's own buckets.
import days from "./github-2026.json";

export const colors = ["#35353a", "#754313", "#b76a08", "#f79c05", "#ffcf62"];
const offset = new Date(days[0].date).getUTCDay();
export const calendar = days.map(({ date, count, level }, index) => ({
  date,
  count,
  color: colors[level],
  week: Math.floor((index + offset) / 7),
  row: (index + offset) % 7,
}));

let run = 0;
export const stats = { total: 0, active: 0, longest: 0 };
for (const day of days) {
  stats.total += day.count;
  if (day.count) stats.active++;
  run = day.count ? run + 1 : 0;
  stats.longest = Math.max(stats.longest, run);
}
