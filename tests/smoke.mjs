import { chromium } from "@playwright/test";
import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
const base = process.env.TEST_URL || "http://localhost:3000";
const browser = await chromium.launch({
  headless: true,
  args: ["--no-sandbox"],
});
const ctx = await browser.newContext({
  viewport: { width: 1440, height: 1000 },
  deviceScaleFactor: 1,
});
const page = await ctx.newPage();
page.setDefaultTimeout(10000);
const errors = [];
page.on("pageerror", (e) => errors.push(String(e)));
const nav = async (name) =>
  page.locator(".side-nav").getByRole("button", { name, exact: true }).click();
const saved = async () => {
  await page.waitForTimeout(500);
  const r = await ctx.request.get(`${base}/api/companion`);
  assert.equal(r.status(), 200);
  return r.json();
};
try {
  await mkdir(".screenshots", { recursive: true });
  await page.goto(base);
  await page.waitForLoadState("networkidle");
  assert.match(
    await page.locator("h1").textContent(),
    /Assalamualaikum, Ahmad/,
  );
  await page.screenshot({ path: ".screenshots/desktop.png", fullPage: true });
  console.log(
    "Desktop dashboard loaded;",
    await page.locator(".journey-banner").boundingBox(),
  );
  await page
    .getByRole("button", { name: "Edit pilgrim profile", exact: true })
    .click();
  await page.getByLabel("Your name", { exact: true }).fill("Aminah Idris");
  await page.getByRole("button", { name: "Save profile", exact: true }).click();
  assert.equal((await saved()).profile.name, "Aminah Idris");
  await page.reload();
  await page.waitForLoadState("networkidle");
  assert.match(await page.locator("h1").textContent(), /Aminah/);
  console.log("Profile edits persist after refresh");
  await nav("Umrah Checklist");
  await page.getByRole("checkbox", { name: /Prepare for Ihram/ }).click();
  await page.locator(".stage-header").filter({ hasText: "Tawaf" }).click();
  await page
    .getByRole("button", { name: "Complete round", exact: true })
    .click();
  assert.equal((await saved()).guide.tawaf, 1);
  await nav("Prayer & Quran");
  await page.getByRole("button", { name: "Log a page", exact: true }).click();
  await page.getByRole("button", { name: "Quran reader", exact: true }).click();
  await page
    .getByRole("combobox", { name: "Surah", exact: true })
    .selectOption("2");
  await page
    .getByRole("combobox", { name: "Translation", exact: true })
    .selectOption("ms");
  await page.waitForFunction(() =>
    document.querySelector(".surah-title")?.textContent.includes("286 VERSES"),
  );
  assert.equal(await page.locator(".verse").count(), 7);
  await page.getByRole("button", { name: "Next verses", exact: true }).click();
  assert.match(await page.locator(".reader-pages").innerText(), /8–14/);
  await page.getByRole("button", { name: "Tasbih", exact: true }).click();
  await page.getByRole("button", { name: "Count one remembrance" }).click();
  assert.equal((await saved()).devotion.tasbih, 1);
  console.log(
    "Ritual tracking, Quran pagination, reading goals and tasbih passed",
  );
  await nav("Raudhah Assistant");
  await page.getByRole("button", { name: "Edit visit", exact: true }).click();
  await page.getByLabel("Visit time (Saudi)", { exact: true }).fill("21:15");
  await page.getByRole("button", { name: "Save visit details" }).click();
  assert.equal((await saved()).permit.time, "21:15");
  const [download] = await Promise.all([
    page.waitForEvent("download"),
    page.getByRole("button", { name: "Add to calendar", exact: true }).click(),
  ]);
  assert.match(download.suggestedFilename(), /\.ics$/);
  await nav("Mobility Hub");
  await page.getByRole("button", { name: "Find recommended route" }).click();
  assert.match(await page.locator(".result-heading h2").innerText(), /Walk/);
  await page.getByLabel(/Prefer less walking/).check();
  await page.getByRole("button", { name: "Find recommended route" }).click();
  assert.match(await page.locator(".result-heading h2").innerText(), /ride/);
  await page.getByRole("button", { name: "Manage train details" }).click();
  await page.getByRole("button", { name: "Edit details", exact: true }).click();
  await page.getByLabel(/Booking reference/).fill("TEST-128");
  await page.getByRole("button", { name: "Save train details" }).click();
  assert.equal((await saved()).train.reference, "TEST-128");
  console.log(
    "Permit records, calendar export, transport recommendations and rail storage passed",
  );
  await nav("Daily Plan");
  await page.getByRole("button", { name: "Add activity", exact: true }).click();
  await page
    .getByLabel("Activity name", { exact: true })
    .fill("Family meeting");
  await page.getByLabel("Time (Saudi)", { exact: true }).fill("18:30");
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "Add activity", exact: true })
    .click();
  assert.ok(
    (await saved()).activities.some((v) => v.title === "Family meeting"),
  );
  await page
    .getByRole("button", { name: "Complete Family meeting", exact: true })
    .click();
  await page.getByRole("button", { name: "Completed", exact: true }).click();
  assert.match(
    await page.locator(".activity-list").innerText(),
    /Family meeting/,
  );
  await page
    .getByRole("button", { name: "Remove Family meeting", exact: true })
    .click();
  await page.getByRole("button", { name: "Remove", exact: true }).click();
  assert.ok(
    !(await saved()).activities.some((v) => v.title === "Family meeting"),
  );
  await nav("My Journey");
  await page.getByRole("button", { name: "Edit journey", exact: true }).click();
  await page
    .getByLabel("Current hotel", { exact: true })
    .fill("Pilgrim test hotel");
  await page
    .getByRole("button", { name: "Save itinerary", exact: true })
    .click();
  assert.equal((await saved()).journey.hotel, "Pilgrim test hotel");
  console.log(
    "Personalised itinerary, activity creation, completion and deletion passed",
  );
  const mobile = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 1,
    isMobile: true,
    hasTouch: true,
  });
  const mp = await mobile.newPage();
  await mp.goto(base);
  await mp.waitForLoadState("networkidle");
  assert.match(await mp.locator("h1").innerText(), /Ahmad/);
  await mp.screenshot({ path: ".screenshots/mobile.png", fullPage: true });
  for (const v of [
    "dashboard",
    "guide",
    "prayer",
    "raudhah",
    "mobility",
    "journey",
    "plan",
  ]) {
    await mp.goto(`${base}/#${v}`);
    await mp.waitForTimeout(120);
    const overflow = await mp.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 1,
    );
    assert.equal(overflow, false, `Mobile overflow on ${v}`);
  }
  await mp
    .getByRole("button", { name: "Open navigation", exact: true })
    .click();
  await mp
    .getByRole("navigation", { name: "Main navigation", exact: true })
    .getByRole("button", { name: "Dashboard", exact: true })
    .click();
  assert.match(await mp.locator("h1").innerText(), /Assalamualaikum/);
  console.log(
    "Mobile layout, navigation and separate device workspaces passed",
  );
  assert.deepEqual(errors, []);
  console.log("PASS — all browser smoke checks");
} finally {
  await browser.close();
}
