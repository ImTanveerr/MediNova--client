import { describe, expect, it } from "vitest"
import { getDefaultDashboardRoute, getRouteOwner, isSafeRelativePath, isValidRedirectForRole } from "./authUtils"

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
