import { reportCount } from "./reportCount.js";
import React from "react";
import { leadRows, leadStats, monthStats, money, integer } from "./metrics.js";

export default function NovemberReview({data}) {
  const rows = ["2026-10","2026-11"].map(month => {
    const leads = leadStats(leadRows(data, month));
    return { ...monthStats(data, month), ...leads, count: reportCount(data, month, "all", leads.count) };
  });
  return <section className="panel">
    <h2>Итоги ноября</h2>
    <p>Факт за месяц без направления «Блины»</p>
    <div className="weekly-cards">{[
      ["payments","Поступления"], ["shipments","Отгрузки"], ["count","Новые обращения"], ["amount","Сумма обращений"],
    ].map(([key,label]) => {
      const previous = rows[0][key], current = rows[1][key];
      const delta = Math.round((current / previous - 1) * 100);
      const format = key === "count" ? integer : money;
      return <article className="weekly-card" key={key}><h3>{label}</h3><strong>{format(current)}</strong>
        <p>{delta > 0 ? "+" : ""}{delta}% к октябрю</p><small>Октябрь · {format(previous)}</small></article>;
    })}</div>
  </section>;
}
