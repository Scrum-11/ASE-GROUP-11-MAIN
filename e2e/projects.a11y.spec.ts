import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test.describe("S3 & S4 Pages WCAG 2.2 AA Accessibility", () => {
    test("UI-S4-01: /projects has no WCAG 2.2 AA violations", async ({ page }) => {
        await page.route("**/api/projects", async (route) => {
            await route.fulfill({
                status: 200,
                contentType: "application/json",
                body: JSON.stringify([
                    {
                        ProjectID: 1,
                        Title: "Software Engineering Project",
                        Description: "Group software development module",
                        ModuleLeaderID: 1,
                        CreatedAt: "2026-03-01T10:00:00Z"
                    }
                ])
            });
        });

        await page.goto("/projects");
        await expect(page.getByRole("heading", { name: "My Projects" })).toBeVisible();
        await expect(page.getByText("Software Engineering Project")).toBeVisible();

        const results = await new AxeBuilder({ page })
            .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
            .analyze();

        expect(results.violations).toEqual([]);
    });

    test("UI-S4-02: /projects/new has no WCAG 2.2 AA violations", async ({ page }) => {
        await page.goto("/projects/new");
        await expect(page.getByRole("heading", { name: "New Project" })).toBeVisible();

        const results = await new AxeBuilder({ page })
            .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
            .analyze();

        expect(results.violations).toEqual([]);
    });

    test("UI-S3-01: /projects/1 has no WCAG 2.2 AA violations", async ({ page }) => {
        await page.route("**/api/projects/1", async (route) => {
            await route.fulfill({
                status: 200,
                contentType: "application/json",
                body: JSON.stringify({
                    ProjectID: 1,
                    Title: "Software Engineering Project",
                    Description: "Group setup",
                    ModuleLeaderID: 1,
                    CreatedAt: "2026-03-01T10:00:00Z"
                })
            });
        });

        await page.route("**/api/projects/1/people", async (route) => {
            await route.fulfill({
                status: 200,
                contentType: "application/json",
                body: JSON.stringify({
                    students: [{ UserID: 5, FirstName: "Liam", LastName: "Carter" }],
                    lecturers: [{ UserID: 3, FirstName: "Sarah", LastName: "Jenkins" }]
                })
            });
        });

        await page.route("**/api/projects/1/groups", async (route) => {
            await route.fulfill({
                status: 200,
                contentType: "application/json",
                body: JSON.stringify([
                    {
                        GroupID: 10,
                        ProjectID: 1,
                        GroupName: "Team Nova",
                        SupervisorID: 3
                    }
                ])
            });
        });

        await page.route("**/api/groups/10/members", async (route) => {
            await route.fulfill({
                status: 200,
                contentType: "application/json",
                body: JSON.stringify([
                    { UserID: 5, FirstName: "Liam", LastName: "Carter" }
                ])
            });
        });

        await page.goto("/projects/1");
        await expect(page.getByRole("heading", { name: "Team Nova" })).toBeVisible();

        const results = await new AxeBuilder({ page })
            .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
            .analyze();

        expect(results.violations).toEqual([]);
    });

    test("UI-S3-02: /my-group has no WCAG 2.2 AA violations", async ({ page }) => {
        await page.route("**/api/my-groups", async (route) => {
            await route.fulfill({
                status: 200,
                contentType: "application/json",
                body: JSON.stringify([
                    {
                        GroupID: 10,
                        GroupName: "Team Nova",
                        ProjectID: 1,
                        Title: "Software Engineering Project",
                        FirstName: "Sarah",
                        LastName: "Jenkins",
                        members: [{ UserID: 5, FirstName: "Liam", LastName: "Carter" }],
                        links: [
                            {
                                LinkID: 1,
                                GroupID: 10,
                                Platform: "GitHub",
                                URL: "https://github.com/team-11/engagetrack",
                                UpdatedAt: "2026-03-02T09:00:00Z"
                            }
                        ]
                    }
                ])
            });
        });

        await page.goto("/my-group");
        await expect(page.getByRole("heading", { name: "Team Nova" })).toBeVisible();

        const results = await new AxeBuilder({ page })
            .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
            .analyze();

        expect(results.violations).toEqual([]);
    });
});