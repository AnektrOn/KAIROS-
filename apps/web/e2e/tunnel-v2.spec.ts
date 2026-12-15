import { test, expect } from "@playwright/test";

async function enterApp(page: import("@playwright/test").Page) {
  await page.goto("/app");
  await expect(page.getByRole("link", { name: "Kairos" })).toBeVisible({
    timeout: 15000,
  });
}

test("P1 natal → constellation → paywall profil", async ({ page }) => {
  await enterApp(page);
  await expect(page.getByRole("dialog")).toBeVisible({ timeout: 20000 });
  await page.getByRole("button", { name: "Passer" }).click();

  await page.getByRole("button", { name: /Calculer l'ancrage/ }).click();
  await expect(page.getByRole("button", { name: /Fixer la constellation/ })).toBeVisible({
    timeout: 15000,
  });
  await page.getByRole("button", { name: /Fixer la constellation/ }).click();

  await expect(page.getByText("Ton tirage")).toBeVisible({ timeout: 15000 });
  await page.getByRole("button", { name: /Débloquer le profil/ }).click();
  await expect(page.getByText(/Débloquer le profil seul/)).toBeVisible();
  await page.getByRole("button", { name: /Débloquer le profil seul/ }).click();
  await expect(page.getByText("Question 1 /")).toBeVisible();
});

test("Constellation board interaction, guide et réinitialisation parcours", async ({ page }) => {
  await enterApp(page);
  await expect(page.getByRole("dialog")).toBeVisible({ timeout: 20000 });
  await page.getByRole("button", { name: "Passer" }).click();

  await page.getByRole("button", { name: /Calculer l'ancrage/ }).click();
  const board = page.getByRole("img", { name: "Plateau constellation" });
  await expect(board).toBeVisible();

  const box = await board.boundingBox();
  if (box) {
    await page.mouse.move(box.x + box.width * 0.75, box.y + box.height * 0.3);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width * 0.3, box.y + box.height * 0.7);
    await page.mouse.up();
  }

  await page.getByRole("button", { name: "? Comment jouer" }).click();
  await expect(page.getByText("Guide · Étape 3 / 4")).toBeVisible();
  await page.getByRole("button", { name: "Passer" }).click();

  await page.getByRole("button", { name: "↺" }).click();
  await page.getByRole("button", { name: "Confirmer reset DB" }).click();
  await expect(page.getByRole("button", { name: /Calculer l'ancrage/ })).toBeVisible();
});