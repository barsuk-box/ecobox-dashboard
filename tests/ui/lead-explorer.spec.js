import { test, expect } from "@playwright/test";

test("week click synchronizes daily direction breakdown", async ({ page }) => {
  await page.goto("");
  await page.getByRole("navigation", { name: "Разделы дашборда" }).getByRole("button", { name: "Новые заявки" }).click();
  await page.getByRole("button", { name: "Выбрать период 22.10.2026 — 28.10.2026", exact: true }).click();
  await expect(page.getByLabel("Неделя для детализации")).toHaveValue("2026-10-22");
  await expect(page.locator(".lead-day")).toHaveCount(7);
  await expect(page.locator(".lead-day").first()).toContainText("22.10.2026");
  await expect(page.locator(".lead-days")).toContainText("Реготоп");
  await page.getByLabel("Неделя для детализации").selectOption("2026-11-26");
  await expect(page.getByRole("button", { name: "Выбрать период 26.11.2026 — 02.12.2026", exact: true })).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".lead-day").last()).toContainText("02.12.2026");
  const comparison = page.getByRole("region", { name: "Сравнение заявок по направлениям" });
  await expect(comparison.locator(".lead-direction-card")).toHaveCount(8);
  const reg = comparison.locator("article").filter({has:page.getByRole("heading",{name:"Реготоп",exact:true})});
  await expect(reg.locator("strong").first()).toHaveText("71");
  await expect(reg).toContainText("Предыдущая: 67");
  await page.getByLabel("Неделя для детализации").selectOption("2026-12-03");
  await expect(reg.locator("strong").first()).toHaveText("79");
  await expect(reg).toContainText("Предыдущая: 71");
  await expect(page.getByText("Входящие: 49 · Исходящие: 50", {exact:true})).toBeVisible();
  await page.setViewportSize({ width: 320, height: 800 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});
