import { describe, expect, it } from "vitest"
import { formatNumber } from "./format"

describe("formatNumber", () => {
  it("adds thousands separators", () => {
    expect(formatNumber(1234567)).toBe("1,234,567")
  })

  it("keeps small numbers as they are", () => {
    expect(formatNumber(0)).toBe("0")
    expect(formatNumber(999)).toBe("999")
  })

  it("keeps the sign on negative numbers", () => {
    expect(formatNumber(-1234)).toBe("-1,234")
  })
})
