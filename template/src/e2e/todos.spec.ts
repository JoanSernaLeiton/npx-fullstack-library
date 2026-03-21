import { test, expect } from "@playwright/test";

test.describe("Página de tareas", () => {
  test("muestra el título Mis tareas", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { name: "Mis tareas" })).toBeVisible();
  });

  test("muestra el formulario para agregar tareas", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("textbox", { name: /nueva tarea/i })).toBeVisible();
    await expect(page.getByRole("button", { name: /agregar/i })).toBeVisible();
  });
});
