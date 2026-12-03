export function shift(date, days) {
  const d = new Date(date + "T12:00:00Z");
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}
export function reportingWeekStart(date) {
  return shift(date, -((new Date(date + "T12:00:00Z").getUTCDay() + 3) % 7));
}
export function latestCompleteWeek(date) {
  return reportingWeekStart(shift(date, -6));
}
