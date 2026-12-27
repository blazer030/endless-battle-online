import { describe, expect, it, test } from "vitest"
import { makeCharacter, makeInventory, makeItem } from "../test/fixtures"
import type { InventoryItem } from "./inventory"
import {
  bagSlotsOf,
  bonusLabels,
  bonusText,
  categoryLabel,
  comparisonBaseline,
  batchSaleFailureText,
  failureText,
  isStaleSale,
  holeMarks,
  itemCategories,
  itemTitle,
  meetsRequirements,
  reasonText,
  requirementRows,
  sellPrice,
  shopCategories,
  supplyEquipQuantity,
  isUsable,
  itemUseResultLines,
} from "./inventory"

describe("shopCategories", () => {
  it("leaves out medals and keys, which no shop sells", () => {
    expect(shopCategories.map(({ id }) => id)).toEqual(
      itemCategories.map(({ id }) => id).filter((id) => id !== "Medal" && id !== "Key"),
    )
  })
})

describe("itemCategories", () => {
  it("lists the twelve categories in bag order with their labels", () => {
    expect(itemCategories.map(({ id, label }) => `${id}:${label}`)).toEqual([
      "Weapon:武器",
      "Head:頭部",
      "Body:身體",
      "Hand:手部",
      "Foot:腳部",
      "Accessory:飾品",
      "Consumable:道具",
      "Stone:魔石",
      "RefineStone:精鍊石",
      "Material:材料",
      "Medal:勳章",
      "Key:鑰匙",
    ])
  })

  it("labels a category", () => {
    expect(categoryLabel("RefineStone")).toBe("精鍊石")
  })
})

describe("bagSlotsOf", () => {
  it("returns the items and capacity of a category", () => {
    const potion = makeItem({ inventoryId: 2, category: "Consumable", name: "小藥水" })
    const inventory = makeInventory([makeItem(), potion])

    const slots = bagSlotsOf(inventory, "Consumable")

    expect(slots.items).toEqual([potion])
    expect(slots.capacity).toBe(15)
  })

  it("treats a category missing from the response as empty", () => {
    const slots = bagSlotsOf(makeInventory([], { bag: [] }), "Material")

    expect(slots).toEqual({ category: "Material", capacity: 0, items: [] })
  })
})

describe("itemTitle", () => {
  it("shows the quantity of a stackable item", () => {
    expect(itemTitle(makeItem({ category: "Consumable", name: "小藥水", quantity: 12 }))).toBe(
      "小藥水 ×12",
    )
  })

  it("shows the refine level of equipment", () => {
    expect(itemTitle(makeItem({ name: "鐵劍", refineLevel: 3 }))).toBe("鐵劍 +3")
    expect(itemTitle(makeItem({ name: "鐵劍" }))).toBe("鐵劍 +0")
  })
})

describe("holeMarks", () => {
  it("draws filled holes before empty ones", () => {
    const item = makeItem({
      holes: 3,
      sockets: [
        {
          hole: 1,
          stoneId: "ruby",
          stoneName: "紅寶石",
          kind: null,
          rolled: makeItem().refineBonus,
        },
      ],
    })
    expect(holeMarks(item)).toBe("◆◇◇")
  })

  it("is empty without holes", () => {
    expect(holeMarks(makeItem())).toBe("")
  })
})

describe("bonusLabels", () => {
  it("lists the eight ratings by full name after the other bonuses", () => {
    expect(bonusLabels.slice(-8).map(({ label }) => label)).toEqual([
      "命中",
      "迴避",
      "物理暴擊",
      "魔法暴擊",
      "物理暴擊抵抗",
      "魔法暴擊抵抗",
      "魔法抵抗",
      "異常狀態抵抗",
    ])
  })
})

describe("bonusText", () => {
  it("keeps a single minus on negative bonuses and groups thousands", () => {
    const bonus = { ...makeItem().bonus, attack: 2500, magicDefense: -100 }

    expect(bonusText(bonus)).toBe("物理攻擊\u00A0+2,500、魔法護甲\u00A0-100")
  })
})

describe("requirementRows", () => {
  const character = makeCharacter({
    jobId: "warrior",
    baseStats: {
      strength: 20,
      intelligence: 5,
      agility: 12,
      spirit: 10,
    },
    // 有效數值含裝備加成；需求比對裸點＋其他有效裝備（這裡沒穿）
    stats: { ...makeCharacter().stats, intelligence: 50 },
  })

  it("compares bare stats with each nonzero requirement", () => {
    const item = makeItem({ requires: { strength: 20, intelligence: 18, agility: 0, spirit: 0 } })

    expect(requirementRows(item, character, makeInventory())).toEqual([
      { text: "力量 ≥ 20", met: true },
      { text: "智力 ≥ 18", met: false },
    ])
  })

  it("adds the job requirement", () => {
    const item = makeItem({ jobId: "mage" })

    expect(requirementRows(item, character, makeInventory())).toEqual([
      { text: "職業：mage", met: false },
    ])
    expect(requirementRows(item, { ...character, jobId: "mage" }, makeInventory())).toEqual([
      { text: "職業：mage", met: true },
    ])
  })

  // 規格 Example「the equip action follows the adjusted stat」：裸點力量 46、力量 +10%、斧頭需求力量 50
  it("meetsRequirements compares the stat adjusted by the job", () => {
    const strong = makeCharacter({ baseStats: { ...character.baseStats, strength: 46 } })
    const axe = makeItem({ requires: { strength: 50, intelligence: 0, agility: 0, spirit: 0 } })
    const strengthened = makeInventory([], {
      jobBonuses: [{ target: "Strength", kind: "Percent", value: 10 }],
    })

    expect(meetsRequirements(axe, strong, strengthened)).toBe(true)
    expect(meetsRequirements(axe, strong, makeInventory())).toBe(false)
  })

  it("meetsRequirements only when every row is met", () => {
    expect(meetsRequirements(makeItem(), character, makeInventory())).toBe(true)
    expect(
      meetsRequirements(
        makeItem({ requires: { strength: 21, intelligence: 0, agility: 0, spirit: 0 } }),
        character,
        makeInventory(),
      ),
    ).toBe(false)
    expect(meetsRequirements(makeItem({ jobId: "mage" }), character, makeInventory())).toBe(false)
  })
})

describe("sellPrice", () => {
  it.each([
    [200, 1, 100],
    [25, 1, 12],
    [25, 3, 37],
    [1, 1, 0],
  ])("floors price %i × 0.5 × %i to %i", (price, quantity, expected) => {
    expect(sellPrice(price, quantity)).toBe(expected)
  })
})

describe("supplyEquipQuantity", () => {
  it("puts the whole stack on the supply slot, capped at 99", () => {
    expect(supplyEquipQuantity(makeItem({ quantity: 30 }))).toBe(30)
    expect(supplyEquipQuantity(makeItem({ quantity: 99 }))).toBe(99)
    expect(supplyEquipQuantity(makeItem({ quantity: 120 }))).toBe(99)
  })
})

describe("reasonText", () => {
  it.each([
    ["ALREADY_EQUIPPED", "這件道具已經裝備中"],
    ["BAG_FULL", "背包已滿"],
    ["EQUIPPED", "請先卸下這件裝備"],
    ["INVALID_LEVEL", "商店等級不正確"],
    ["INVALID_QUANTITY", "數量不正確"],
    ["ITEM_NOT_FOUND", "找不到這件道具"],
    ["JOB_MISMATCH", "職業不符"],
    ["NOT_ENOUGH_MONEY", "金錢不足"],
    ["NOT_EQUIPMENT", "這不是裝備"],
    ["NOT_FOR_SALE", "商店沒有販售這個品項"],
    ["NOT_USABLE", "這個道具不能直接使用"],
    ["SLOT_EMPTY", "這一欄沒有裝備"],
    ["STAT_TOO_LOW:strength", "力量不足"],
    ["STAT_TOO_LOW:intelligence", "智力不足"],
    ["STAT_TOO_LOW:agility", "敏捷不足"],
    ["STAT_TOO_LOW:spirit", "精神不足"],
    ["WRONG_STONE_LEVEL", "精鍊石等級不符"],
    ["AT_REFINE_MAX", "已達精鍊上限"],
    ["NOT_REFINE_STONE", "這不是精鍊石"],
    ["HOLE_OUT_OF_RANGE", "沒有這個孔位"],
    ["HOLE_OCCUPIED", "這個孔已經鑲嵌了魔石"],
    ["DUPLICATE_STONE", "同一件裝備不能鑲嵌同種魔石"],
    ["NOT_STONE", "這不是魔石"],
    ["HOLE_EMPTY", "這個孔沒有魔石"],
    ["MAX_HOLES", "孔數已達上限"],
    ["MISSING_TOOL:item-1378", "缺少分離魔石LV1"],
    ["MISSING_TOOL:item-3361", "缺少劣質打孔石"],
    ["MISSING_TOOL:safe-refine-stone", "缺少安全精鍊石"],
    ["MISSING_TOOL:mystery-tool", "缺少需要的道具"],
    ["MISSING_MATERIALS", "材料不足"],
    ["MISSION_INCOMPLETE", "需先完成前置任務"],
  ])("translates %s", (code, text) => {
    expect(reasonText(code)).toBe(text)
  })

  it("uses the shared error text for an unknown code", () => {
    expect(reasonText("SOMETHING_NEW")).toBe("發生錯誤，請稍後再試")
  })
})

// 規格 bag-screen「Batch sale dialog」：背包和伺服器對不上時換一句，其他照舊
test("BatchSaleFailureText_ChangedStacksGetTheirOwnText", () => {
  expect(batchSaleFailureText(["ITEM_NOT_FOUND"])).toBe("道具數量已變動")
  expect(batchSaleFailureText(["SOMETHING_NEW", "INVALID_QUANTITY"])).toBe("道具數量已變動")
  expect(batchSaleFailureText(["EQUIPPED", "INVALID_QUANTITY"])).toBe("請先卸下這件裝備")
  expect(batchSaleFailureText(["SOMETHING_NEW"])).toBe("連線失敗")
  expect(batchSaleFailureText(null)).toBe("連線失敗")
  expect(failureText(["INVALID_QUANTITY"])).toBe("數量不正確")
})

test("IsStaleSale_OnlyMissingItemsAndWrongQuantities", () => {
  expect(isStaleSale(["ITEM_NOT_FOUND"])).toBe(true)
  expect(isStaleSale(["INVALID_QUANTITY"])).toBe(true)
  expect(isStaleSale(["EQUIPPED"])).toBe(false)
  expect(isStaleSale(null)).toBe(false)
})

describe("failureText", () => {
  it("says connection failed when the server was not reached", () => {
    expect(failureText(null)).toBe("連線失敗")
  })

  it("says connection failed when no reason is known", () => {
    expect(failureText([])).toBe("連線失敗")
    expect(failureText(["SOMETHING_NEW"])).toBe("連線失敗")
  })

  it("shows only the first known reason", () => {
    expect(failureText(["SOMETHING_NEW", "BAG_FULL", "NOT_ENOUGH_MONEY"])).toBe("背包已滿")
    expect(failureText(["STAT_TOO_LOW:strength", "JOB_MISMATCH"])).toBe("力量不足")
    expect(failureText(["CONCURRENT_UPDATE"])).toBe("資料正被其他請求使用，請重試")
  })
})

describe("isUsable", () => {
  it.each([
    "StatPotion",
    "StoneBox",
    "RefineBox",
    "PetEgg",
    "ExperienceCapsule",
    "Elixir",
  ] as const)("%s 可以從背包使用", (consumable) => {
    expect(isUsable(makeItem({ category: "Consumable", consumable }))).toBe(true)
  })

  // 規格 bag-screen「A material」：材料不能使用
  it("材料不能從背包使用", () => {
    expect(isUsable(makeItem({ category: "Material", consumable: "None", name: "木材" }))).toBe(
      false,
    )
  })

  // 擴充券要在分類最後的「＋」格用，不從「使用」
  it.each(["Supply", "BagExpansion", "None"] as const)("%s 不能從背包使用", (consumable) => {
    expect(isUsable(makeItem({ category: "Consumable", consumable }))).toBe(false)
  })
})

describe("itemUseResultLines", () => {
  const nothing = { obtained: [], hatchedPet: null, buff: null }
  const now = new Date("2026-10-23T03:00:00Z")
  const used = (consumable: InventoryItem["consumable"], amount = 1) =>
    makeItem({ category: "Consumable", consumable, amount })

  it("寶箱列出抽到的道具，以空白分隔", () => {
    expect(
      itemUseResultLines(
        used("StoneBox", 2),
        {
          ...nothing,
          obtained: [
            { itemId: "stone-a", name: "攻擊魔石", category: "Stone" as const, quantity: 1 },
            { itemId: "stone-b", name: "疾風魔石", category: "Stone" as const, quantity: 1 },
          ],
        },
        now,
      ),
    ).toEqual(["恭喜抽到 攻擊魔石 疾風魔石"])
    expect(
      itemUseResultLines(
        used("RefineBox", 3),
        {
          ...nothing,
          obtained: [
            {
              itemId: "refine-3",
              name: "秘法精鍊石 Lv3",
              category: "RefineStone" as const,
              quantity: 1,
            },
          ],
        },
        now,
      ),
    ).toEqual(["恭喜抽到 秘法精鍊石 Lv3"])
  })

  // 心得書已移除；膠囊升級時改開升級彈窗，結果行不再接「，升級了！」
  it("寵物蛋與經驗膠囊", () => {
    expect(
      itemUseResultLines(
        used("PetEgg", 280),
        {
          ...nothing,
          hatchedPet: { monsterId: "monster-0", name: "流浪絨球", level: 1, personality: "Cold" },
        },
        now,
      ),
    ).toEqual(["獲得寵物 流浪絨球"])
    expect(itemUseResultLines(used("ExperienceCapsule", 20000), nothing, now)).toEqual([
      "經驗值 +20,000",
    ])
  })

  it("其他道具沒有結果行", () => {
    expect(itemUseResultLines(used("StatPotion"), nothing, now)).toEqual([])
  })

  it("密藥列出效果、倍率與持續分鐘", () => {
    const elixir = makeItem({ category: "Consumable", consumable: "Elixir", name: "經驗密藥" })
    const buff = {
      kind: "Experience",
      multiplier: 1.5,
      startsAt: new Date("2026-10-23T03:00:00Z"),
      endsAt: new Date("2026-10-23T04:00:00Z"),
      itemId: null,
      itemName: null,
    } as const
    expect(itemUseResultLines(elixir, { ...nothing, buff }, now)).toEqual([
      "經驗密藥生效：經驗 ×1.5，持續 60 分鐘",
    ])
  })

  it("裝置時鐘比伺服器慢幾秒時，一小時的密藥仍顯示 60 分鐘", () => {
    const elixir = makeItem({ category: "Consumable", consumable: "Elixir", name: "經驗密藥" })
    const buff = {
      kind: "Experience",
      multiplier: 1.5,
      startsAt: new Date("2026-10-23T03:00:00Z"),
      endsAt: new Date("2026-10-23T04:00:00Z"),
      itemId: null,
      itemName: null,
    } as const
    const slowClock = new Date("2026-10-23T02:59:58Z")
    expect(itemUseResultLines(elixir, { ...nothing, buff }, slowClock)).toEqual([
      "經驗密藥生效：經驗 ×1.5，持續 60 分鐘",
    ])
  })

  it("獸欄已滿的錯誤文案", () => {
    expect(reasonText("PETS_FULL")).toBe("獸欄已滿，放不下新的寵物了")
  })
})

// 背包詳情與商店購買卡的差值基準：同部位身上那件；失效的本來就沒有加成，當成沒穿
describe("comparisonBaseline", () => {
  const boots = makeItem({ inventoryId: 41, name: "鐵靴", category: "Foot" })

  it("uses the active worn item in that slot", () => {
    const inventory = makeInventory([], {
      equipment: [{ slot: "Foot", quantity: 1, item: boots, active: true }],
    })

    expect(comparisonBaseline(inventory, "Foot")).toBe(boots)
  })

  it("treats an inactive worn item as nothing", () => {
    const inventory = makeInventory([], {
      equipment: [{ slot: "Foot", quantity: 1, item: boots, active: false }],
    })

    expect(comparisonBaseline(inventory, "Foot")).toBeNull()
  })
})
