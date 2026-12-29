import { describe, expect, it, test } from "vitest"
import { canRename, nameLength, shownNameLength } from "./names"

describe("nameLength", () => {
  it("以 code point 計長度，與後端的 rune 一致", () => {
    expect(nameLength("龍🐉")).toBe(2)
  })

  it("不計前後空白", () => {
    expect(nameLength("  小雪 ")).toBe(2)
  })
})

test("ShownNameLength_CountsACombinedEmojiAsOne", () => {
  expect(shownNameLength(" 小👨‍👩‍👧 ")).toBe(2)
})

test.each([
  ["疾風", true],
  ["小風", false],
  [" 小風 ", false],
  ["  ", false],
  ["一二三四五六七八九", false],
])("canRename_%s_%s", (value, expected) => {
  expect(canRename(value, "小風", 8)).toBe(expected)
})
