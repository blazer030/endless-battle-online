import { describe, expect, it } from "vitest"
import type { DropPlace } from "./forge"
import { sourceLines } from "./itemSources"
import { noSources } from "../test/fixtures"

const places = (count: number): DropPlace[] =>
  Array.from({ length: count }, (_, index) => ({
    placeId: index + 1,
    placeName: `地點 ${index + 1}`,
    areaId: "central",
    subPlace: null,
    recommendedMinimum: index * 10 + 1,
  }))

describe("sourceLines", () => {
  it("依序列出掉落、商店、兌換、合成、開出", () => {
    const sources = {
      drops: places(1),
      shop: { level: 6, price: 64_348 },
      honour: { exchangeId: "honour-1" },
      recipeIds: ["b"],
      boxes: [{ itemId: "box", name: "精鍊寶盒", honour: { exchangeId: "honour-2" } }],
    }

    expect(sourceLines("fang", sources, false)).toEqual([
      {
        label: "掉落",
        entries: [
          {
            text: "地點 1",
            level: "Lv 1",
            target: { kind: "place", placeId: 1, subPlace: null },
          },
        ],
      },
      {
        label: "商店",
        entries: [
          {
            text: "Lv 6",
            after: "64,348 金錢",
            target: { kind: "shop", level: 6, itemId: "fang" },
          },
        ],
      },
      {
        label: "兌換",
        entries: [{ text: "勳章所", target: { kind: "honour", exchangeId: "honour-1" } }],
      },
      { label: "合成", entries: [{ text: "配方", target: { kind: "recipe", recipeId: "b" } }] },
      {
        label: "開出",
        entries: [
          {
            text: "精鍊寶盒",
            after: "種類隨機",
            target: { kind: "honour", exchangeId: "honour-2" },
          },
        ],
      },
    ])
  })

  it("好幾張配方照順序編號", () => {
    const [line] = sourceLines("sun", { ...noSources, recipeIds: ["x", "y"] }, false)

    expect(line.entries.map(({ text }) => text)).toEqual(["配方1", "配方2"])
  })

  it("沒有兌換的寶盒不能按", () => {
    const boxes = [{ itemId: "box", name: "舊寶盒", honour: null }]

    expect(sourceLines("stone", { ...noSources, boxes }, false)[0].entries).toEqual([
      { text: "舊寶盒", after: "種類隨機", target: null },
    ])
  })

  it("超過 4 個地點時多一顆展開的按鈕", () => {
    const sources = { ...noSources, drops: places(11) }

    expect(sourceLines("fang", sources, false)[0].entries.map(({ text }) => text)).toEqual([
      "地點 1",
      "地點 2",
      "地點 3",
      "其他 8 處",
    ])
    expect(sourceLines("fang", sources, true)[0].entries).toHaveLength(11)
  })

  it("剛好 4 個地點全部列出", () => {
    const [line] = sourceLines("fang", { ...noSources, drops: places(4) }, false)

    expect(line.entries.map(({ text }) => text)).toEqual(["地點 1", "地點 2", "地點 3", "地點 4"])
  })

  it("只有配方時只列合成", () => {
    const lines = sourceLines("stone", { ...noSources, recipeIds: ["b"] }, false)

    expect(lines.map(({ label }) => label)).toEqual(["合成"])
  })

  it("只有寶盒時只列開出", () => {
    const boxes = [{ itemId: "box", name: "精鍊寶盒", honour: null }]
    const lines = sourceLines("stone", { ...noSources, boxes }, false)

    expect(lines.map(({ label }) => label)).toEqual(["開出"])
  })

  it("都沒有就是空的", () => {
    expect(sourceLines("fang", noSources, false)).toEqual([])
  })
})
