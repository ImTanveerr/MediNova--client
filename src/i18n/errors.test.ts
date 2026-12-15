import { describe, expect, it } from "vitest"
import { localizeError } from "./errors"

describe("localizeError", () => {
  it("leaves English untouched", () => {
    expect(localizeError("Name is required", "en")).toBe("Name is required")
  })

  it("translates exact API messages", () => {
    expect(localizeError("This session is fully booked. Please pick another session.", "bn")).toBe("এই সেশন পূর্ণ। অন্য একটি সেশন বেছে নিন।")
  })

  it("fills field names and numbers into common shapes", () => {
    expect(localizeError("Password must be at least 8 characters", "bn")).toBe("পাসওয়ার্ড কমপক্ষে ৮ অক্ষরের হতে হবে")
    expect(localizeError("Doctor not found", "bn")).toBe("ডাক্তার পাওয়া যায়নি")
    expect(localizeError("Appointment fee is required", "bn")).toBe("অ্যাপয়েন্টমেন্ট ফি দিতে হবে")
  })

  it("translates the lockout message with its minutes", () => {
    expect(localizeError("Too many failed sign-in attempts. Try again in 12 minutes, or reset your password.", "bn")).toContain("১২ মিনিট")
  })

  it("keeps unknown messages as they came", () => {
    expect(localizeError("Something brand new happened", "bn")).toBe("Something brand new happened")
  })
})
