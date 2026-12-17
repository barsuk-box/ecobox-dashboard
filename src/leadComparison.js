import { channelCounts, shift } from "./weekly.js";
import crmWeeks from "./data/weekly-deals.json" with { type: "json" };

const funnels = {
  "Реготоп": "РегОтоп",
  "Контрактное производство": "Контрактное производство LaserProf",
  "Готовые изделия": "Готовые изделия",
};

export function crmWeekCount(week, category) {
  return category === "all" ? week?.total : week?.directions[funnels[category]];
}

export function directionChannels(data, name, from, through, crm) {
  const outgoing = crm?.outgoingByDirection?.[funnels[name]];
  if (outgoing != null) {
    return {incoming: crmWeekCount(crm, name) - outgoing, outgoing, includesUnknown: !!crm.unclassified};
  }
  if (crmWeekCount(crm, name) != null) return null;
  return channelCounts(data, from, through, name);
}

function amountChannels(data, name, from, through, amount) {
  if (amount == null || !data.coverage.outgoingFrom || from < data.coverage.outgoingFrom ||
      through > data.coverage.outgoingThrough) return null;
  const items = data.outgoingLeads.filter(row => row.date >= from && row.date <= through)
    .flatMap(row => row.items.filter(item => item.name === name));
  if (items.some(item => item.count > 0 && item.amount == null)) return null;
  const outgoing = items.reduce((sum, item) => sum + (item.amount ?? 0), 0);
  return {incoming: amount - outgoing, outgoing};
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
      const channels = (from, through, value, week) => {
        if (value == null) return null;
        return key === "amount"
          ? amountChannels(data, name, from, through, value)
          : directionChannels(data, name, from, through, google ? week : null);
      };
      const currentChannels = channels(start, end, current, crm);
      const previousChannels = channels(previousStart, previousEnd, previous, priorCrm);
      return {key, current, previous, delta, currentChannels, previousChannels, source: google ? "Google" : "Excel",
        percent: delta == null || previous === 0 ? null : delta / Math.abs(previous) * 100};
    });
    return {name, metrics};
  });
  return {end, previousStart, previousEnd, rows};
}
