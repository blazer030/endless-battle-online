import { describe, expect, it } from "vitest"
import type { DropPlace } from "./forge"
import { dropList, hasNoSource } from "./itemSources"
import { noSources } from "../test/fixtures"

const places = (count: number): DropPlace[] =>
  Array.from({ length: count }, (_, index) => ({
    placeId: index + 1,
    placeName: `地點 ${index + 1}`,
    areaId: "central",
    subPlace: null,
    recommendedMinimum: index * 10 + 1,
  }))

describe("dropList", () => {
  it("超過 4 個地點先列 3 個，其餘收成「其他 N 處」", () => {
    const drops = places(11)

    expect(dropList(drops, false)).toEqual({ shown: drops.slice(0, 3), moreText: "其他 8 處" })
    expect(dropList(drops, true)).toEqual({ shown: drops, moreText: null })
  })

  it("剛好 4 個全部列出", () => {
    const drops = places(4)

    expect(dropList(drops, false)).toEqual({ shown: drops, moreText: null })
  })
})

describe("hasNoSource", () => {
  it("掉落、商店、兌換、配方都沒有才算沒有", () => {
    expect(hasNoSource(noSources)).toBe(true)
    expect(hasNoSource({ ...noSources, drops: places(1) })).toBe(false)
    expect(hasNoSource({ ...noSources, shop: { level: 6, price: 64_348 } })).toBe(false)
    expect(hasNoSource({ ...noSources, honour: { exchangeId: "honour-1" } })).toBe(false)
    expect(hasNoSource({ ...noSources, recipeId: "b" })).toBe(false)
  })
})
