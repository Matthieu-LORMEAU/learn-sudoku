import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test("teach me explains a technique, shows it on the grid and applies it", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Easy puzzle" })).toBeVisible();
  const cells = page.getByRole("gridcell");
  await expect(cells).toHaveCount(81);
  await expect(page.getByRole("gridcell", { name: /given$/ }).first()).toBeVisible();
  const filled = () => page.getByRole("gridcell", { name: /: [1-9]/ }).count();
  const before = await filled();

  await page.getByRole("button", { name: "Teach me" }).click();
  await expect(page.getByText("How to spot it")).toBeVisible();
  await page.getByRole("button", { name: "Show me" }).click();
  await expect(page.locator(".placement")).toBeVisible();
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  await page.getByRole("button", { name: "Apply" }).click();
  await expect.poll(filled).toBe(before + 1);

  // Ends showing a hint on the board, for the screenshot.
  await page.getByRole("button", { name: "Teach me" }).click();
  await page.getByRole("button", { name: "Show me" }).click();
  await expect(page.locator(".explanation")).toBeVisible();
});

test("a player fills a cell with the keyboard", async ({ page }) => {
  await page.goto("/");
  const empty = page.getByRole("gridcell", { name: /empty$/ }).first();
  await expect(empty).toBeVisible();
  const where = (await empty.locator(".label").textContent())?.split(":")[0];
  await empty.click();
  await page.keyboard.press("7");
  await expect(page.getByRole("gridcell", { name: `${where}: 7`, exact: true })).toBeVisible();
});

test("a hard puzzle can be started", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Easy puzzle" })).toBeVisible();
  await page.getByRole("radio", { name: "Hard" }).click();
  await page.getByRole("button", { name: "New game" }).click();
  await expect(page.getByRole("heading", { name: "Hard puzzle" })).toBeVisible({
    timeout: 60_000,
  });
});

test("the techniques guide walks through a real example", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Techniques" }).click();
  await expect(page.getByRole("heading", { name: "Solving techniques" })).toBeVisible();
  await page.getByRole("button", { name: "Pointing pair / triple" }).click();
  await page.getByRole("button", { name: "Show me" }).click();
  await expect(page.getByText("See why it works")).toBeVisible();
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
});
