import weeklyDeals from "./data/weekly-deals.json" with { type: "json" };
import { sum } from "./metrics.js";
import { shift, reportingWeekStart } from "./calendar.js";
export { shift, reportingWeekStart, latestCompleteWeek } from "./calendar.js";
export function monday(date) {
  return shift(date, -((new Date(date + "T12:00:00Z").getUTCDay() + 6) % 7));
}
export function weeks(data) {
  const result = [];
  for (
    let d = reportingWeekStart(data.coverage.leadsFrom);
    d <= data.snapshot;
    d = shift(d, 7)
  )
    result.push(d);
  return result.reverse();
}
export function change(current, previous) {
  if (current == null || previous == null) return null;
  return {
    absolute: current - previous,
    percent:
      previous === 0 ? null : ((current - previous) / Math.abs(previous)) * 100,
  };
}
export function channelCounts(data, from, through, category = "all") {
  if (!data.coverage.outgoingFrom || from < data.coverage.outgoingFrom || through > data.coverage.outgoingThrough || through < from) return null;
  const count = rows => sum(rows.filter(row => row.date >= from && row.date <= through)
    .flatMap(row => row.items.filter(item => category === "all" || item.name === category).map(item => item.count)));
  const outgoing = count(data.outgoingLeads ?? []);
  return { incoming: count(data.leads) - outgoing, outgoing };
}
// Each metric uses its own source cutoff; the comparison has the same number of calendar days.
export function weeklyMetric(data, start, metric, group = "all") {
  const dealWeek = metric === "leads" && group === "all";
  const breakdownFor = (week, through) => dealWeek && through === shift(week, 6) && through <= data.snapshot ? weeklyDeals[week] : undefined;
  const weekEnd = shift(start, 6);
  const breakdown = breakdownFor(start, weekEnd);
  const coverage = breakdown ? weekEnd :
    metric === "leads"
      ? data.coverage.leadsThrough
      : data.coverage[metric + "Through"];
  const end = [shift(start, 6), coverage, data.snapshot].sort()[0];
  const previousStart = shift(start, -7),
    previousEnd = shift(end, -7);
  const value = (from, through) => {
    if (through < from) return null;
    const manual = breakdownFor(from, through);
    if (manual) return manual.total;
    if (metric === "leads" && group === "registers" && through === shift(from, 6) && weeklyDeals[from]?.directions["РегОтоп"] != null) return weeklyDeals[from].directions["РегОтоп"];
    const rows = (metric === "leads" ? data.leads : data.daily[metric]).filter(
      (r) => r.date >= from && r.date <= through,
    );
    const vals = rows.flatMap((r) =>
      metric === "leads"
        ? r.items
            .filter(
              (i) =>
                group === "all" ||
                i.name === (group === "registers" ? "Реготоп" : "Блины"),
            )
            .map((i) => i.count)
        : group === "all"
          ? [r.amount]
          : [r.values[group === "registers" ? 0 : 6]],
    );
    return vals.some((v) => v != null)
      ? Math.round(sum(vals) * 100) / 100
      : null;
  };
  const current = value(start, end),
    previous = value(previousStart, previousEnd);
  const channels = breakdown ?? (dealWeek ? channelCounts(data, start, end) : null);
  return {
    ...(channels ? { breakdown: channels } : {}),
    current,
    previous,
    end,
    previousStart,
    previousEnd,
    partial: end < shift(start, 6),
    delta: change(current, previous),
  };
}

// Period totals are comparable only when both reports cover matching calendar days.
export function outputMetric(periods, start, snapshot) {
  const end = [shift(start, 6), snapshot].sort()[0];
  const report = periods.find(p => p.start >= start && p.start <= end && p.end === end && p.reportedAt <= snapshot);
  const actualStart = report?.start ?? start;
  const previousStart = shift(actualStart, -7),
    previousEnd = shift(end, -7);
  const value = (from, through) =>
    periods.find(
      (p) => p.start === from && p.end === through && p.reportedAt <= snapshot,
    )?.amount ?? null;
  const current = report?.amount ?? null,
    previous = value(previousStart, previousEnd);
  return {
    current,
    previous,
    end,
    previousStart,
    previousEnd,
    start: actualStart,
    partial: actualStart !== start || end < shift(start, 6),
    delta: change(current, previous),
  };
}

export function overviewMetric(data, periods, week, metric) {
  if (metric === "output" || metric === "shipments") {
    const reports = periods.filter(row => row.reportedAt <= data.snapshot);
    const report = reports.find(row => row.overviewWeek === week);
    if (report) {
      const field = metric === "output" ? "amount" : "shipments";
      const previousStart = shift(report.start, -7);
      const previousEnd = shift(report.end, -7);
      const previous = reports.find(row => row.start === previousStart && row.end === previousEnd)?.[field] ?? null;
      const current = report[field] ?? null;
      return {
        start: report.start, end: report.end, current, previous,
        previousStart, previousEnd, partial: false, delta: change(current, previous),
      };
    }
  }
  return metric === "output" ? outputMetric(periods, week, data.snapshot) : weeklyMetric(data, week, metric);
}
