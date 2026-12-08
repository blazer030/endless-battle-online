import { describe, expect, test } from "vitest"
import { makeCharacter, makeInventory, makeItem } from "../test/fixtures"
import type { InventoryItem, ItemCategory, StatBonus } from "./inventory"
import {
  bookmarkCategories,
  goodsOf,
  menuTop,
  priceTooHigh,
  purchaseFailureText,
  purchaseNotice,
  quantityControls,
  rowEffect,
  rowRequirement,
  shopOf,
  shopRevealOrigin,
  shops,
  stepQuantity,
  purchaseTotal,
  canPurchase,
} from "./shop"

const zero = makeItem().refineBonus
const bonusOf = (values: Partial<StatBonus>): StatBonus => ({ ...zero, ...values })
const goods = (category: ItemCategory, itemId: string, overrides: Partial<InventoryItem> = {}) =>
  makeItem({ inventoryId: 0, category, itemId, name: itemId, ...overrides })
const supply = makeItem({
  inventoryId: 0,
  itemId: "item-224",
  name: "300HP回復劑",
  category: "Consumable",
  consumable: "Supply",
  bonus: zero,
  supplyHealthPoints: 300,
  price: 14,
})

describe("shops", () => {
  test("七家店照等級排，店名、店長與三句台詞", () => {
    expect(shops.map((shop) => [shop.level, shop.name, shop.keeper])).toEqual([
      [1, "轉角雜貨鋪", "見習商人・莉可"],
      [2, "鐵砧鍛冶屋", "矮人鐵匠・巴爾克"],
      [3, "月銀細工坊", "精靈銀匠・希爾薇"],
      [4, "冒險者補給站", "退役冒險者・葛雷"],
      [5, "魔導具工房", "魔女・梅露"],
      [6, "星鐵商會", "商會千金・艾蓮娜"],
      [7, "龍鱗秘庫", "龍人守庫者・薩格"],
    ])
    expect(shops.map((shop) => [shop.greeting, shop.openLine, shop.closeLine])).toEqual([
      ["歡迎光臨～冒險要用的小東西，這裡都有喔！", "請慢慢挑～", "謝謝光臨，\n下次再來喔！"],
      ["哼，要買就挑把結實的，別讓鐵砧丟臉。", "看仔細點。", "用壞了再來找我。"],
      ["每一件都是在月光下細細打磨的作品。", "請過目。", "願月光照亮你的路。"],
      ["出遠門前，背包和捕獸籠記得備齊。", "挑吧，別客氣。", "路上小心，\n別逞強。"],
      ["嘿嘿，這些道具可是很危險的唷～小心拿。", "嘿嘿，看中哪個？", "用的時候可別\n炸到自己唷～"],
      ["本商會只經手一流的貨色，價錢自然也是。", "本商會的目錄，請。", "期待您再度光臨。"],
      ["能走到這裡的冒險者……已經不多了。", "……看吧。", "活著回來。"],
    ])
  })

  test("依等級找店", () => {
    expect(shopOf(7).name).toBe("龍鱗秘庫")
  })
})

describe("shopRevealOrigin", () => {
  test.each([
    [624, 259.0, 329.5],
    [700, 266.7, 367.3],
    [780, 274.9, 407.2],
  ])("舞台高 %i → (%f, %f)", (height, x, y) => {
    const origin = shopRevealOrigin(height)
    expect(origin.x).toBeCloseTo(x, 1)
    expect(origin.y).toBeCloseTo(y, 1)
  })
})

describe("menuTop", () => {
  test.each([
    [624, 356],
    [780, 384],
  ])("舞台高 %i → %f", (height, top) => {
    expect(menuTop(height)).toBeCloseTo(top, 1)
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

describe("rowEffect", () => {
  test("裝備只列加成，孔數畫在圖上", () => {
    expect(
      rowEffect(
        goods("Weapon", "w", { bonus: bonusOf({ attack: 280, magicAttack: 100 }), holes: 1 }),
      ),
    ).toBe("物理攻擊\u00A0+280、魔法攻擊\u00A0+100")
  })

  test("沒有孔也一樣", () => {
    expect(rowEffect(goods("Head", "h", { bonus: bonusOf({ defense: 12 }), holes: 0 }))).toBe(
      "物理護甲\u00A0+12",
    )
  })

  test("道具沿用背包的效果文字", () => {
    expect(rowEffect(supply)).toBe("HP +300")
  })

  test("材料沒有效果列", () => {
    expect(rowEffect(goods("Material", "ore", { bonus: zero }))).toBeNull()
  })
})

describe("rowRequirement", () => {
  const weapon = goods("Weapon", "w", {
    requires: { strength: 211, intelligence: 85, agility: 0, spirit: 0 },
  })

  test("列出需要的能力", () => {
    expect(rowRequirement(weapon, makeCharacter(), makeInventory())?.text).toBe(
      "需要 力量 211、智力 85",
    )
  })

  test("任一項基礎能力不夠就是紅字", () => {
    const strong = makeCharacter({
      baseStats: { ...makeCharacter().baseStats, strength: 211, intelligence: 84 },
    })
    expect(rowRequirement(weapon, strong, makeInventory())?.met).toBe(false)
    const enough = makeCharacter({
      baseStats: { ...makeCharacter().baseStats, strength: 211, intelligence: 85 },
    })
    expect(rowRequirement(weapon, enough, makeInventory())?.met).toBe(true)
  })

  // 規格 Example「the check ignores the replaced item」：裸點力量 46、穿著力量 +5 的劍，換上需求力量 50 的劍；
  // 力量 +5 的戒指在別欄就算得進去
  test("身上同一欄的裝備不算、其他欄的有效裝備算", () => {
    const character = makeCharacter({ baseStats: { ...makeCharacter().baseStats, strength: 46 } })
    const greatSword = goods("Weapon", "great", {
      requires: { strength: 50, intelligence: 0, agility: 0, spirit: 0 },
    })
    const plusFive = (category: "Weapon" | "Accessory") =>
      makeInventory([], {
        equipment: [
          {
            slot: category,
            quantity: 1,
            item: goods(category, "worn", { bonus: { ...zero, strength: 5 } }),
            active: true,
          },
        ],
      })

    expect(rowRequirement(greatSword, character, plusFive("Weapon"))?.met).toBe(false)
    expect(rowRequirement(greatSword, character, plusFive("Accessory"))?.met).toBe(true)
  })

  test("沒有需求就沒有條件列", () => {
    expect(rowRequirement(supply, makeCharacter(), makeInventory())).toBeNull()
  })

  // 規格範例：錢 52,300、力量 48，價錢 54,760、需要力量 470
  test("錢不夠價錢紅字、力量不夠條件紅字", () => {
    const character = makeCharacter({
      money: 52300,
      baseStats: { ...makeCharacter().baseStats, strength: 48 },
    })
    const blade = goods("Weapon", "blade", {
      price: 54760,
      requires: { strength: 470, intelligence: 0, agility: 0, spirit: 0 },
    })
    expect(priceTooHigh(blade.price, character.money)).toBe(true)
    expect(rowRequirement(blade, character, makeInventory())?.met).toBe(false)
  })
})

describe("quantity", () => {
  test("裝備固定 1，三個鈕都停用", () => {
    expect(quantityControls(goods("Weapon", "w"), 1)).toEqual({
      shown: false,
      decrease: false,
      increase: false,
      increaseTen: false,
    })
    expect(stepQuantity(goods("Weapon", "w"), 1, 10)).toBe(1)
  })

  test("道具 1\u2060～\u206099：+10 十次再 + 一次停在 99", () => {
    let quantity = 1
    for (let press = 0; press < 10; press++) quantity = stepQuantity(supply, quantity, 10)
    quantity = stepQuantity(supply, quantity, 1)
    expect(quantity).toBe(99)
    expect(quantityControls(supply, quantity)).toEqual({
      shown: true,
      decrease: true,
      increase: false,
      increaseTen: false,
    })
  })

  test("1 的時候 − 停用", () => {
    expect(stepQuantity(supply, 1, -1)).toBe(1)
    expect(quantityControls(supply, 1).decrease).toBe(false)
  })

  test("合計是價錢 × 數量，超過金錢不能買", () => {
    expect(purchaseTotal(supply, 5)).toBe(70)
    expect(canPurchase(supply, 5, 70)).toBe(true)
    expect(canPurchase(supply, 5, 69)).toBe(false)
  })
})

describe("回饋文字", () => {
  test("成功提示，數量大於 1 才加 ×N", () => {
    expect(purchaseNotice("300HP回復劑", 5)).toBe("買了 300HP回復劑 ×5，放進背包")
    expect(purchaseNotice("鐵劍", 1)).toBe("買了 鐵劍，放進背包")
  })

  test("背包滿說出哪一類滿了", () => {
    expect(purchaseFailureText(["BAG_FULL"], "Weapon")).toBe("哎呀，武器的格子已經滿了……")
  })

  test("其他原因沿用既有文字", () => {
    expect(purchaseFailureText(["NOT_ENOUGH_MONEY"], "Weapon")).toBe("金錢不足")
  })
})
