import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test("the API and its database are up", async ({ request }) => {
  const response = await request.get("/api/health");
  expect(response.status()).toBe(204);
});

test("the home page loads without errors or CSP violations", async ({ page }) => {
  const errors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/");
  await expect(page.locator("app-root")).not.toBeEmpty();
  expect(errors).toEqual([]);
});

test("the home page has no accessibility violations", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("app-root")).not.toBeEmpty();
  const results = await new AxeBuilder({ page }).analyze();
  expect(results.violations).toEqual([]);
});

test("the site can be installed as an app that updates", async ({ request }) => {
  const manifest = await request.get("/manifest.webmanifest");
  expect(manifest.headers()["content-type"]).toBe("application/manifest+json");
  expect(await manifest.json()).toMatchObject({ name: "Learn Sudoku" });
  // A service worker cached for a year would keep visitors on an old release.
  const worker = await request.get("/ngsw-worker.js");
  expect(worker.headers()["cache-control"]).toBe("no-cache");
});

test("search engines get robots.txt, the sitemap and each page's description", async ({
  page,
  request,
}) => {
  expect(await (await request.get("/robots.txt")).text()).toContain("Sitemap:");
  expect(await (await request.get("/sitemap.xml")).text()).toContain("<urlset");
  await page.goto("/techniques");
  await expect(page).toHaveTitle(/techniques/i);
  await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", /X-Wing/);
});

test("each page arrives already written, for crawlers that don't run JavaScript", async ({
  request,
}) => {
  const html = await (await request.get("/fr/techniques/x-wing")).text();
  expect(html).toContain('<html lang="fr"');
  expect(html).toMatch(/<title>X-Wing[^<]*<\/title>/);
  expect(html).toContain("Comment la repérer");
  expect(html).toContain('hreflang="de" href="https://learn-sudoku.org/de/techniques/x-wing"');
});

test("reloading a page serves it at its own address, without a redirect", async ({ request }) => {
  for (const path of ["/techniques", "/fr", "/fr/techniques/x-wing"]) {
    const response = await request.get(path, { maxRedirects: 0 });
    expect(response.status(), path).toBe(200);
  }
});

test("hidden files are a 404, not the home page", async ({ request }) => {
  test.skip(!process.env["BASE_URL"], "only nginx refuses them, ng serve doesn't");
  for (const path of ["/.env", "/.git/config", "/techniques/.env"]) {
    expect((await request.get(path)).status(), path).toBe(404);
  }
});
