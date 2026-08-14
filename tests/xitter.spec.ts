import { expect, test } from "@playwright/test";

test.beforeEach(async ({ request, page }) => {
  const response = await request.post("/api/auth/demo");
  const cookies = await request.storageState();
  await page.context().addCookies(cookies.cookies);
  expect(response.ok()).toBeTruthy();
});

test("home timeline renders and creates a Post", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByText("For you", { exact: true })).toBeVisible();
  const composer = page.getByLabel("Post text").first();
  if (await composer.isVisible()) {
    const text = `Playwright Post ${Date.now()}`;
    await composer.fill(text);
    await page.getByRole("button", { name: "Post", exact: true }).first().click();
    await expect(page.getByText(text)).toBeVisible();
  }
});

test("profile and Post detail navigate", async ({ page }) => {
  await page.goto("/mayac");
  await expect(page.getByText("Maya Chen", { exact: true }).first()).toBeVisible();
  await page.goto("/mayac/status/189100000000000002");
  await expect(page.getByText("Caught the last light over the water.", { exact: false })).toBeVisible();
});

test("core navigation surfaces work", async ({ page }) => {
  for (const path of ["/explore", "/notifications", "/messages", "/i/bookmarks", "/communities", "/settings"]) {
    await page.goto(path);
    await expect(page.locator("body")).not.toContainText("Application error");
  }
});
