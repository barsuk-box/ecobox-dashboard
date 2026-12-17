import { channelCounts, shift } from "./weekly.js";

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
  const names = data.categories;
  const rows = names.filter(name => category === "all" || name === category).map(name => {
    const metrics = ["count", "amount"].map(key => {
      const current = total(name, start, end, key);
      const previous = total(name, previousStart, previousEnd, key);
      const delta = current == null || previous == null ? null : Math.round((current - previous) * 100) / 100;
      const channels = (from, through, value) => {
        if (value == null) return null;
        return key === "amount"
          ? amountChannels(data, name, from, through, value)
          : channelCounts(data, from, through, name);
      };
      const currentChannels = channels(start, end, current);
      const previousChannels = channels(previousStart, previousEnd, previous);
      return {key, current, previous, delta, currentChannels, previousChannels, source: "Excel",
        percent: delta == null || previous === 0 ? null : delta / Math.abs(previous) * 100};
    });
    return {name, metrics};
  });
  return {end, previousStart, previousEnd, rows};
}
