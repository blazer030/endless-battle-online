import { describe, expect, it } from "vitest"
import { makeInventory, makeItem } from "../test/fixtures"
import {
  equipmentBookmarks,
  equipmentCells,
  forgeRevealOrigin,
  ledgerOffset,
  ledgers,
  ledgerScale,
  ledgerTop,
  shelfGesture,
  smithLine,
  turnLedger,
} from "./forgeScreen"

describe("forgeRevealOrigin", () => {
  it.each([
    [624, 166.0, 353.2],
    [700, 138.7, 393.9],
    [780, 115.5, 436.7],
  ])("舞台高 %i 的圓心在公會前的鐵舖招牌", (stageHeight, x, y) => {
    const origin = forgeRevealOrigin(stageHeight)

    expect(origin.x).toBeCloseTo(x, 1)
    expect(origin.y).toBeCloseTo(y, 1)
  })
})

describe("帳簿縮放", () => {
  it.each([
    [624, 0.76, 344],
    [700, 0.8769, 363.0],
    [780, 1.0, 383],
  ])("舞台高 %i：縮放 %f、上緣 %f", (stageHeight, scale, top) => {
    expect(ledgerScale(stageHeight)).toBeCloseTo(scale, 4)
    expect(ledgerTop(stageHeight)).toBeCloseTo(top, 1)
  })
})

describe("帳簿架", () => {
  it("三本帳簿依序是精鍊、鑲嵌、合成", () => {
    expect(ledgers.map((ledger) => [ledger.id, ledger.name])).toEqual([
      ["refine", "精鍊"],
      ["socket", "鑲嵌"],
      ["synthesis", "合成"],
    ])
  })

  it("換本是循環的：最後一本的下一本是第一本", () => {
    expect(turnLedger(0, 1)).toBe(1)
    expect(turnLedger(2, 1)).toBe(0)
    expect(turnLedger(0, -1)).toBe(2)
  })

  it("中間那本的左右各有一本", () => {
    expect([0, 1, 2].map((index) => ledgerOffset(index, 0))).toEqual([0, 1, -1])
    expect([0, 1, 2].map((index) => ledgerOffset(index, 1))).toEqual([-1, 0, 1])
  })

  it("往左滑超過 40px 換到下一本，往右滑換到上一本", () => {
    expect(shelfGesture(-60)).toEqual({ kind: "swipe", delta: 1 })
    expect(shelfGesture(60)).toEqual({ kind: "swipe", delta: -1 })
  })

  it("拖 40px 以內當點擊", () => {
    expect(shelfGesture(20)).toEqual({ kind: "click" })
    expect(shelfGesture(-40)).toEqual({ kind: "click" })
  })
})

describe("smithLine", () => {
  it("帳簿闔著時依中間那本打招呼，「／」是換行", () => {
    expect(smithLine(0, "closed")).toBe("鐵砧空著呢。放上來，／我幫你把鈍邊都砸平整。")
    expect(smithLine(1, "closed")).toBe("裝備上的槽可不是裝飾品。／挑顆合適的石頭放進去吧。")
    expect(smithLine(2, "closed")).toBe("材料都帶齊了吧？剩下的，／交給我的爐子跟鎚子。")
  })

  it("開書、闔書各有一句，翻開時不說話", () => {
    expect(smithLine(1, "opening")).toBe("嗯，我瞧瞧。")
    expect(smithLine(1, "open")).toBeNull()
    expect(smithLine(1, "closing")).toBe("還有要敲的，／隨時拿過來。")
  })

  it("讀取失敗時帳簿闔著說找不到帳簿，開書、闔書照舊", () => {
    expect(smithLine(2, "closed", true)).toBe("嘖，帳簿一時找不到……")
    expect(smithLine(2, "opening", true)).toBe("嗯，我瞧瞧。")
    expect(smithLine(2, "closing", true)).toBe("還有要敲的，／隨時拿過來。")
  })
})

describe("equipmentBookmarks", () => {
  it("精鍊沒有飾品", () => {
    expect(equipmentBookmarks("refine").map((bookmark) => bookmark.label)).toEqual([
      "全部",
      "武器",
      "頭部",
      "身體",
      "手部",
      "腳部",
    ])
  })

  it("鑲嵌有飾品", () => {
    expect(equipmentBookmarks("socket").map((bookmark) => bookmark.label)).toEqual([
      "全部",
      "武器",
      "頭部",
      "身體",
      "手部",
      "腳部",
      "飾品",
    ])
  })
})

describe("equipmentCells", () => {
  const staff = makeItem({
    inventoryId: 1,
    name: "木杖",
    holes: 3,
    sockets: [
      {
        hole: 1,
        stoneId: "stone-a",
        stoneName: "力之石",
        rolled: makeItem().bonus,
      },
    ],
  })
  const ring = makeItem({ inventoryId: 2, name: "銅戒", category: "Accessory", holes: 0 })
  const helmet = makeItem({
    inventoryId: 3,
    name: "皮帽",
    category: "Head",
    refineLevel: 4,
    refineMax: 4,
  })
  const blade = makeItem({ inventoryId: 4, name: "彎刀", refineLevel: 1, refineMax: 7 })
  const potion = makeItem({ inventoryId: 5, name: "藥水", category: "Consumable" })
  const inventory = makeInventory([helmet, blade, potion], {
    equipment: [
      { slot: "Weapon", quantity: 1, item: staff },
      { slot: "Accessory", quantity: 1, item: ring },
    ],
  })

  it("身上的在前、背包依分類順序；精鍊不列飾品", () => {
    expect(equipmentCells(inventory, "refine", "all").map((cell) => cell.item.name)).toEqual([
      "木杖",
      "彎刀",
      "皮帽",
    ])
  })

  it("鑲嵌列飾品，書籤只留該分類", () => {
    expect(equipmentCells(inventory, "socket", "all").map((cell) => cell.item.name)).toEqual([
      "木杖",
      "銅戒",
      "彎刀",
      "皮帽",
    ])
    expect(equipmentCells(inventory, "socket", "Weapon").map((cell) => cell.item.name)).toEqual([
      "木杖",
      "彎刀",
    ])
  })

  it("身上的標「裝」、精鍊過的標 +N", () => {
    const [worn, refined] = equipmentCells(inventory, "refine", "all")

    expect(worn.worn).toBe(true)
    expect(refined.worn).toBe(false)
    expect(refined.refineLabel).toBe("+1")
    expect(worn.refineLabel).toBeNull()
  })

  it("精鍊頁：到上限的變淡並標「上限」", () => {
    const [, below, atMax] = equipmentCells(inventory, "refine", "all")

    expect([atMax.dimmed, atMax.tag]).toEqual([true, "上限"])
    expect([below.dimmed, below.tag]).toEqual([false, null])
  })

  it("鑲嵌頁：標「已鑲/孔數」，沒有孔的變淡標「無孔」", () => {
    const [worn, noHole] = equipmentCells(inventory, "socket", "all")

    expect([worn.dimmed, worn.tag]).toEqual([false, "1/3"])
    expect([noHole.dimmed, noHole.tag]).toEqual([true, "無孔"])
  })

  it("念出名稱、精鍊、裝備中與上限或孔數", () => {
    const [worn, refined] = equipmentCells(inventory, "refine", "all")

    expect(worn.ariaLabel).toBe("木杖，裝備中，精鍊上限 +4")
    expect(refined.ariaLabel).toBe("彎刀 +1，精鍊上限 +7")
    expect(equipmentCells(inventory, "socket", "all")[0].ariaLabel).toBe("木杖，裝備中，3 孔")
  })
})
