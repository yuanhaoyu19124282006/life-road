import { expect, test } from "@playwright/test";

test("desktop scene, natural forward and reverse scroll, all chapter jumps", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  await page.goto("/lab/card-tunnel");
  await page.evaluate(() => document.fonts.ready);
  await expect(
    page.getByRole("button", { name: "Immersive Journey" }),
  ).toHaveAttribute("aria-pressed", "true");
  await expect(
    page.getByRole("article", { name: "1. The Beginning / 起点", exact: true }),
  ).toBeVisible();
  await page.screenshot({ path: "test-results/screenshots/desktop-start.png" });
  const initial = await page
    .locator(".journey-card")
    .first()
    .evaluate((element) => getComputedStyle(element).transform);
  await page.mouse.wheel(0, 1620);
  await expect(page.locator(".current-number")).toHaveText("02");
  await expect
    .poll(() =>
      page
        .locator(".journey-card")
        .first()
        .evaluate((element) => getComputedStyle(element).transform),
    )
    .not.toBe(initial);
  await page.mouse.wheel(0, -1620);
  await expect(page.locator(".current-number")).toHaveText("01");
  for (let index = 0; index < 6; index++) {
    await page.locator(".chapter-nav button").nth(index).click();
    await expect(page.locator(".current-number")).toHaveText(
      String(index + 1).padStart(2, "0"),
    );
    await expect(
      page.locator(".chapter-nav button").nth(index),
    ).toHaveAttribute("aria-current", "step");
  }
  await expect(
    page.getByRole("progressbar", { name: "旅程总进度" }),
  ).toHaveAttribute("value", "100");
  await page.waitForTimeout(800);
  await page.screenshot({ path: "test-results/screenshots/desktop-final.png" });
  await page.locator(".chapter-nav button").nth(3).click();
  await expect(page.locator(".current-number")).toHaveText("04");
  await page.waitForTimeout(800);
  await page.screenshot({
    path: "test-results/screenshots/desktop-middle.png",
  });
  expect(errors).toEqual([]);
});

test("timeline contains shared content and skip moves keyboard focus", async ({
  page,
}) => {
  await page.goto("/lab/card-tunnel");
  await page.getByRole("button", { name: "跳过动画，阅读全部章节" }).click();
  await expect(page.locator(".timeline h1")).toBeFocused();
  await expect(page.locator(".timeline-list > li")).toHaveCount(6);
  await expect(
    page.getByRole("heading", { name: "AI & Agents AI 与智能体" }),
  ).toBeVisible();
  await expect(page.getByTestId("tunnel")).toHaveCount(0);
  await page.screenshot({
    path: "test-results/screenshots/desktop-timeline.png",
    fullPage: true,
  });
  await page.getByRole("button", { name: "Immersive Journey" }).click();
  await expect(page.getByTestId("tunnel")).toBeVisible();
  await expect(page.locator(".current-number")).toHaveText("01");
});

test("native keyboard scrolling and chapter controls", async ({ page }) => {
  await page.goto("/");
  await page.keyboard.press("PageDown");
  await expect
    .poll(() => page.evaluate(() => window.scrollY))
    .toBeGreaterThan(0);
  await page
    .getByRole("button", { name: "05 AI & Agents AI 与智能体" })
    .focus();
  await page.keyboard.press("Enter");
  await expect(page.locator(".current-number")).toHaveText("05");
  await page.keyboard.press("Home");
  await page.keyboard.press("Control+Home");
  await expect(page.locator(".current-number")).toHaveText("01");
});

test("reduced motion gives all content and responds to preference changes", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/lab/card-tunnel");
  await expect(page.getByTestId("tunnel")).toHaveCount(0);
  await expect(page.locator(".timeline-list > li")).toHaveCount(6);
  await expect(
    page.getByRole("button", { name: "Immersive Journey" }),
  ).toBeDisabled();
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect(page.getByTestId("tunnel")).toBeVisible();
});

test("mobile touch scrolling, readable content and no horizontal overflow", async ({
  browser,
}) => {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    deviceScaleFactor: 1,
  });
  const page = await context.newPage();
  await page.goto("/lab/card-tunnel");
  await page.evaluate(() => document.fonts.ready);
  await expect(page.locator(".timeline-list > li")).toHaveCount(6);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
  await page.screenshot({
    path: "test-results/screenshots/mobile-timeline.png",
    fullPage: true,
  });
  const client = await context.newCDPSession(page);
  await client.send("Input.dispatchTouchEvent", {
    type: "touchStart",
    touchPoints: [{ x: 200, y: 700 }],
  });
  for (const y of [600, 500, 400, 300, 200]) {
    await client.send("Input.dispatchTouchEvent", {
      type: "touchMove",
      touchPoints: [{ x: 200, y }],
    });
  }
  await client.send("Input.dispatchTouchEvent", {
    type: "touchEnd",
    touchPoints: [],
  });
  await expect
    .poll(() => page.evaluate(() => window.scrollY))
    .toBeGreaterThan(100);
  await page
    .getByRole("heading", { name: "What’s Next 未来方向" })
    .scrollIntoViewIfNeeded();
  await expect(
    page.getByRole("heading", { name: "What’s Next 未来方向" }),
  ).toBeInViewport();
  await context.close();
});

test("responsive resizing and small laptop reading bounds", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1024, height: 650 });
  await page.goto("/lab/card-tunnel");
  for (let index = 0; index < 6; index++) {
    await page.locator(".chapter-nav button").nth(index).click();
    const card = page.locator(".journey-card").nth(index);
    await expect
      .poll(() =>
        card.evaluate((element) =>
          Math.abs(
            new DOMMatrixReadOnly(getComputedStyle(element).transform).m43,
          ),
        ),
      )
      .toBeLessThan(0.1);
    const bounds = await card.boundingBox();
    expect(bounds!.x).toBeGreaterThan(0);
    expect(bounds!.x + bounds!.width).toBeLessThanOrEqual(1024);
    expect(bounds!.y).toBeGreaterThan(83);
    expect(bounds!.y + bounds!.height).toBeLessThan(540);
  }
  await page.screenshot({ path: "test-results/screenshots/laptop.png" });
  await page.setViewportSize({ width: 320, height: 700 });
  await expect(page.getByTestId("tunnel")).toHaveCount(0);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
  await page.setViewportSize({ width: 1440, height: 900 });
  await expect(page.getByTestId("tunnel")).toBeVisible();
});

test("unknown route has a usable return link", async ({ page }) => {
  await page.goto("/unknown");
  await expect(
    page.getByRole("heading", { name: "Page not found" }),
  ).toBeVisible();
  await page.getByRole("link", { name: "打开 Career Journey" }).click();
  await expect(page.getByTestId("tunnel")).toBeVisible();
});
