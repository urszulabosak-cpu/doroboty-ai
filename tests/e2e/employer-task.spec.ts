import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test("shared task stays editable through scope, criteria, preview and simulated send", async ({
  page,
}) => {
  const button = (name: string) => page.getByRole("button", { name, exact: true });
  await page.goto("/#/auth/sign-in");
  await button("Wejdź jako Karolina Wiśniewska").click();
  await page.goto("/#/app/kandydaci?oferta=ai-operations-specialist");
  await button("Użyj rekomendacji").click();
  const draft = page.locator(".employer-draft");
  await expect(page.getByRole("radio", { name: "Pomiar efektu" })).toBeChecked();
  await expect(page.getByRole("radio", { name: "45 min" })).toBeChecked();
  await page.getByRole("radio", { name: "Dane z faktur" }).check();
  await expect(draft).toContainText("Księgowi");
  await page.getByRole("radio", { name: "45 min" }).press("ArrowRight");
  await expect(draft).toContainText("rozszerzeniu pilotażu");
  await page.getByRole("radio", { name: "Plan działania" }).check();
  await expect(draft).toContainText("kolejnych krokach");
  await page.getByText("Dostosuj format i dodaj szczegóły").click();
  await page.getByLabel("Forma odpowiedzi").selectOption("process-analysis");
  await page.getByLabel("Dodatkowy kontekst").fill("Pilotaż trwa tydzień.");
  await expect(draft).toContainText("Pilotaż trwa tydzień.");
  await expect(draft).toContainText("przebieg procesu");
  const original = await draft.innerText();
  await button("Dalej do kryteriów").click();
  const next = button("Dalej do podglądu");
  const weight = page.getByLabel("Waga w procentach — Pomiar efektu");
  await weight.fill("40");
  await expect(page.locator(".employer-builder").getByRole("status")).toContainText("105%");
  await expect(next).toBeDisabled();
  await weight.fill("30");
  await expect(page.locator(".employer-builder").getByRole("status")).toContainText("Brakuje 5");
  await weight.fill("0");
  await expect(weight).toHaveAttribute("aria-invalid", "true");
  await button("Dodaj kryterium").click();
  await expect(page.getByLabel("Nazwa kryterium")).toBeFocused();
  await button("Rozdziel wagi równo").click();
  await expect(weight).toHaveValue("20");
  await expect(next).toBeDisabled();
  await page.getByLabel("Nazwa kryterium").fill("Jasność opisu");
  await page.getByLabel("Co powinna zawierać dobra odpowiedź?").fill("Podaje konkretny przykład.");
  await button("Zakończ edycję").click();
  await button("Edytuj — Jasność opisu").click();
  await button("Usuń kryterium").click();
  await expect(next).toBeDisabled();
  await button("Rozdziel wagi równo").click();
  await expect(weight).toHaveValue("25");
  await next.click();
  await expect(draft).toHaveText(original, { useInnerText: true });
  await button("Edytuj treść").click();
  await page.getByRole("textbox", { name: "Sytuacja", exact: true }).fill("  ");
  await expect(button("Zapisz zmiany")).toBeDisabled();
  await button("Anuluj").click();
  await expect(button("Edytuj treść")).toBeFocused();
  await expect(draft).toContainText("Pilotaż trwa tydzień.");
  await button("Edytuj treść").click();
  await page
    .getByRole("textbox", { name: "Sytuacja", exact: true })
    .fill("Dokumenty są już w systemie.");
  await button("Zapisz zmiany").click();
  await page.getByRole("checkbox", { name: "Pokaż kryteria i wagi kandydatom" }).uncheck();
  await button("Wróć do kryteriów").click();
  await button("Wróć do zakresu").click();
  await page.getByRole("radio", { name: "30 min" }).check();
  await expect(draft).toContainText("Dokumenty są już w systemie.");
  await button("Dalej do kryteriów").click();
  await next.click();
  await expect(page.locator(".employer-builder").getByRole("status")).toContainText("Tylko Ty");
  await button("Wybierz odbiorców").click();
  await page.getByRole("checkbox").first().check();
  await button("Wyślij zadanie · 1").click();
  await expect(page.locator(".employer-confirmation-details")).toContainText(
    "Dokumenty są już w systemie.",
  );
  await expect(page.locator(".employer-confirmation-details")).toContainText(
    "niewidoczne dla kandydatów",
  );
});

test("employer can review the default topic at 320px with keyboard and no horizontal overflow", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto("/#/auth/sign-in");
  await page.getByRole("button", { name: "Wejdź jako Karolina Wiśniewska" }).click();
  await page.goto("/#/app/kandydaci?oferta=ai-product-manager");
  await page.getByRole("button", { name: "Utwórz zadanie", exact: true }).press("Enter");
  for (const name of ["Dalej do kryteriów", "Dalej do podglądu", "Wybierz odbiorców"]) {
    await expect(page.locator(".employer-builder h2")).toBeFocused();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      320,
    );
    const result = await new AxeBuilder({ page }).include(".employer-builder").analyze();
    expect(result.violations).toEqual([]);
    await page.getByRole("button", { name, exact: true }).press("Enter");
  }
  await expect(page.getByRole("heading", { name: "Wybierz kandydatów" })).toBeVisible();
});
