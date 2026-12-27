import { holeStones } from "./forgeRules"
import { describe, expect, it } from "vitest"
import { emptyBonus, makeInventory, makeItem, noSources } from "../test/fixtures"
import type { DropPlace, RefineStoneSource } from "./forge"
import { missingStones, refineCard, refineHeading, socketCard } from "./forgeCards"
import { ForgeTools } from "./inventory"

const refineStone = (
  inventoryId: number,
  itemId: string,
  name: string,
  level: number,
  quantity: number,
) =>
  makeItem({
    inventoryId,
    itemId,
    name,
    category: "RefineStone",
    refineStoneLevel: level,
    quantity,
    refineRanges: [{ stat: "attack", minimum: 1, maximum: 3 }],
  })
const tool = (inventoryId: number, itemId: string, quantity: number) =>
  makeItem({ inventoryId, itemId, name: itemId, category: "Material", quantity })

const plain: DropPlace = {
  placeId: 1,
  placeName: "平原",
  areaId: "central",
  subPlace: null,
  recommendedMinimum: 1,
}
const catalogStone = (
  kind: number,
  series: string,
  level: number,
  drops: readonly DropPlace[] = [],
): RefineStoneSource => ({
  itemId: `${series}-${level}`,
  name: `${series}精鍊石LV${level}`,
  level,
  kind,
  refineRanges: [{ stat: "attack", minimum: level, maximum: level + 2 }],
  drops,
  sources: { ...noSources, drops },
})
const levels = (kind: number, series: string, drops: readonly DropPlace[] = []) =>
  [1, 2, 3, 4].map((level) => catalogStone(kind, series, level, level === 1 ? drops : []))
const catalog = [...levels(1, "白", [plain]), ...levels(2, "黑"), ...levels(3, "紅", [plain])]

describe("refineHeading", () => {
  it("部位後面接上限；穿著的寫在中間", () => {
    const item = makeItem({ name: "彎刀", refineLevel: 2, refineMax: 5 })

    expect(refineHeading(item, false)).toEqual({ title: "彎刀 +2", subtitle: "武器・上限 +5" })
    expect(refineHeading(item, true).subtitle).toBe("武器・裝備中・上限 +5")
  })
})

describe("missingStones", () => {
  const item = (refineLevel: number) => makeItem({ inventoryId: 1, refineLevel, refineMax: 7 })

  it("缺 Lv 1：列出有掉落地點的 Lv 1 精鍊石", () => {
    const missing = missingStones(makeInventory([item(0)]), catalog, item(0))

    expect(missing?.heading).toBe("Lv 1 精鍊石")
    expect(missing?.rows).toEqual([
      {
        itemId: "白-1",
        name: "白精鍊石LV1",
        effect: "物理攻擊\u00A0+1\u2060～\u20603",
        drops: [plain],
        merge: null,
      },
      expect.objectContaining({ name: "紅精鍊石LV1", drops: [plain] }),
    ])
  })

  it("缺更高級：低一級夠兩顆的排前面、可以去合成", () => {
    const inventory = makeInventory([
      item(3),
      refineStone(20, "白-3", "白精鍊石LV3", 3, 1),
      refineStone(21, "紅-3", "紅精鍊石LV3", 3, 4),
    ])

    const missing = missingStones(inventory, catalog, item(3))

    expect(missing?.heading).toBe("Lv 4 精鍊石")
    expect(missing?.rows.map(({ name, drops, merge }) => ({ name, drops, merge }))).toEqual([
      {
        name: "紅精鍊石LV4",
        drops: [],
        merge: { text: "紅精鍊石LV3 4/2", stoneInventoryId: 21 },
      },
      {
        name: "白精鍊石LV4",
        drops: [],
        merge: { text: "白精鍊石LV3 1/2", stoneInventoryId: null },
      },
    ])
  })

  it("不會掉的種類，背包有低一級的就列；沒有就不列", () => {
    const inventory = makeInventory([item(3), refineStone(22, "黑-3", "黑精鍊石LV3", 3, 1)])

    expect(missingStones(inventory, catalog, item(3))?.rows.map((row) => row.name)).toEqual([
      "白精鍊石LV4",
      "黑精鍊石LV4",
      "紅精鍊石LV4",
    ])
    expect(
      missingStones(makeInventory([item(3)]), catalog, item(3))?.rows.map((row) => row.name),
    ).toEqual(["白精鍊石LV4", "紅精鍊石LV4"])
  })

  it("背包有下一級的精鍊石或已到上限時不列", () => {
    const owned = makeInventory([item(0), refineStone(23, "黑-1", "黑精鍊石LV1", 1, 1)])

    expect(missingStones(owned, catalog, item(0))).toBeNull()
    expect(missingStones(makeInventory([item(7)]), catalog, item(7))).toBeNull()
  })
})

describe("refineCard", () => {
  const sword = makeItem({
    inventoryId: 1,
    name: "彎刀",
    refineLevel: 1,
    refineMax: 7,
    refineBonus: { ...emptyBonus, attack: 3 },
  })
  const red = refineStone(10, "red-2", "紅精鍊石LV2", 2, 4)
  const green = refineStone(11, "green-2", "綠精鍊石LV2", 2, 2)
  const redLevel3 = refineStone(12, "red-3", "紅精鍊石LV3", 3, 5)

  it("選的那顆不在清單時，先改選跟上一次同一種的，沒有才選第一顆", () => {
    const inventory = makeInventory([sword, red, green])
    const selection = { stoneId: "green-1", useSafeStone: false }

    expect(refineCard(inventory, sword, selection, "綠精鍊石LV1").selectedStone?.name).toBe(
      "綠精鍊石LV2",
    )
    expect(refineCard(inventory, sword, selection, "白精鍊石LV1").selectedStone?.name).toBe(
      "紅精鍊石LV2",
    )
    expect(refineCard(inventory, sword, selection).selectedStone?.name).toBe("紅精鍊石LV2")
  })

  it("只列背包裡下一級的精鍊石與持有數", () => {
    const card = refineCard(makeInventory([sword, red, green, redLevel3]), sword, {
      stoneId: null,
      useSafeStone: false,
    })

    expect([card.current, card.next, card.rate, card.bonus]).toEqual([
      "+1",
      "+2",
      "成功率 81%",
      "物理攻擊\u00A0+3",
    ])
    expect(card.stones.map((stone) => [stone.name, stone.effect, stone.owned])).toEqual([
      ["紅精鍊石LV2", "物理攻擊\u00A0+1\u2060～\u20603", "持有 4"],
      ["綠精鍊石LV2", "物理攻擊\u00A0+1\u2060～\u20603", "持有 2"],
    ])
    expect(card.emptyText).toBeNull()
    expect(card.sealDisabled).toBe(false)
  })

  it("同種精鍊石分兩格時合併持有數，送出用第一格", () => {
    const card = refineCard(
      makeInventory([sword, red, refineStone(13, "red-2", "紅精鍊石LV2", 2, 3)]),
      sword,
      { stoneId: null, useSafeStone: false },
    )

    expect(card.stones.map((stone) => [stone.owned, stone.inventoryId])).toEqual([["持有 7", 10]])
  })

  it("沒選或選的不在清單時選第一顆；選了別顆就用那顆", () => {
    const inventory = makeInventory([sword, red, green])

    expect(
      refineCard(inventory, sword, { stoneId: null, useSafeStone: false }).selectedStone?.itemId,
    ).toBe("red-2")
    expect(
      refineCard(inventory, sword, { stoneId: "red-3", useSafeStone: false }).selectedStone?.itemId,
    ).toBe("red-2")
    expect(
      refineCard(inventory, sword, { stoneId: "green-2", useSafeStone: false }).selectedStone
        ?.itemId,
    ).toBe("green-2")
  })

  it("精鍊成功後同一張卡換成新下一級的石頭", () => {
    const refined = makeItem({ ...sword, refineLevel: 2 })

    const card = refineCard(makeInventory([refined, red, redLevel3]), refined, {
      stoneId: "red-2",
      useSafeStone: false,
    })

    expect([card.current, card.next, card.rate]).toEqual(["+2", "+3", "成功率 71%"])
    expect(card.selectedStone?.itemId).toBe("red-3")
  })

  it("成功率拆成數字，低於 50% 標成低，到上限寫「—」", () => {
    const rateOf = (refineLevel: number) => {
      const item = makeItem({ ...sword, refineLevel })
      const card = refineCard(makeInventory([item]), item, { stoneId: null, useSafeStone: false })
      return [card.ratePercent, card.rateLow]
    }

    expect(rateOf(1)).toEqual(["81%", false])
    expect(rateOf(5)).toEqual(["41%", true])
    expect(rateOf(7)).toEqual(["—", false])
  })

  it("沒有下一級的石頭：寫句子、印章停用", () => {
    const item = makeItem({
      inventoryId: 2,
      name: "皮帽",
      category: "Head",
      refineLevel: 3,
      refineMax: 7,
    })

    const card = refineCard(makeInventory([item, red]), item, {
      stoneId: null,
      useSafeStone: false,
    })

    expect(card.stones).toEqual([])
    expect(card.emptyText).toBe("背包裡沒有 Lv 4 精鍊石。")
    expect(card.sealDisabled).toBe(true)
  })

  it("到上限：顯示「上限」、不列石頭、印章停用；沒加成時寫「無」", () => {
    const item = makeItem({
      inventoryId: 2,
      name: "皮帽",
      category: "Head",
      refineLevel: 4,
      refineMax: 4,
    })

    const card = refineCard(makeInventory([item]), item, { stoneId: null, useSafeStone: false })

    expect([card.next, card.rate, card.bonus, card.emptyText, card.sealDisabled]).toEqual([
      "上限",
      null,
      "無",
      null,
      true,
    ])
  })

  it("安全精鍊石：持有數、沒有時停用也不會勾", () => {
    const withSafe = refineCard(
      makeInventory([sword, red, tool(20, ForgeTools.safeRefineStone, 2)]),
      sword,
      {
        stoneId: null,
        useSafeStone: true,
      },
    )
    const without = refineCard(makeInventory([sword, red]), sword, {
      stoneId: null,
      useSafeStone: true,
    })

    expect([withSafe.safeStone.owned, withSafe.safeStone.disabled, withSafe.safeStone.on]).toEqual([
      "持有 2",
      false,
      true,
    ])
    expect([without.safeStone.owned, without.safeStone.disabled, without.safeStone.on]).toEqual([
      "持有 0",
      true,
      false,
    ])
  })
})

describe("socketCard", () => {
  const damage = makeItem({
    inventoryId: 30,
    itemId: "damage-stone",
    name: "傷害魔石",
    category: "Stone",
    quantity: 2,
    stone: {
      kind: null,
      random: false,
      fixed: { ...emptyBonus, attack: 5 },
      minimum: null,
      maximum: null,
    },
  })
  const spirit = makeItem({
    inventoryId: 31,
    itemId: "spirit-stone",
    name: "精神魔石",
    category: "Stone",
    stone: {
      kind: null,
      random: false,
      fixed: { ...emptyBonus, spirit: 4 },
      minimum: null,
      maximum: null,
    },
  })
  const staff = makeItem({
    inventoryId: 1,
    name: "木杖",
    holes: 3,
    sockets: [
      {
        hole: 1,
        stoneId: "damage-stone",
        stoneName: "傷害魔石",
        kind: null,
        rolled: { ...emptyBonus, attack: 5 },
      },
    ],
  })
  const ring = makeItem({ inventoryId: 2, name: "銅戒", category: "Accessory", holes: 0 })

  it("格子上的孔：每個孔的魔石，最多 4 個", () => {
    expect(holeStones(staff)).toEqual(["damage-stone", null, null])
    expect(holeStones(ring)).toEqual([])
    expect(holeStones({ ...staff, holes: 6 })).toHaveLength(4)
  })

  it("每個孔一列：魔石名稱與效果，或「空孔」", () => {
    const card = socketCard(makeInventory([damage]), staff, null)

    expect(
      card.holes.map((hole) => [hole.hole, hole.name, hole.effect, hole.filled, hole.stoneId]),
    ).toEqual([
      [1, "傷害魔石", "物理攻擊\u00A0+5", true, "damage-stone"],
      [2, "空孔", "", false, null],
      [3, "空孔", "", false, null],
    ])
    expect(card.noHoleText).toBeNull()
    expect(card.gems).toEqual([])
    expect(card.remover).toBeNull()
  })

  it("點空孔：列背包裡的魔石，這件已經鑲的那種停用", () => {
    const card = socketCard(makeInventory([damage, spirit]), staff, 2)

    expect(card.holes[1].open).toBe(true)
    expect(
      card.gems.map((gem) => [gem.itemId, gem.name, gem.effect, gem.owned, gem.disabled, gem.note]),
    ).toEqual([
      ["damage-stone", "傷害魔石", "物理攻擊\u00A0+5", "持有 2", true, "這件已經鑲了一顆"],
      ["spirit-stone", "精神魔石", "精神\u00A0+4", "持有 1", false, null],
    ])
    expect(card.noGemText).toBeNull()
  })

  describe("重複判斷", () => {
    const attackStone = (inventoryId: number, level: number, fixed: number) =>
      makeItem({
        inventoryId,
        itemId: `attack-${level}`,
        name: `物理攻擊魔石LV${level}`,
        category: "Stone",
        stone: {
          kind: "physicalAttack",
          random: false,
          fixed: { ...emptyBonus, attack: fixed },
          minimum: null,
          maximum: null,
        },
      })
    const disabledOf = (item: typeof staff, ...bag: (typeof damage)[]) =>
      socketCard(makeInventory(bag), item, 2).gems.map((gem) => [gem.itemId, gem.disabled])

    it("disables every level of a kind the item already holds", () => {
      const holding = {
        ...staff,
        sockets: [{ ...staff.sockets[0], stoneId: "attack-1", kind: "physicalAttack" }],
      }

      expect(
        disabledOf(holding, attackStone(41, 1, 10), attackStone(42, 3, 50), damage, spirit),
      ).toEqual([
        ["attack-1", true],
        ["attack-3", true],
        ["damage-stone", false],
        ["spirit-stone", false],
      ])
    })

    it("compares stones without a kind by item", () => {
      expect(disabledOf(staff, damage, spirit, attackStone(41, 1, 10))).toEqual([
        ["damage-stone", true],
        ["spirit-stone", false],
        ["attack-1", false],
      ])
    })
  })

  it("點空孔但背包沒有魔石", () => {
    const card = socketCard(makeInventory([]), staff, 2)

    expect(card.gems).toEqual([])
    expect(card.noGemText).toBe("背包裡沒有魔石。")
  })

  it("點有魔石的孔：拆下列，沒有分離魔石時停用", () => {
    const withRemover = socketCard(makeInventory([tool(40, ForgeTools.stoneRemover, 3)]), staff, 1)
    const without = socketCard(makeInventory([]), staff, 1)

    expect(withRemover.remover).toEqual({
      name: "分離魔石LV1",
      detail: "持有 3・回收 24%",
      disabled: false,
    })
    expect(without.remover?.disabled).toBe(true)
    expect(withRemover.gems).toEqual([])
  })

  it("沒有孔的飾品寫「沒有孔。」，有打孔石就能鑽", () => {
    const card = socketCard(makeInventory([tool(41, ForgeTools.holeDriller, 1)]), ring, null)

    expect(card.noHoleText).toBe("沒有孔。")
    expect(card.drill).toEqual({
      name: "劣質打孔石",
      owned: "持有 1",
      rate: "成功率 8%",
      holes: "0 / 4",
      disabled: false,
    })
  })

  it("孔已滿或沒有打孔石時鑽孔停用", () => {
    const full = makeItem({ ...staff, holes: 4 })

    expect(
      socketCard(makeInventory([tool(41, ForgeTools.holeDriller, 1)]), full, null).drill,
    ).toMatchObject({
      rate: "孔已滿",
      holes: "4 / 4",
      disabled: true,
    })
    expect(socketCard(makeInventory([]), staff, null).drill.disabled).toBe(true)
  })

  it("打開的孔超出孔數時當作沒打開", () => {
    expect(socketCard(makeInventory([damage]), ring, 1).holes).toEqual([])
    expect(socketCard(makeInventory([damage]), ring, 1).gems).toEqual([])
  })
})
