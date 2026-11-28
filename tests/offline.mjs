import { chromium } from "@playwright/test";
import assert from "node:assert/strict";
const base = process.env.TEST_URL || "http://localhost:3000";
const browser = await chromium.launch({ args: ["--no-sandbox"] });
try {
  const context = await browser.newContext();
  const page = await context.newPage();
  await page.goto(base);
  await page.waitForLoadState("networkidle");
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
    if (!navigator.serviceWorker.controller)
      await new Promise((res) =>
        navigator.serviceWorker.addEventListener("controllerchange", res, {
          once: true,
        }),
      );
  });
  await page.goto(`${base}/#prayer/quran`);
  await page.locator(".verse").first().waitFor();
  await context.setOffline(true);
  await page.reload({ waitUntil: "domcontentloaded" });
  await page.locator(".verse").first().waitFor({ timeout: 15000 });
  await page.getByRole("button", { name: "Tasbih", exact: true }).click();
  await page.getByRole("button", { name: "Count one remembrance" }).click();
  assert.equal(await page.locator(".tasbih-counter strong").textContent(), "1");
  await context.setOffline(false);
  await page.waitForTimeout(1200);
  const state = await (
    await context.request.get(`${base}/api/companion`)
  ).json();
  assert.equal(state.devotion.tasbih, 1);
  console.log(
    "PASS — first-visit shell, offline Quran, offline progress, and reconnection sync",
  );
} finally {
  await browser.close();
}
