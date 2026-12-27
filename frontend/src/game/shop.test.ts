import { describe, expect, test } from "vitest"
import { makeItem } from "../test/fixtures"
import type { InventoryItem, ItemCategory } from "./inventory"
import { bookmarkCategories, goodsOf, shopOf, shopRevealOrigin, shops } from "./shop"

const goods = (category: ItemCategory, itemId: string, overrides: Partial<InventoryItem> = {}) =>
  makeItem({ inventoryId: 0, category, itemId, name: itemId, ...overrides })

describe("shops", () => {
  test("七家店照等級排，店名、店長與招呼", () => {
    expect(shops.map((shop) => [shop.level, shop.name, shop.keeper])).toEqual([
      [1, "轉角雜貨鋪", "見習商人・莉可"],
      [2, "鐵砧鍛冶屋", "矮人鐵匠・巴爾克"],
      [3, "月銀細工坊", "精靈銀匠・希爾薇"],
      [4, "冒險者補給站", "退役冒險者・葛雷"],
      [5, "魔導具工房", "魔女・梅露"],
      [6, "星鐵商會", "商會千金・艾蓮娜"],
      [7, "龍鱗秘庫", "龍人守庫者・薩格"],
    ])
    expect(shops.map((shop) => shop.greeting)).toEqual([
      "歡迎光臨～冒險要用的小東西，這裡都有喔！",
      "哼，要買就挑把結實的，別讓鐵砧丟臉。",
      "每一件都是在月光下細細打磨的作品。",
      "出遠門前，背包和捕獸籠記得備齊。",
      "嘿嘿，這些道具可是很危險的唷～小心拿。",
      "本商會只經手一流的貨色，價錢自然也是。",
      "能走到這裡的冒險者……已經不多了。",
    ])
  })

  test("依等級找店", () => {
    expect(shopOf(7).name).toBe("龍鱗秘庫")
  })
})

describe("shopRevealOrigin", () => {
  test.each([
    [624, 174.4, 328.5],
    [700, 171.9, 366.2],
    [780, 169.2, 405.9],
  ])("舞台高 %i → (%f, %f)", (height, x, y) => {
    const origin = shopRevealOrigin(height)
    expect(origin.x).toBeCloseTo(x, 1)
    expect(origin.y).toBeCloseTo(y, 1)
  })
})

describe("bookmarkCategories", () => {
  test("只列有的分類，照武器→頭部→身體→手部→腳部→道具→材料", () => {
    const stock = [
      goods("Material", "ore"),
      goods("Consumable", "potion"),
      goods("Foot", "boots"),
      goods("Hand", "gloves"),
      goods("Body", "armor"),
      goods("Head", "helm"),
      goods("Weapon", "sword"),
    ]
    expect(bookmarkCategories(stock)).toEqual([
      "Weapon",
      "Head",
      "Body",
      "Hand",
      "Foot",
      "Consumable",
      "Material",
    ])
  })

  test("只有裝備的店沒有道具與材料", () => {
    expect(
      bookmarkCategories([goods("Head", "helm"), goods("Weapon", "sword"), goods("Foot", "boots")]),
    ).toEqual(["Weapon", "Head", "Foot"])
  })

  test("Lv7 只有武器", () => {
    expect(bookmarkCategories([goods("Weapon", "a"), goods("Weapon", "b")])).toEqual(["Weapon"])
  })

  test("某分類的商品照伺服器給的順序", () => {
    const stock = [goods("Weapon", "a"), goods("Head", "h"), goods("Weapon", "b")]
    expect(goodsOf(stock, "Weapon").map((item) => item.itemId)).toEqual(["a", "b"])
  })
})
