import { expectAccessible } from "./accessibility"
import { expect, test, type Page } from "@playwright/test"

/*
 * Signed-in pages for every role. These need real test accounts on your LOCAL setup, given in
 * .env.e2e (git-ignored, see the README). A role without an account is skipped, so nothing here
 * ever signs in with seeded or guessed credentials. The tests only open pages; they never book,
 * pay, admit or change anything.
 */

type Role = "PATIENT" | "DOCTOR" | "ADMIN" | "SUPER_ADMIN" | "RECEPTIONIST" | "NURSE" | "LAB_TECHNICIAN" | "PHARMACIST"

const account = (role: Role) => {
  const email = process.env[`E2E_${role}_EMAIL`]
  const password = process.env[`E2E_${role}_PASSWORD`]
  return email && password ? { email, password } : null
}

/** Pages each role should be able to open. */
const PAGES: Record<Role, string[]> = {
  PATIENT: ["/dashboard", "/dashboard/my-appointments", "/dashboard/waitlist", "/dashboard/my-admissions", "/my-profile"],
  DOCTOR: ["/doctor/dashboard", "/doctor/dashboard/patient-queue", "/doctor/dashboard/leave", "/doctor/dashboard/inpatients"],
  ADMIN: [
    "/admin/dashboard",
    "/admin/dashboard/admins-management",
    "/admin/dashboard/appointments-management",
    "/admin/dashboard/payments-management",
    "/admin/dashboard/bed-board",
    "/admin/dashboard/admissions",
    "/admin/dashboard/waitlist",
    "/admin/dashboard/doctor-leave",
  ],
  SUPER_ADMIN: ["/admin/dashboard", "/admin/dashboard/audit-log", "/admin/dashboard/bed-board"],
  RECEPTIONIST: [
    "/admin/dashboard",
    "/admin/dashboard/appointments-management",
    "/admin/dashboard/payments-management",
    "/admin/dashboard/waitlist",
    "/admin/dashboard/doctor-leave",
    "/admin/dashboard/bed-board",
  ],
  NURSE: ["/admin/dashboard", "/admin/dashboard/bed-board", "/admin/dashboard/admissions"],
  LAB_TECHNICIAN: ["/admin/dashboard", "/admin/dashboard/diagnostics-management"],
  PHARMACIST: ["/admin/dashboard", "/admin/dashboard/medicine-orders", "/admin/dashboard/medicines"],
}

/** A page each role must NOT reach, and where they end up instead. */
const BLOCKED: Partial<Record<Role, { path: string; landsOn: RegExp }>> = {
  PATIENT: { path: "/admin/dashboard/bed-board", landsOn: /^https?:\/\/[^/]+\/dashboard/ },
  DOCTOR: { path: "/admin/dashboard/payments-management", landsOn: /\/doctor\/dashboard/ },
  RECEPTIONIST: { path: "/admin/dashboard/admins-management", landsOn: /\/admin\/dashboard\/?$/ },
  NURSE: { path: "/admin/dashboard/payments-management", landsOn: /\/admin\/dashboard\/?$/ },
  LAB_TECHNICIAN: { path: "/admin/dashboard/payments-management", landsOn: /\/admin\/dashboard\/?$/ },
  PHARMACIST: { path: "/admin/dashboard/patients-management", landsOn: /\/admin\/dashboard\/?$/ },
}

const signIn = async (page: Page, email: string, password: string) => {
  await page.goto("/login")
  await page.locator("#login-email").fill(email)
  await page.locator("#login-password").fill(password)
  await page.locator('form button[type="submit"]').click()
  await page.waitForURL((url) => !url.pathname.startsWith("/login"), { timeout: 30_000 })
}

const opensCleanly = async (page: Page, path: string) => {
  const errors: string[] = []
  const onError = (error: Error) => errors.push(error.message)
  page.on("pageerror", onError)
  const response = await page.goto(path)
  expect(response?.status(), `${path} status`).toBeLessThan(400)
  await expect(page).toHaveURL(new RegExp(`${path.replace(/[/]/g, "\\/")}\\/?(\\?.*)?$`))
  await expect(page.locator("#main-content, main").first()).toBeVisible()
  await expect(page.getByText(/something went wrong|application error/i)).toHaveCount(0)
  page.off("pageerror", onError)
  expect(errors, `${path} script errors`).toEqual([])
  await expectAccessible(page, path)
}

for (const role of Object.keys(PAGES) as Role[]) {
  test.describe(`signed in as ${role.toLowerCase().replace("_", " ")}`, () => {
    // One sign-in per role and run: these share a page, and run on desktop only to keep sign-ins few.
    test.describe.configure({ mode: "serial" })
    const creds = account(role)
    let page: Page

    test.skip(!creds, `Add E2E_${role}_EMAIL and E2E_${role}_PASSWORD to .env.e2e to run these`)
    test.skip(({ isMobile }) => isMobile, "Signed-in pages are checked on desktop")

    test.beforeAll(async ({ browser }) => {
      page = await browser.newPage()
      await signIn(page, creds!.email, creds!.password)
    })
    test.afterAll(async () => page?.close())

    for (const path of PAGES[role]) {
      test(`opens ${path}`, async () => {
        await opensCleanly(page, path)
      })
    }

    const blocked = BLOCKED[role]
    if (blocked) {
      test(`is kept out of ${blocked.path}`, async () => {
        await page.goto(blocked.path)
        await expect(page).toHaveURL(blocked.landsOn)
      })
    }
  })
}
