import { test, expect, devices, type Browser } from "@playwright/test";
import fs from "fs";
import path from "path";

const OUT_DIR = path.join(process.cwd(), "e2e", "audit-output");

type Profile =
  | { name: string; device: (typeof devices)[keyof typeof devices] }
  | { name: string; viewport: { width: number; height: number } };

const profiles: Profile[] = [
  { name: "mobile-iphone14", device: devices["iPhone 14"] },
  { name: "mobile-pixel5", device: devices["Pixel 5"] },
  { name: "tablet-ipad", device: devices["iPad (gen 7)"] },
  { name: "desktop-1280", viewport: { width: 1280, height: 800 } },
];

async function enterApp(page: import("@playwright/test").Page) {
  await page.goto("/app", { waitUntil: "domcontentloaded" });
  const dialog = page.getByRole("dialog");
  if (await dialog.isVisible({ timeout: 12000 }).catch(() => false)) {
    await page.getByRole("button", { name: "Passer" }).click();
  }
  await expect(page.getByRole("link", { name: "Kairos" })).toBeVisible({
    timeout: 25000,
  });
  await page
    .getByText("Chargement corpus")
    .waitFor({ state: "hidden", timeout: 30000 })
    .catch(() => undefined);
}

async function auditMetrics(page: import("@playwright/test").Page) {
  return page.evaluate(() => {
    const doc = document.documentElement;
    const body = document.body;
    const overflowX =
      doc.scrollWidth > doc.clientWidth + 2 ||
      body.scrollWidth > body.clientWidth + 2;
    const smallTargets: { tag: string; text: string; w: number; h: number }[] =
      [];
    document
      .querySelectorAll("button, a, [role='button'], [role='radio']")
      .forEach((el) => {
        const r = (el as HTMLElement).getBoundingClientRect();
        if (r.width === 0 || r.height === 0) return;
        if (r.width < 44 || r.height < 44) {
          smallTargets.push({
            tag: el.tagName.toLowerCase(),
            text: (el.textContent || "").trim().slice(0, 40),
            w: Math.round(r.width),
            h: Math.round(r.height),
          });
        }
      });
    const rail = document.querySelector("[data-slot='tunnel-rail']");
    const sidebar = document.querySelector(".glass-sidebar");
    return {
      overflowX,
      scrollWidth: doc.scrollWidth,
      clientWidth: doc.clientWidth,
      viewportW: window.innerWidth,
      hasTunnelRail: !!rail,
      hasDesktopSidebar: !!sidebar && window.innerWidth >= 1024,
      smallTargets: smallTargets.slice(0, 20),
    };
  });
}

async function newContextForProfile(browser: Browser, profile: Profile) {
  if ("device" in profile) {
    return browser.newContext({ ...profile.device });
  }
  return browser.newContext({ viewport: profile.viewport });
}

for (const profile of profiles) {
  test(`audit /app — ${profile.name}`, async ({ browser }) => {
    fs.mkdirSync(OUT_DIR, { recursive: true });
    const context = await newContextForProfile(browser, profile);
    const page = await context.newPage();
    await enterApp(page);
    await page.getByRole("dialog").waitFor({ state: "hidden", timeout: 15000 }).catch(() => undefined);
    await page.waitForTimeout(800);

    const metrics = await auditMetrics(page);
    const shot = path.join(OUT_DIR, `app-${profile.name}.png`);
    await page.screenshot({ path: shot, fullPage: true });

    fs.writeFileSync(
      path.join(OUT_DIR, `app-${profile.name}.json`),
      JSON.stringify({ device: profile.name, metrics, url: page.url() }, null, 2),
    );

    expect(metrics.hasTunnelRail, `missing tunnel rail on ${profile.name}`).toBe(
      true,
    );
    if (profile.name === "desktop-1280") {
      expect(
        metrics.hasDesktopSidebar,
        "sidebar should show on desktop",
      ).toBe(true);
    }

    await context.close();
  });
}