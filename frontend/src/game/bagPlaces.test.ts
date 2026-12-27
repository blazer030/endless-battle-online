import { expect, test } from "vitest"
import { bagBackLabel, placeBehind, type BagPlace } from "./bagPlaces"

// 規格 bag-screen「Entrance and places」的表；null 是離開背包回城鎮
test.each([
  [{ kind: "entrance" }, "城鎮", null],
  [{ kind: "equipment" }, "返回", { kind: "entrance" }],
  [{ kind: "pickList", slot: "Accessory" }, "裝備", { kind: "equipment" }],
  [{ kind: "bag" }, "返回", { kind: "entrance" }],
] as [BagPlace, string, BagPlace | null][])("%o 的返回鍵寫「%s」", (place, label, behind) => {
  expect(bagBackLabel(place)).toBe(label)
  expect(placeBehind(place)).toEqual(behind)
})
