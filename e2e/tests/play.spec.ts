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
  test.setTimeout(90_000);
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Easy puzzle" })).toBeVisible();
  await page.getByRole("button", { name: "New game" }).click();
  await page.getByRole("menuitem", { name: "Hard" }).click();
  await expect(page.getByRole("heading", { name: "Hard puzzle" })).toBeVisible({
    timeout: 60_000,
  });
});

test("the techniques guide walks through a real example", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Techniques" }).click();
  await expect(page.getByRole("heading", { name: "Solving techniques" })).toBeVisible();
  await page.getByRole("link", { name: "Pointing pair / triple" }).click();
  await expect(page.getByRole("heading", { name: "Pointing pair / triple" })).toBeVisible();
  await expect(page).toHaveURL(/\/techniques\/pointing-candidates$/);
  await page.getByRole("button", { name: "Show me" }).click();
  await expect(page.getByText("See why it works")).toBeVisible();
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
});

test("a puzzle loads from text and stays in the saved games", async ({ page }) => {
  const puzzle =
    "53..7....6..195....98....6.8...6...34..8.3..17...2...6.6....28....419..5....8..79";
  await page.goto("/");
  await expect(page.getByRole("heading", { name: /puzzle/ })).toBeVisible();
  await page.getByRole("button", { name: "Load or export" }).click();
  await page.getByRole("textbox", { name: "Puzzle to load" }).fill(puzzle);
  await page.getByRole("button", { name: "Load", exact: true }).click();
  await expect(page.getByRole("textbox", { name: "This puzzle" })).toHaveValue(puzzle);
  await expect(
    page.getByRole("complementary", { name: "Your games" }).getByRole("listitem"),
  ).toHaveCount(2);
  await page.reload();
  await page.getByRole("button", { name: "Load or export" }).click();
  await expect(page.getByRole("textbox", { name: "This puzzle" })).toHaveValue(puzzle);
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
});

test("the site switches to French, hints included", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: /puzzle/ })).toBeVisible();
  await page.getByRole("button", { name: /Language/ }).click();
  await page.getByRole("menuitem", { name: "Français" }).click();
  await expect(page).toHaveURL(/\/fr$/);
  await expect(page.getByRole("button", { name: "Nouvelle partie" })).toBeVisible();
  await page.getByRole("gridcell").first().click();
  await page.getByRole("button", { name: "Apprends-moi" }).click();
  await page.getByRole("button", { name: "Montre-moi" }).click();
  await expect(page.getByText("Où regarder")).toBeVisible();
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
});
