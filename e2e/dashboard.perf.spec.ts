import { test, expect } from "@playwright/test";

const BUDGET_MS = 5000;

test.describe("NFR-S6-02 dashboard performance", () => {
  test("dashboard renders within the 5 second budget", async ({ page }) => {
    const start = Date.now();

    await page.goto("/groups/3/dashboard");
    await expect(
      page.getByRole("heading", { name: "Summary for this period" }),
    ).toBeVisible();

    const elapsed = Date.now() - start;
    console.log(`Dashboard first render: ${elapsed} ms (budget ${BUDGET_MS} ms)`);
    expect(elapsed).toBeLessThan(BUDGET_MS);
  });

  test("changing the time period re-renders within the budget", async ({ page }) => {
    await page.goto("/groups/3/dashboard");
    await expect(
      page.getByRole("heading", { name: "Summary for this period" }),
    ).toBeVisible();

    await page.getByLabel("From", { exact: true }).fill("2026-11-01");
    await page.getByLabel("To", { exact: true }).fill("2026-11-07");

    const start = Date.now();
    await page.locator("#apply").click();
    await expect(page.locator("#apply")).toBeEnabled();
    const elapsed = Date.now() - start;

    console.log(`Period change re-render: ${elapsed} ms (budget ${BUDGET_MS} ms)`);
    expect(elapsed).toBeLessThan(BUDGET_MS);
  });
});