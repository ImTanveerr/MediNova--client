import { describe, expect, it } from "vitest";
import { toQueryString } from "./queryString";

describe("toQueryString", () => {
  it("keeps repeated keys, encodes values and skips missing ones", () => {
    expect(toQueryString({ searchTerm: "heart & lungs", status: ["PAID", "UNPAID"], page: "2", gender: undefined })).toBe(
      "searchTerm=heart%20%26%20lungs&status=PAID&status=UNPAID&page=2",
    );
  });

  it("encodes bracketed filter keys", () => {
    expect(toQueryString({ "appointmentFee[gt]": "500" })).toBe("appointmentFee%5Bgt%5D=500");
  });

  it("returns an empty string for no params", () => {
    expect(toQueryString({})).toBe("");
  });
});
