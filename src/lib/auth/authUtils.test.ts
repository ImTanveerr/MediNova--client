import { describe, expect, it } from "vitest"
import { getDefaultDashboardRoute, getRouteOwner, isSafeRelativePath, isValidRedirectForRole, staffCanOpen } from "./authUtils"

describe("route protection", () => {
  it("knows which role owns each dashboard", () => {
    expect(getRouteOwner("/doctor/dashboard/patient-queue")).toBe("DOCTOR")
    expect(getRouteOwner("/admin/dashboard/reports")).toBe("ADMIN")
    expect(getRouteOwner("/dashboard/my-appointments")).toBe("PATIENT")
    expect(getRouteOwner("/my-profile")).toBe("COMMON")
    expect(getRouteOwner("/consultation")).toBeNull()
  })

  it("sends each role to its own dashboard", () => {
    expect(getDefaultDashboardRoute("SUPER_ADMIN")).toBe("/admin/dashboard")
    expect(getDefaultDashboardRoute("DOCTOR")).toBe("/doctor/dashboard")
    expect(getDefaultDashboardRoute("PATIENT")).toBe("/dashboard")
  })
})

describe("login redirects", () => {
  it("only allows same-site paths (no open redirect)", () => {
    expect(isSafeRelativePath("/dashboard")).toBe(true)
    expect(isSafeRelativePath("//evil.com")).toBe(false)
    expect(isSafeRelativePath("/\\evil.com")).toBe(false)
    expect(isSafeRelativePath("https://evil.com")).toBe(false)
  })

  it("never sends a user into another role's dashboard", () => {
    expect(isValidRedirectForRole("/dashboard/my-appointments", "PATIENT")).toBe(true)
    expect(isValidRedirectForRole("/admin/dashboard", "PATIENT")).toBe(false)
    expect(isValidRedirectForRole("/admin/dashboard/reports?x=1", "SUPER_ADMIN")).toBe(true)
    expect(isValidRedirectForRole("//evil.com", "ADMIN")).toBe(false)
  })
})

describe("hospital staff", () => {
  it("lands every staff role on the dashboard home", () => {
    for (const role of ["RECEPTIONIST", "NURSE", "LAB_TECHNICIAN", "PHARMACIST"] as const) {
      expect(getDefaultDashboardRoute(role)).toBe("/admin/dashboard")
      expect(staffCanOpen(role, "/admin/dashboard")).toBe(true)
    }
  })

  it("opens only the pages for each role's own work", () => {
    expect(staffCanOpen("LAB_TECHNICIAN", "/admin/dashboard/diagnostics-management")).toBe(true)
    expect(staffCanOpen("LAB_TECHNICIAN", "/admin/dashboard/payments-management")).toBe(false)
    expect(staffCanOpen("PHARMACIST", "/admin/dashboard/medicine-orders")).toBe(true)
    expect(staffCanOpen("PHARMACIST", "/admin/dashboard/admins-management")).toBe(false)
    expect(staffCanOpen("NURSE", "/admin/dashboard/bed-board")).toBe(true)
    expect(staffCanOpen("NURSE", "/admin/dashboard/audit-log")).toBe(false)
    expect(staffCanOpen("RECEPTIONIST", "/admin/dashboard/appointments-management")).toBe(true)
  })

  it("never redirects staff to a page outside their area after login", () => {
    expect(isValidRedirectForRole("/admin/dashboard/medicines", "LAB_TECHNICIAN")).toBe(false)
    expect(isValidRedirectForRole("/admin/dashboard/diagnostics-management", "LAB_TECHNICIAN")).toBe(true)
    expect(isValidRedirectForRole("/doctor/dashboard", "NURSE")).toBe(false)
  })
})
