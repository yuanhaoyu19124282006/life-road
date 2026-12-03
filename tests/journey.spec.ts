import { expect, test } from "@playwright/test";

async function scrollToProgress(
  page: import("@playwright/test").Page,
  progress: number,
) {
  await page.evaluate(
    (p) =>
      window.scrollTo(
        0,
        p * (document.documentElement.scrollHeight - innerHeight),
      ),
    progress,
  );
  await expect
    .poll(async () =>
      Number(
        await page.getByTestId("scene-state").getAttribute("data-progress"),
      ),
    )
    .toBeCloseTo(progress, 2);
}

test("spatial world, reversible extraction, six chapters and fast scrolling", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  await page.goto("/lab/card-tunnel");
  const scene = page.getByTestId("scene-state");
  await expect(scene).toHaveAttribute("data-wall", "100");
  await expect(page.locator("canvas")).toBeVisible();
  const initialCamera = await scene.getAttribute("data-camera");
  for (const progress of [0.25, 0.5, 0.75, 1, 0.75, 0.5, 0.25, 0]) {
    await scrollToProgress(page, progress);
    await expect(scene).toHaveAttribute("data-wall", "100");
  }
  await expect(scene).toHaveAttribute("data-camera", initialCamera!);
  for (let index = 0; index < 6; index++) {
    await page.locator(".tunnel-hud nav button").nth(index).click();
    await expect(scene).toHaveAttribute("data-active", String(index));
    await expect
      .poll(async () =>
        Number(
          await page
            .locator("[data-chapter]")
            .nth(index)
            .evaluate((e) => getComputedStyle(e).opacity),
        ),
      )
      .toBeGreaterThan(0.95);
  }
  await page.keyboard.press("Control+End");
  await expect(page.getByRole("progressbar")).toHaveAttribute("value", "100");
  await page.keyboard.press("Control+Home");
  await expect(page.getByRole("progressbar")).toHaveAttribute("value", "0");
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

test("reduced motion uses stationary showcase with all chapter controls", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/lab/card-tunnel");
  const scene = page.getByTestId("scene-state");
  await expect(scene).toHaveAttribute("data-progress", "0.5400");
  await page.waitForTimeout(300);
  const camera = await scene.getAttribute("data-camera");
  for (let index = 0; index < 6; index++) {
    await page.locator(".tunnel-hud nav button").nth(index).click();
    await expect(scene).toHaveAttribute("data-active", String(index));
    await expect(scene).toHaveAttribute("data-camera", camera!);
  }
  await page.getByRole("button", { name: "Classic Timeline" }).click();
  await expect(page.locator(".timeline-list > li")).toHaveCount(6);
  await page.getByRole("button", { name: "Immersive Journey" }).click();
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect(scene).toHaveAttribute("data-progress", "0.0000");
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
  await scrollToProgress(page, 0.54);
  const bounds = await page.locator("canvas").boundingBox();
  expect(bounds!.width).toBe(1024);
  expect(bounds!.height).toBe(650);
  await expect(page.getByTestId("scene-state")).toHaveAttribute(
    "data-wall",
    "100",
  );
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
