import { expect, it } from "vitest"
import { makeHonourItem } from "../test/fixtures"
import { categoryLine, honourRevealOrigin } from "./honour"

// 圓形展開從公會前「勳章所」名牌中心開始
it.each([
  [624, 149, 248],
  [683, 126, 269],
  [720, 112, 283],
  [780, 89, 305],
])("honourRevealOrigin(%i)", (height, x, y) => {
  expect(honourRevealOrigin(height)).toEqual({ x, y })
})

it("names the category with the bound mark", () => {
  expect(categoryLine(makeHonourItem({ category: "Weapon", bound: true }))).toBe("武器・綁定")
  expect(categoryLine(makeHonourItem({ category: "Consumable", bound: false }))).toBe("道具")
})
