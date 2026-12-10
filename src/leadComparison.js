import { shift } from "./weekly.js";
import crmWeeks from "./data/weekly-deals.json" with { type: "json" };

const funnels = {
  "Реготоп": "РегОтоп",
  "Контрактное производство": "Контрактное производство LaserProf",
  "Готовые изделия": "Готовые изделия",
};

export function crmWeekCount(week, category) {
  return category === "all" ? week?.total : week?.directions[funnels[category]];
}

export function compareDirections(data, start, category = "all") {
  const end = [shift(start, 6), data.coverage.leadsThrough].sort()[0];
  const previousStart = shift(start, -7), previousEnd = shift(end, -7);
  const total = (name, from, through, key) => {
    if (through < from || from < data.coverage.leadsFrom) return null;
    const values = data.leads.filter(r => r.date >= from && r.date <= through)
      .flatMap(r => r.items.filter(i => i.name === name).map(i => i[key]))
      .filter(v => typeof v === "number");
    return values.length ? Math.round(values.reduce((a,b) => a+b, 0)*100)/100 : null;
  };
  const crm = end === shift(start, 6) ? crmWeeks[start] : null;
  const priorCrm = previousEnd === shift(previousStart, 6) ? crmWeeks[previousStart] : null;
  const names = [...data.categories];
  if (crmWeekCount(crm, "Готовые изделия") != null) names.push("Готовые изделия");
  const rows = names.filter(name => category === "all" || name === category).map(name => {
    const keys = name === "Готовые изделия" ? ["count"] : ["count", "amount"];
    const metrics = keys.map(key => {
      const google = key === "count" && crmWeekCount(crm, name) != null;
      const current = google ? crmWeekCount(crm, name) : total(name, start, end, key);
      const previous = google ? crmWeekCount(priorCrm, name) ?? null : total(name, previousStart, previousEnd, key);
      const delta = current == null || previous == null ? null : Math.round((current - previous) * 100) / 100;
      return {key, current, previous, delta, source: google ? "Google" : "Excel",
        percent: delta == null || previous === 0 ? null : delta / Math.abs(previous) * 100};
    });
    return {name, metrics};
  });
  return {end, previousStart, previousEnd, rows};
}
