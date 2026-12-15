import { expect, test } from "@playwright/test"
import { expectAccessible } from "./accessibility"

const PUBLIC_PAGES = ["/", "/consultation", "/diagnostics", "/health-plans", "/medicine", "/ngos", "/login", "/register"]

test.describe("public pages", () => {
  for (const path of PUBLIC_PAGES) {
    test(`${path} loads without errors and fits the screen`, async ({ page }) => {
      const errors: string[] = []
      page.on("pageerror", (error) => errors.push(error.message))
      const response = await page.goto(path)
      expect(response?.status()).toBeLessThan(400)
      await expect(page.locator("main")).toBeVisible()
      expect(errors).toEqual([])
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
      expect(overflow).toBeLessThanOrEqual(0)
    })

    test(`${path} passes the accessibility check`, async ({ page }) => {
      await page.goto(path)
      await expectAccessible(page, path)
    })
  }
})

test("homepage shows its main sections", async ({ page }) => {
  await page.goto("/")
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible()
  for (const id of ["steps-heading", "faq-heading", "cta-heading"]) {
    await expect(page.locator(`#${id}`)).toBeAttached()
  }
})

test("FAQ opens one answer at a time", async ({ page }) => {
  await page.goto("/")
  const questions = page.locator("section:has(#faq-heading) button[aria-controls]")
  const [first, second] = [questions.nth(0), questions.nth(1)]
  await expect(first).toHaveAttribute("aria-expanded", "true")
  await second.scrollIntoViewIfNeeded()
  await second.click()
  await expect(second).toHaveAttribute("aria-expanded", "true")
  await expect(first).toHaveAttribute("aria-expanded", "false")
  await expect(page.locator('section:has(#faq-heading) button[aria-expanded="true"]')).toHaveCount(1)
})

test("theme switch turns on dark mode and remembers it", async ({ page, isMobile }) => {
  test.skip(isMobile, "same control on phones; covered on desktop")
  await page.emulateMedia({ colorScheme: "light" })
  await page.goto("/")
  await page.getByRole("button", { name: /switch to dark mode/i }).click()
  await expect(page.locator("html")).toHaveClass(/dark/)
  await page.reload()
  await expect(page.locator("html")).toHaveClass(/dark/)
  await page.getByRole("button", { name: /switch to light mode/i }).click()
  await expect(page.locator("html")).not.toHaveClass(/dark/)
})

test("language switch shows the site in Bangla", async ({ page }) => {
  await page.goto("/")
  await page.getByRole("button", { name: /বাংলা/ }).first().click()
  await expect(page.locator("html")).toHaveAttribute("lang", /^bn/)
  await page.context().clearCookies()
})

test("dashboards need a login", async ({ page }) => {
  await page.goto("/dashboard")
  await expect(page).toHaveURL(/\/login/)
  await page.goto("/admin/dashboard/reports")
  await expect(page).toHaveURL(/\/login/)
})

test("find a doctor lists doctors and opens a profile", async ({ page }) => {
  await page.goto("/consultation")
  const profile = page.getByRole("link", { name: /view profile/i }).first()
  // The list loads in the browser; wait for it (or skip if this database has no doctors).
  const hasDoctors = await profile.waitFor({ timeout: 20_000 }).then(() => true, () => false)
  test.skip(!hasDoctors, "no doctors in this database")
  await profile.click()
  await expect(page).toHaveURL(/\/consultation\/doctor\//)
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible()
})
