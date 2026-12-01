import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

async function openDashboard(page: import("@playwright/test").Page) {
  await page.goto("/groups/3/dashboard");
  // wait until the data has loaded, which means React is ready to respond
  await expect(page.getByRole("heading", { name: "Summary for this period" })).toBeVisible();
}

test.describe("Dashboard accessibility (NFR-S6-01, US-S6-03)", () => {
  test("has no critical or serious accessibility violations", async ({ page }) => {
    await openDashboard(page);

    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze();

    const serious = results.violations.filter(
      (v) => v.impact === "critical" || v.impact === "serious",
    );

    if (serious.length > 0) {
      console.log(serious.map((v) => `${v.impact}: ${v.id} — ${v.help}`).join("\n"));
    }

    expect(serious).toHaveLength(0);
  });

  test("filters are reached by keyboard in a logical order (AC-S6-03.3)", async ({ page }) => {
    await openDashboard(page);
    await page.getByLabel("Statistic", { exact: true }).focus();

    const reached: string[] = [];
    for (let i = 0; i < 25; i++) {
      const id = await page.evaluate(() => document.activeElement?.id ?? "");
      if (["stat", "from", "to", "apply"].includes(id) && !reached.includes(id)) {
        reached.push(id);
      }
      if (reached.length === 4) break;
      await page.keyboard.press("Tab");
    }

    expect(reached).toEqual(["stat", "from", "to", "apply"]);
  });

  test("shows a text error, not colour alone, for an invalid period (AC-S6-03.2)", async ({ page }) => {
    await openDashboard(page);

    await page.getByLabel("From", { exact: true }).fill("2026-11-09");
    await page.getByLabel("To", { exact: true }).fill("2026-11-01");
    await page.locator("#apply").click();

    await expect(page.getByText("Start date must be before end date")).toBeVisible();
  });
});