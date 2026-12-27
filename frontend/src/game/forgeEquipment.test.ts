import { describe, expect, it } from "vitest"
import { emptyBonus, makeInventory, makeItem, noSources } from "../test/fixtures"
import type { RefineStoneSource } from "./forge"
import { equipmentRows, holePage, refinePage, socketPage } from "./forgeEquipment"
import { ForgeTools, type EquippedItem, type InventoryItem } from "./inventory"

const staff = makeItem({
  inventoryId: 1,
  itemId: "staff",
  name: "木杖",
  refineLevel: 1,
  refineMax: 3,
  refineBonus: { ...emptyBonus, magicAttack: 6 },
  holes: 3,
  sockets: [
    {
      hole: 1,
      stoneId: "attack-1",
      stoneName: "物理攻擊魔石LV1",
      kind: "physicalAttack",
      rolled: { ...emptyBonus, attack: 5 },
    },
  ],
})
const wear = (item: InventoryItem, active = true): EquippedItem => ({
  slot: item.category as EquippedItem["slot"],
  quantity: 1,
  item,
  active,
})
const refineStone = (id: number, name: string, level: number, quantity: number) =>
  makeItem({
    inventoryId: id,
    itemId: name,
    name,
    category: "RefineStone",
    refineStoneLevel: level,
    quantity,
    refineRanges: [{ stat: "spirit", minimum: 6, maximum: 7 }],
  })
const magicStone = (id: number, name: string, kind: string | null, quantity = 1) =>
  makeItem({
    inventoryId: id,
    itemId: name,
    name,
    category: "Stone",
    quantity,
    stone: {
      kind,
      random: false,
      fixed: { ...emptyBonus, attack: 10 },
      minimum: null,
      maximum: null,
    },
  })
const driller = makeItem({
  inventoryId: 90,
  itemId: ForgeTools.holeDriller,
  category: "Material",
  quantity: 1,
})
const catalogued = (level: number, kind: number): RefineStoneSource => ({
  itemId: `stone-${level}-${kind}`,
  name: `第${kind}種精鍊石LV${level}`,
  level,
  kind,
  refineRanges: [{ stat: "spirit", minimum: 6, maximum: 7 }],
  sources: noSources,
})

describe("equipmentRows", () => {
  it("身上的在前、背包照順序，只列選到的分類", () => {
    const bag = [
      makeItem({ inventoryId: 3, name: "長杖" }),
      makeItem({ inventoryId: 4, category: "Head" }),
      makeItem({ inventoryId: 2, name: "短杖" }),
    ]

    const rows = equipmentRows(makeInventory(bag, { equipment: [wear(staff)] }), "socket", "Weapon")

    expect(rows.worn.map((row) => [row.title, row.status])).toEqual([["木杖 +1", "裝備中"]])
    expect(rows.bag.map((row) => [row.title, row.status])).toEqual([
      ["長杖", null],
      ["短杖", null],
    ])
  })

  it("精鍊列：目前的精鍊加成與上限；到上限的變淡", () => {
    const finished = makeItem({ inventoryId: 2, refineLevel: 3, refineMax: 3 })

    const { bag } = equipmentRows(makeInventory([staff, finished]), "refine", "Weapon")

    expect(bag[0]).toMatchObject({
      side: "上限 +3",
      dimmed: false,
      tags: [{ kind: "stat", name: "魔法攻擊", value: "+6", negative: false }],
    })
    expect(bag[1]).toMatchObject({ side: "已達上限", dimmed: true, tags: [] })
  })

  it("鑲嵌列：魔石合計的效果與孔數；沒有孔的變淡", () => {
    const ring = makeItem({ inventoryId: 9, category: "Accessory", holes: 0 })
    const inventory = makeInventory([ring], { equipment: [wear(staff)] })

    expect(equipmentRows(inventory, "socket", "Weapon").worn[0]).toMatchObject({
      side: "孔 1/3",
      dimmed: false,
      tags: [{ kind: "stat", name: "物理攻擊", value: "+5", negative: false }],
    })
    expect(equipmentRows(inventory, "socket", "Accessory").bag[0]).toMatchObject({
      side: "無孔",
      dimmed: true,
    })
  })

  it("精鍊加成裡的穿甲也列出來", () => {
    const spear = makeItem({ refineLevel: 1, refineBonus: { ...emptyBonus, armorPenetration: 4 } })
    const inventory = makeInventory([spear])

    expect(equipmentRows(inventory, "refine", "Weapon").bag[0].tags).toEqual([
      { kind: "stat", name: "穿甲", value: "+4", negative: false },
    ])
  })

  it("身上失效的標「失效」、圖框紅", () => {
    const boots = makeItem({ category: "Foot" })
    const inventory = makeInventory([], { equipment: [wear(boots, false)] })

    expect(equipmentRows(inventory, "refine", "Foot").worn[0]).toMatchObject({
      status: "失效",
      unmet: true,
    })
  })
})

describe("refinePage", () => {
  const stones = [refineStone(20, "紅精鍊石LV2", 2, 4), refineStone(21, "綠精鍊石LV2", 2, 2)]
  const catalogue = [catalogued(1, 1), catalogued(2, 2), catalogued(2, 1), catalogued(3, 1)]

  it("列背包裡下一級的精鍊石與成功率", () => {
    const inventory = makeInventory([staff, ...stones, refineStone(22, "紅精鍊石LV3", 3, 1)])

    const page = refinePage(staff, inventory, catalogue)

    expect(page.heading).toEqual({ title: "Lv 2 精鍊石", note: "成功率 81%", warning: false })
    expect(page.stones.map((row) => [row.name, row.side])).toEqual([
      ["紅精鍊石LV2", "持有 4"],
      ["綠精鍊石LV2", "持有 2"],
    ])
    expect(page.stones[0].tags).toEqual([
      { kind: "stat", name: "精神", value: "+6\u2060～\u20607", negative: false },
    ])
    expect(page.catalogue).toEqual([])
  })

  it("成功率低於 50% 是警示", () => {
    const item = makeItem({ refineLevel: 5, refineMax: 9 })

    expect(refinePage(item, makeInventory([item]), []).heading).toMatchObject({
      title: "Lv 6 精鍊石",
      note: "成功率 41%",
      warning: true,
    })
  })

  it("到上限時不列東西", () => {
    const item = makeItem({ refineLevel: 3, refineMax: 3 })

    expect(refinePage(item, makeInventory([item, ...stones]), catalogue)).toEqual({
      heading: { title: "已達上限 +3" },
      stones: [],
      catalogue: [],
    })
  })

  it("背包沒有這一級：寫一句，照目錄順序列出這一級全部", () => {
    const page = refinePage(staff, makeInventory([staff]), catalogue)

    expect(page.heading).toMatchObject({ empty: "背包裡沒有 Lv 2 精鍊石" })
    expect(page.catalogue.map(({ itemId }) => itemId)).toEqual(["stone-2-2", "stone-2-1"])
  })
})

describe("socketPage", () => {
  it("一孔一列：有魔石的可拆、空的可鑲", () => {
    const page = socketPage(staff, makeInventory([staff, driller]))

    expect(page.heading).toEqual({ title: "孔", note: "3 / 4", empty: undefined })
    expect(page.holes).toEqual([
      {
        hole: 1,
        stoneId: "attack-1",
        name: "物理攻擊魔石LV1",
        side: "拆下",
        tags: [{ kind: "stat", name: "物理攻擊", value: "+5", negative: false }],
      },
      { hole: 2, stoneId: null, name: "空孔", side: "鑲嵌", tags: [] },
      { hole: 3, stoneId: null, name: "空孔", side: "鑲嵌", tags: [] },
    ])
    expect(page.drill).toEqual({ text: "成功率 8%" })
  })

  it("沒有孔、沒有打孔石、孔滿了", () => {
    const ring = makeItem({ holes: 0 })
    const full = makeItem({ holes: 4 })

    expect(socketPage(ring, makeInventory([driller]))).toMatchObject({
      heading: { note: "0 / 4", empty: "沒有孔" },
      drill: { text: "成功率 8%" },
    })
    expect(socketPage(ring, makeInventory([])).drill).toMatchObject({ reason: "沒有打孔石" })
    expect(socketPage(full, makeInventory([driller])).drill).toBeNull()
  })
})

describe("holePage", () => {
  it("這件已經有同一種的魔石不能選：有種類的不看等級，沒有種類的比道具", () => {
    const stones = [
      magicStone(40, "物理攻擊魔石LV1", "physicalAttack"),
      magicStone(41, "物理攻擊魔石LV3", "physicalAttack", 2),
      magicStone(42, "生命魔石LV1", "maxHealthPoints"),
    ]

    const page = holePage(staff, 2, makeInventory(stones))

    expect(page.heading).toEqual({ title: "第 2 孔", empty: undefined })
    expect(page.stones.map((row) => [row.name, row.side, row.duplicate])).toEqual([
      ["物理攻擊魔石LV1", "持有 1", true],
      ["物理攻擊魔石LV3", "持有 2", true],
      ["生命魔石LV1", "持有 1", false],
    ])
  })

  it("沒有魔石", () => {
    expect(holePage(staff, 2, makeInventory([])).heading.empty).toBe("背包裡沒有魔石")
  })
})
