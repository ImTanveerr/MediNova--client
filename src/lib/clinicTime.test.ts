import { describe, expect, it } from "vitest"
import { formatClock, formatClockRange, formatDateKey, toMinutes } from "./clinicTime"
import { cartTotal } from "./medicineCart"

describe("clinic time display", () => {
  it("shows 24-hour times as 12-hour clock times", () => {
    expect(formatClock("00:05")).toBe("12:05 AM")
    expect(formatClock("12:00")).toBe("12:00 PM")
    expect(formatClock("18:30")).toBe("6:30 PM")
    expect(formatClock(null)).toBe("—")
    expect(formatClockRange("09:00", "11:30")).toBe("9:00 AM – 11:30 AM")
    expect(toMinutes("18:30")).toBe(1110)
  })

  it("shows a calendar date without time-zone shifts", () => {
    expect(formatDateKey("2026-12-12")).toBe("Saturday 12 Dec")
  })
})

describe("medicine cart", () => {
  it("adds up line totals and rounds to paisa", () => {
    const item = (unitPrice: number, quantity: number) => ({ id: String(unitPrice), name: "x", strength: null, form: "TABLET", unitPrice, requiresPrescription: false, quantity }) as never
    expect(cartTotal([item(2.5, 10), item(0.1, 3)])).toBe(25.3)
    expect(cartTotal([])).toBe(0)
  })
})
