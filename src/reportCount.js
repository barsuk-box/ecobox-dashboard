import { leadRows, leadStats } from "./metrics.js";

// Approved monthly totals have no daily or product allocation.
const confirmedCounts = { "2026-10": 175 };

export function reportCount(data, month, category, rawCount) {
  if (category !== "all") return rawCount;
  if (month !== "all") return confirmedCounts[month] ?? rawCount;
  return Object.entries(confirmedCounts).reduce((total, [period, confirmed]) => {
    const rows = leadRows(data, period);
    return rows.length ? total + confirmed - leadStats(rows).count : total;
  }, rawCount);
}
