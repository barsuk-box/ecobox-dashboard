import React, { useState } from "react";
import report from "./data/marketing-leads.json";
import { integer, money } from "./metrics.js";
import TrendChart from "./TrendChart.jsx";
import "./marketing.css";

const shortDate = date => date.slice(8) + "." + date.slice(5, 7);
const weeks = report.weeks.map(week => ({
  ...week,
  id: week.start,
  short: shortDate(week.start),
  label: shortDate(week.start) + " — " + shortDate(week.end),
}));
const volume = [
  {key: "total", label: "Все лиды", color: "#528bff"},
  {key: "clean", label: "Без спама, тестов и исходящих", color: "#37c9b1"},
  {key: "base", label: "База CPQL", color: "#f1b96a"},
];
const costs = [
  {key: "cpl", label: "CPL", color: "#528bff"},
  {key: "cpql", label: "CPQL", color: "#a995ef"},
];
const groups = [
  ["Состав обращений", [
    ["total", "Всего лидов"], ["spam", "Спам и фрод"], ["tests", "Тестовые"],
    ["outbound", "Исходящие"], ["clean", "Остальные входящие"],
    ["repeat", "Из них повторные"], ["tagged", "Из них с рекламными метками"],
  ]],
  ["Качество лидов", [
    ["qualified", "Качественные в CRM"], ["qualifiedOutbound", "Из них исходящие"],
    ["qualifiedRepeat", "Повторные среди входящих"], ["base", "База CPQL"],
    ["qualifiedTagged", "Из базы CPQL с метками"],
  ]],
  ["Стоимость привлечения", [
    ["cpl", "CPL"], ["tagCost", "Лид с меткой без спама"],
    ["cpql", "CPQL"], ["tagCpql", "CPQL с меткой"],
  ], money],
  ["Расходы с НДС", [
    ["direct", "Яндекс Директ"], ["vk", "VK"], ["spend", "Всего расходов"],
  ], money],
];

export default function MarketingLeads() {
  const [selected, setSelected] = useState(weeks.at(-1).id);
  const [showCosts, setShowCosts] = useState(false);
  const index = weeks.findIndex(week => week.id === selected);
  const week = weeks[index];
  const previous = weeks[index - 1];
  return <section className="weekly marketing" aria-label="Лиды ЭкоБокс">
    <div className="weekly-toolbar">
      <h2>Лиды за {week.label}</h2>
      <div className="segment">
        {["Количество", "Стоимость"].map((label, i) =>
          <button key={label} className={showCosts === Boolean(i) ? "selected" : ""}
            aria-pressed={showCosts === Boolean(i)} onClick={() => setShowCosts(Boolean(i))}>{label}</button>
        )}
      </div>
    </div>
    <div className="weekly-cards">
      {[["total","Все лиды",integer],["base","База CPQL",integer],["cpl","Стоимость лида",money],["cpql","Стоимость качественного лида",money]].map(([key,label,format]) => {
        const change = previous?.[key] == null || week[key] == null ? null : week[key] - previous[key];
        return <article className="panel weekly-card" key={key}>
          <h3>{label}</h3><strong>{week[key] == null ? "—" : format(week[key])}</strong>
          <p>{change == null ? "Нет базы сравнения" : (change > 0 ? "+" : "") + format(change) + " к прошлой неделе"}</p>
        </article>;
      })}
    </div>
    <div className="panel">
      <TrendChart key={String(showCosts)} rows={weeks} selectedId={selected} onSelect={setSelected}
        series={showCosts ? costs : volume} unit={showCosts ? "₽" : "шт."} label="Динамика лидов по неделям" />
      <p className="panel-note">CPL учитывает входящие со спамом и повторами. В базу CPQL входят качественные лиды после исключения повторов, исходящих, тестов, спама и дублей.</p>
    </div>
    <div className="weekly-toolbar"><h2>Сравнение по неделям</h2>
      <span>Весь период · {weeks[0].short} — {shortDate(weeks.at(-1).end)}.2026</span></div>
    <div className="marketing-details">
      {groups.map(([title, rows, format = integer]) =>
        <article className="panel" key={title}>
          <h3>{title}</h3>
          <table aria-label={title}>
            <thead><tr><th>Показатель</th><th>{week.label}</th><th>{previous?.label ?? "Ранее"}</th><th>Весь период</th></tr></thead>
            <tbody>{rows.map(([key, label]) => <tr key={key}>
              <th scope="row">{label}</th>
              {[week, previous, report.total].map((entry,i) => <td key={i}>{entry?.[key] == null ? "—" : format(entry[key])}</td>)}
            </tr>)}</tbody>
          </table>
        </article>
      )}
    </div>
  </section>;
}
