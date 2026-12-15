import { test, expect } from "@playwright/test";

test("espace membre accessible sans connexion", async ({ page }) => {
  await page.goto("/member");

  await expect(page.getByRole("heading", { name: /Tableau de bord|Votre espace|Dev local/ })).toBeVisible();
  await expect(page.getByText("Reprendre")).toBeVisible();
  await expect(page.getByRole("navigation", { name: "Navigation membre" })).toBeVisible();
});

test("connexion dev par clé", async ({ page }) => {
  await page.goto("/signup?next=/member");
  await page.getByPlaceholder("Clé locale").fill("azertyuiop");
  await page.getByRole("button", { name: "Entrer" }).click();

  await expect(page).toHaveURL(/\/member/, { timeout: 15000 });
  await expect(page.getByText("Profil")).toBeVisible();
});