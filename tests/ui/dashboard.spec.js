import { test, expect } from "@playwright/test";
test("weekly view compares periods and shows honest missing-data states", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1050 });
  await page.goto("");
  await page
    .getByRole("navigation", { name: "Разделы дашборда" })
    .getByRole("button", { name: "Недельная динамика" })
    .click();
  await expect(page.getByLabel("Неделя сравнения")).toHaveValue("2026-12-10");
  const deals = page.locator('[data-metric="leads"]');
  await expect(deals.locator("strong")).toHaveText("94");
  await expect(deals.locator(".deal-channels")).toContainText("43");
  await expect(deals.locator(".deal-channels")).toContainText("51");
  const release = page.locator('[data-metric="output"]');
  await expect(release).toContainText("4 621 112");
  await expect(release).toContainText("11 дек. — 17 дек.");
  await expect(release).toContainText("1 578 188");
  await expect(page.locator('[data-metric="shipments"]')).toContainText("2 796 886");
  await expect(page.locator(".expected-projects")).toHaveCount(0);
  await expect(page.locator(".weekly")).toContainText("Каменники");
  const productionHistory = page.getByRole("region", { name: "История остатка производства" });
  await expect(productionHistory).toContainText("9 150 283");
  await expect(productionHistory).toContainText("9 616 000");
  await page.screenshot({
    path: ".private/weekly-desktop.png",
    fullPage: true,
  });
  await page.getByLabel("Неделя сравнения").selectOption("2026-10-01");
  await expect(page.locator(".weekly")).toContainText("РУМС");
  await expect(page.locator('[data-metric="output"]')).toContainText(
    "Нет данных",
  );
  await page.getByRole("button", { name: "Включить светлую тему" }).click();
  await page.screenshot({ path: ".private/weekly-light.png", fullPage: true });
});
test("desktop filters, themes, navigation, search, export and source dialog", async ({
  page,
}) => {
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.setViewportSize({ width: 1440, height: 1050 });
  await page.goto("");
  await expect(
    page.getByRole("heading", { name: "Пульс бизнеса." }),
  ).toBeVisible();
  await expect(page.locator(".chart-layout .panel")).toHaveCount(1);
  await expect(page.locator(".chart-layout")).toContainText("Динамика сделок");
  await expect(page.locator(".bottom-layout")).toHaveCount(0);
  await expect(page.locator(".kpi").first()).toContainText("2 238");
  await expect(page.locator(".snapshot")).toContainText("17.12.2026");
  await expect(page.locator(".coverage-note")).toContainText(
    "30 ноября 2026",
  );
  await expect(page.locator(".coverage-note")).toContainText(
    "Текущий месяц не закрыт",
  );
  await expect(
    page.getByLabel("Период отчёта").locator('option[value="2027-01"]'),
  ).toHaveCount(0);
  await page.getByLabel("Период отчёта").selectOption("2026-10");
  await expect(page.locator(".kpi").first()).toContainText("202 сделок");
  await expect(page.locator(".kpi").first()).toContainText("128,93");
  await expect(page.locator(".kpi").nth(1)).toContainText("7,56");
  await expect(page.locator(".kpi").nth(2)).toContainText("17,72");
  await expect(page.locator(".coverage-note").filter({hasText:"после даты среза"})).toHaveCount(0);
  await page.getByLabel("Период отчёта").selectOption("2026-09");
  await expect(page.locator(".kpi").first()).toContainText("193 сделок");
  await expect(page.locator(".kpi").first()).toContainText("130,5");
  await expect(
    page.getByText("более поздних записей в листе нет", { exact: false }),
  ).toHaveCount(0);
  await expect(page.locator(".kpi").nth(1)).toContainText("12,36");
  await expect(page.locator(".kpi").nth(2)).toContainText("7,8");
  await expect(
    page.getByText("сентябрь неполный", { exact: false }),
  ).toHaveCount(0);
  await page.getByLabel("Период отчёта").selectOption("all");
  await expect(page.locator(".assembly canvas")).toBeVisible();
  await page.getByRole("button", { name: "Пауза 3D" }).click();
  await expect(page.locator(".assembly canvas")).toHaveCount(0);
  await expect(page.locator(".poster")).toBeVisible();
  await page.getByRole("button", { name: "Включить 3D" }).click();
  await expect(page.locator(".assembly canvas")).toBeVisible();
  await page.screenshot({ path: ".private/desktop-dark.png", fullPage: true });
  await page.getByRole("button", { name: "Включить светлую тему" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await page.screenshot({ path: ".private/desktop-light.png", fullPage: true });
  await page.getByLabel("Период отчёта").selectOption("2026-08");
  await expect(page.locator(".kpi").nth(1)).toContainText("17,28");
  await page
    .getByRole("navigation", { name: "Разделы дашборда" })
    .getByRole("button", { name: "Сделки" })
    .click();
  await expect(page.locator(".chart-layout")).toContainText("Направления бизнеса");
  await page
    .locator(".category-select")
    .selectOption("Экобоксы");
  await page.getByLabel("Поиск направления").fill("Экобоксы");
  await expect(page.locator(".responsive-table tbody tr")).toHaveCount(1);
  await page.getByRole("button", { name: "Количество", exact: true }).click();
  await expect(page.locator(".chart-unit")).toContainText("Количество");
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Скачать CSV" }).click();
  expect((await download).suggestedFilename()).toContain("leads-2026-08");
  await page
    .getByRole("navigation", { name: "Разделы дашборда" })
    .getByRole("button", { name: "Воронка продаж" })
    .click();
  await expect(page.getByText("Дополнительно в портфеле")).toBeVisible();
  await expect(page.getByText("Ноябрь 2026", { exact: true })).toBeVisible();
  await expect(page.locator(".kpi").nth(1)).toContainText("21 сделок");
  await expect(page.locator(".kpi").first()).toContainText("156,79");
  const salesTrend = page.locator(".panel").filter({ has: page.getByRole("heading", { name: "Динамика стадий по неделям", exact: true }) });
  await expect(salesTrend.locator(".trends-readout")).toContainText("9 223 586");
  await salesTrend.locator(".trends-picker select").selectOption("2026-10-08");
  await expect(salesTrend.locator(".trends-readout")).toContainText("15 630 000");
  await page.getByRole("button", { name: "Количество сделок", exact: true }).click();
  await expect(salesTrend.locator(".trends-readout")).toContainText("38 сдел.");
  await page.locator(".trends-legend").getByRole("button", { name: "Производство", exact: true }).click();
  await expect(salesTrend.locator(".trends-readout")).not.toContainText("Производство");
  await page.screenshot({ path: ".private/pipeline-trend.png", fullPage: true });
  const navigation = page.getByRole("navigation", { name: "Разделы дашборда" });
  await expect(navigation.getByRole("button", {name:"Денежный поток"})).toHaveCount(0);
  await navigation.getByRole("button", {name:"Взвешенный пайплайн"}).click();
  await expect(page.getByRole("heading", {name:"Прогноз декабря по отчётным неделям"})).toBeVisible();
  await expect(page.locator(".weighted-grid").first()).toContainText("22 539 553");
  await page.getByRole("button", { name: "О данных", exact: true }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await expect(page.getByRole("dialog")).toContainText(
    "Заявки представлены по 16 декабря 2026",
  );
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  expect(errors).toEqual([]);
});
for (const width of [320, 375, 390, 768])
  test(`responsive ${width}px all pages no horizontal overflow`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto("");
    for (const [i, name] of [
      "Недели",
      "Обзор",
      "Сделки",
      "Лиды",
      "Воронка",
      "Прогноз",
      "История",
    ].entries()) {
      if (width <= 760)
        await page
          .getByRole("navigation", { name: "Мобильная навигация" })
          .getByRole("button", { name, exact: true })
          .click();
      else await page.locator(".sidebar nav button").nth(i).click();
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      ).toBe(true);
      if (width <= 760)
        expect(
          await page.evaluate(() => getComputedStyle(document.body).userSelect),
        ).toBe("none");
      if (width === 390) {
        await page.screenshot({
          path: `.private/mobile-${i}.png`,
          fullPage: true,
        });
      }
    }
  });
test("reduced motion retains poster and does not start WebGL", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("");
  await expect(page.locator(".poster")).toBeVisible();
  await expect(page.locator(".assembly canvas")).toHaveCount(0);
});

test("historical receipts and registers compare matching periods", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1050 });
  await page.goto("");
  await page
    .locator(".sidebar nav")
    .getByRole("button", { name: "Статистика 2024–2026" })
    .click();
  await expect(page.getByLabel("Период сравнения")).toHaveValue("11");
  await page.getByLabel("Период сравнения").selectOption("9");
  await expect(page.locator(".history-cards").first()).toContainText(
    "114 064 841",
  );
  await expect(page.locator(".history-cards").nth(1)).toContainText(
    "77 039 262",
  );
  await page.getByLabel("Показатель РегОтоп").selectOption("requests");
  const registers = page.locator(".history-section").last();
  await expect(registers.getByRole("row").filter({hasText:"Сентябрь"}).locator("td").nth(2)).toHaveText("144");
  await expect(registers.getByRole("row").filter({hasText:"Ноябрь"}).locator("td").nth(2)).toHaveText("203");
  await page.getByLabel("Показатель РегОтоп").selectOption("pipeline");
  const october = registers.getByRole("row").filter({hasText:"Октябрь"});
  await expect(october.locator("td").nth(2)).toHaveText("—");
  await expect(october.locator("td").nth(3)).toHaveText("70 447 932 ₽");
  await page.getByLabel("Период сравнения").selectOption("1");
  await expect(page.locator(".history-cards").first()).toContainText(
    "3 599 385",
  );
  await page.getByLabel("Период сравнения").selectOption("8");
  await page.screenshot({ path: ".private/history-dark.png", fullPage: true });
  await page.getByRole("button", { name: "Включить светлую тему" }).click();
  await page.screenshot({ path: ".private/history-light.png", fullPage: true });
});
