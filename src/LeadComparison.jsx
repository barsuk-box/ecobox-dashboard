import React from "react";
import { compareDirections } from "./leadComparison.js";
import { money, integer } from "./metrics.js";
const date = s => new Date(s+"T12:00:00").toLocaleDateString("ru-RU");
function ChannelTable({ metric, format }) {
  const { currentChannels: current, previousChannels: previous } = metric;
  if (!current && !previous) return null;
  const includesUnknown = current?.includesUnknown || previous?.includesUnknown;
  return <table className="direction-channels" aria-label={metric.key === "count" ? "Количество по каналам" : "Суммы по каналам"}>
    <thead><tr><th>Канал</th><th>Выбрано</th><th>Ранее</th></tr></thead>
    <tbody>
      <tr><th scope="row">{includesUnknown ? "Входящие*" : "Входящие"}</th>
        <td>{format(current?.incoming)}</td><td>{format(previous?.incoming)}</td></tr>
      <tr><th scope="row">Исходящие</th>
        <td>{format(current?.outgoing)}</td><td>{format(previous?.outgoing)}</td></tr>
    </tbody>
  </table>;
}

export default function LeadComparison({ data, week, category }) {
  const comparison = compareDirections(data, week, category);
  return <section aria-label="Сравнение заявок по направлениям">
    <h3>Заявки по направлениям</h3>
    <p>{date(week)} — {date(comparison.end)} против {date(comparison.previousStart)} — {date(comparison.previousEnd)}. {week === "2026-12-10" ? "Для сопоставимости обе недели по продуктам показаны по Excel." : "Количество по трём воронкам — из вкладки «ЭКОБОКС»."} Суммы и детализация по отдельным продуктам — из Excel.</p>
    {comparison.rows.some(row => row.metrics[0].currentChannels?.includesUnknown) &&
      <p>* Google объединяет входящие со сделками без указанного канала. В каждой из этих недель по одной такой сделке на все воронки.</p>}
    <div className="lead-comparisons">{comparison.rows.map(row => <article className="lead-direction-card" key={row.name}>
      <h4>{row.name}</h4>
      {row.metrics.map(m => {
        const format = v => v == null ? "—" : m.key === "amount" ? money(v) : integer(v);
        const direction = m.delta == null ? "unknown" : m.delta > 0 ? "up" : m.delta < 0 ? "down" : "flat";
        return <div className="lead-comparison-metric" key={m.key}>
          <span>{m.key === "count" ? "Количество" : "Сумма"} · {m.source}</span>
          <strong>{format(m.current)}</strong><small>Предыдущая: {format(m.previous)}</small>
          <ChannelTable metric={m} format={format} />
          <b className={`lead-change ${direction}`}>{m.delta == null ? "Нет данных для сравнения" : `${m.delta > 0 ? "Рост +" : m.delta < 0 ? "Снижение " : "Без изменений "}${format(m.delta)}`}</b>
          <small>{m.percent == null ? (m.previous === 0 ? "Процент не рассчитан: база равна нулю" : "") : `${m.percent > 0 ? "+" : ""}${Math.round(m.percent)}%`}</small>
        </div>;
      })}
    </article>)}</div>
  </section>;
}
