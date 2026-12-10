import React, { useState } from "react";
import history from "./data/history.json";
import "./history.css";
const months = [
  "Январь",
  "Февраль",
  "Март",
  "Апрель",
  "Май",
  "Июнь",
  "Июль",
  "Август",
  "Сентябрь",
  "Октябрь",
  "Ноябрь",
  "Декабрь",
];
const palette = ["#8d9cae", "#9c88ff", "#22bfa1"];
const format = (v, count = false) =>
  v == null
    ? "—"
    : new Intl.NumberFormat("ru-RU", {
        maximumFractionDigits: 0,
      }).format(v) + (count ? "" : " ₽");
export function total(values, end) {
  return values.slice(0, end).some((v) => v == null)
    ? null
    : values.slice(0, end).reduce((a, b) => a + b, 0);
}
function Comparison({
  series,
  end,
  count = false,
  completeThrough = history.completedMonths,
  supplement,
}) {
  const max = Math.max(
    1,
    ...series.flatMap((s) => s.values.slice(0, end).filter((v) => v != null)),
    ...(supplement?.values.slice(0,end).filter(v => v != null) ?? []),
  );
  return (
    <>
      <div className="history-cards">
        {series.map((s, i) => {
          const value = end === 12 && s.year === 2026 && s.partialYear ? null : end === 12 && s.annual != null ? s.annual : total(s.values, end),
            previous = i ? (end === 12 ? series[i - 1].annual : null) ?? total(series[i - 1].values, end) : null;
          return (
            <article key={s.year} style={{ "--year-color": palette[i] }}>
              <span>{s.year}</span>
              <strong>{format(value, count)}</strong>
              <small>
                {previous > 0 && value != null && (s.year !== 2026 || end <= completeThrough)
                  ? `${value >= previous ? "+" : ""}${((value / previous - 1) * 100).toFixed(0)}% к ${s.year - 1} году`
                  : "Январь — " + months[end - 1].toLowerCase()}
              </small>
            </article>
          );
        })}
      </div>
      <div className="history-legend">
        {series.map((s, i) => (
          <span key={s.year}>
            <i style={{ background: palette[i] }} />
            {s.year}
          </span>
        ))}
        {supplement && <span><i style={{background:"#cd8545"}}/>{supplement.label}</span>}
      </div>
      <div
        className="history-chart"
        role="img"
        aria-label="Динамика по месяцам; точные значения приведены в таблице ниже"
      >
        {months.slice(0, end).map((m, j) => (
          <div className="history-month" key={m}>
            <div className="history-bars">
              {series.map((s, i) => (
                <div
                  key={s.year}
                  title={`${m} ${s.year}: ${format(s.values[j], count)}`}
                  style={{
                    height: `${s.values[j] == null ? 0 : Math.max(1, (s.values[j] / max) * 100)}%`,
                    background: palette[i],
                  }}
                />
              ))}
              {supplement?.values[j] != null && <div title={supplement.label + " · " + format(supplement.values[j])} style={{background:"#cd8545",height:(supplement.values[j]/max*100)+"%"}} />}
            </div>
            <span>{m.slice(0, 3)}</span>
          </div>
        ))}
      </div>
      <div className="history-table">
        <table>
          <thead>
            <tr>
              <th>Месяц</th>
              {series.map((s) => (
                <th key={s.year}>{s.year}</th>
              ))}
              {supplement && <th>{supplement.label}</th>}
              {series.length === 3 && <th>2026 / 2025</th>}
            </tr>
          </thead>
          <tbody>
            {months.map((m, j) => (
              <tr key={m} className={j >= end ? "history-muted" : ""}>
                <th>{m}</th>
                {series.map((s) => (
                  <td key={s.year}>{format(s.values[j], count)}</td>
                ))}
                {supplement && <td>{format(supplement.values[j])}</td>}
                {series.length === 3 && <td>
                  {j < completeThrough &&
                  series[2].values[j] != null &&
                  series[1].values[j] > 0
                    ? `${((series[2].values[j] / series[1].values[j] - 1) * 100).toFixed(0)}%`
                    : "—"}
                </td>}
              </tr>
            ))}
          </tbody>
          {series.some(s => s.annual != null) && <tfoot><tr>
            <th>Итого за год</th>
            {series.map(s => <td key={s.year}>{format(s.annual)}</td>)}
            <td>—</td>
          </tr></tfoot>}
        </table>
      </div>
    </>
  );
}
export default function History({ data }) {
  const [end, setEnd] = useState(11),
    [metric, setMetric] = useState("amount");
  const labels = {
    amount: "Сумма по отчёту",
    requests: "Заявки",
    pipeline: "Сумма в воронке",
  };
  const activityCutoff = history.registersActivityCompletedMonths;
  const general = data.monthly.map(({month}, index) => {
    if (index < activityCutoff) return {};
    const items = data.leads.filter(row => row.date.startsWith(month))
      .flatMap(row => row.items.filter(item => item.name === "Реготоп"));
    const sum = key => {
      const values = items.map(item => item[key]).filter(value => value != null);
      return values.length ? values.reduce((a,b) => a+b, 0) : null;
    };
    return {requests: sum("count"), amount: sum("amount")};
  });
  return (
    <div className="history">
      <div className="history-toolbar">
        <div>
          <h2>Три года в сравнении</h2>
          <p>
            Поступления по ноябрь 2026 · регистры по историческим отчётам
          </p>
        </div>
        <label>
          Общий период
          <select
            aria-label="Период сравнения"
            value={end}
            onChange={(e) => setEnd(Number(e.target.value))}
          >
            {months.map((m, i) => (
              <option value={i + 1} key={m}>
                {i === 0 ? "Январь" : `Январь — ${m.toLowerCase()}`}
              </option>
            ))}
          </select>
        </label>
      </div>
      <section className="panel history-section">
        <div className="history-heading">
          <div>
            <span className="eyebrow">01 / ПОСТУПЛЕНИЯ</span>
            <h2>Поступления за 2024–2026 годы</h2>
            <p>
              Без направления «Блины». За 2026 год учтены поступления по 10 декабря (декабрь неполный).
            </p>
          </div>
        </div>
        <Comparison
          series={[
            ...history.receipts.filter(s => s.year < 2026).map(s => ({year: s.year, values: s.months, annual: s.reportedTotal})),
            {year: 2026, partialYear: true, values: data.monthly.map(m => m.payments)},
          ]}
          completeThrough={11}
          end={end}
        />

      </section>
      <section className="panel history-section">
        <div className="history-heading">
          <div>
            <span className="eyebrow">02 / РЕГИСТРЫ</span>
            <h2>РегОтоп · динамика по годам</h2>
            <p>
              За октябрь и ноябрь показаны поступления по направлению «Регистры» из реестра оплат.
            </p>
          </div>
          <label>
            Показатель
            <select
              aria-label="Показатель РегОтоп"
              value={metric}
              onChange={(e) => setMetric(e.target.value)}
            >
              {Object.entries(labels).map(([k, v]) => (
                <option value={k} key={k}>
                  {v}
                </option>
              ))}
            </select>
          </label>
        </div>
        <h3>{labels[metric]}</h3>
        {metric === "requests" && <p>До августа включительно — статистика РегОтоп. С сентября — дневные заявки из общего Excel. Декабрь по {data.coverage.leadsThrough.split("-").reverse().join(".")}. Проценты к прошлому году приведены для месяцев с общей методикой.</p>}
        {metric === "pipeline" && <p>Последний месячный отчёт с суммой воронки охватывает август. С сентября доступны суммы новых заявок из Excel, для них добавлена отдельная колонка. Декабрь по {data.coverage.leadsThrough.split("-").reverse().join(".")}.</p>}
        <Comparison
          series={history.registers.map(s => ({
            year: s.year, partialYear: s.year === 2026,
            values: s.months.map((m,i) => m[metric] ?? (s.year === 2026 && metric === "requests" ? general[i]?.requests : null)),
          }))}
          end={end}
          completeThrough={metric === "amount" ? history.completedMonths : activityCutoff}
          count={metric === "requests"}
          supplement={metric === "pipeline" ? {label:"Сумма новых заявок 2026 · Excel", values:general.map(m=>m.amount)} : null}
        />
        <p className="history-footnote">
          «Сумма по отчёту» — показатель из статистики РегОтоп; он не
          объединяется с поступлениями Эко-Бокс. Пустые месяцы обозначены
          прочерком.
        </p>
      </section>
    </div>
  );
}
