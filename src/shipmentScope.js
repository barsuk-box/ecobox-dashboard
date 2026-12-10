import { sum } from "./metrics.js";

const included = name => name.trim().toLowerCase() !== "блины";
const total = values => values.some(v => typeof v === "number")
  ? Math.round(sum(values) * 100) / 100 : null;

export function reportingScope(source) {
  const daily = {};
  for (const key of ["payments", "shipments"]) {
    daily[key] = source.daily[key].map(row => {
      const values = row.values.filter((_, index) => index !== 6);
      return { ...row, values, amount: total(values) };
    }).filter(row => row.amount != null);
  }
  return {
    ...source, daily,
    categories: source.categories.filter(included),
    leads: source.leads.map(row => ({ ...row, items: row.items.filter(i => included(i.name)) })),
    outgoingLeads: (source.outgoingLeads ?? []).map(row => ({ ...row, items: row.items.filter(i => included(i.name)) })),
    monthly: source.monthly.map(month => {
      const items = month.items.filter(i => included(i.name));
      return { ...month, items, payments: total(items.map(i => i.payments)), shipments: total(items.map(i => i.shipments)) };
    }),
  };
}
