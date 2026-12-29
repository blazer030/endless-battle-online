import { screen } from "@testing-library/react"
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest"
import monsterPlaceholder from "../../assets/placeholders/monsters.svg"
import { ApiError } from "../../api/client"
import { RangeSeparator, type HatchedPet, type InventoryItem } from "../../game/inventory"
import { makeHatchedPet, makeItem, makeLevelUpReport, makeObtainedItem } from "../../test/fixtures"
import { offlineResponse } from "../adventure/testing"
import type { BagScreenApi } from "./BagScreen"
import {
  cardText,
  cell,
  cellNames,
  chooseCategory,
  click,
  gained,
  isSpeaking,
  openBag,
  options,
  pages,
  portrait,
  pressBackground,
  renderBag,
  shown,
  spoken,
} from "./bagScreenTesting"
import { bagWith, usedResult } from "./testing"

beforeEach(() => {
  vi.useFakeTimers()
})
afterEach(() => {
  vi.useRealTimers()
})

const use = async (
  item: InventoryItem,
  useItem: BagScreenApi["useItem"],
  onAdventureSettled?: () => void,
) => {
  const rendered = await renderBag({
    inventory: bagWith([item]),
    api: { useItem },
    onAdventureSettled,
  })
  await openBag()
  await chooseCategory("道具")
  await click(item.name)
  await click("使用")
  return rendered
}

const boxOf = (name: string, quantity: number, consumable: "StoneBox" | "RefineBox" = "StoneBox") =>
  makeItem({
    inventoryId: 60,
    itemId: "box",
    name,
    category: "Consumable",
    consumable,
    amount: 1,
    quantity,
  })
// 進背包的那一件，效果由它來
const stoneOf = (name: string, strength: number) => {
  const { refineBonus: zero } = makeItem()
  return makeItem({
    inventoryId: 70 + strength,
    itemId: `stone-${name}`,
    name,
    category: "Stone",
    stone: {
      kind: null,
      random: false,
      fixed: { ...zero, strength },
      minimum: null,
      maximum: null,
    },
  })
}
const strengthStone = stoneOf("力量魔石LV1", 10)
const largeStone = stoneOf("力量魔石LV2", 20)
const refineStone = makeItem({
  inventoryId: 90,
  itemId: "stone-初級精鍊石",
  name: "初級精鍊石",
  category: "RefineStone",
  refineStoneLevel: 1,
  refineRanges: [{ stat: "strength", minimum: 1, maximum: 2 }],
})
const opened = (box: InventoryItem, left: number, stones: InventoryItem[]) =>
  usedResult(bagWith([...(left > 0 ? [{ ...box, quantity: left }] : []), ...stones]), {
    obtained: stones.map(({ name, category }) => makeObtainedItem(name, { category })),
  })
const shownStrength = {
  picture: "items/stone-力量魔石LV1",
  name: "力量魔石LV1",
  tags: ["力量+10"],
}
const shownLarge = {
  picture: "items/stone-力量魔石LV2",
  name: "力量魔石LV2",
  tags: ["力量+20"],
}
const shownRefine = {
  picture: "items/stone-初級精鍊石",
  name: "初級精鍊石",
  tags: [`力量+1${RangeSeparator}2`],
}

// 規格「Opening a box」
describe("開箱", () => {
  test.each([
    {
      box: boxOf("魔石寶箱", 3),
      left: 2,
      stones: [strengthStone],
      seen: [shownStrength],
      line: "我拿到這個！／剩 2 個，還要開嗎？",
      choices: ["再開一個", "收好"],
    },
    {
      box: boxOf("大魔石寶箱", 1),
      left: 0,
      stones: [strengthStone, largeStone],
      seen: [shownStrength, shownLarge],
      line: "我拿到這些！",
      choices: [],
    },
    {
      box: boxOf("精鍊寶盒", 2, "RefineBox"),
      left: 1,
      stones: [refineStone],
      seen: [shownRefine],
      line: "我拿到這個！／剩 1 個，還要開嗎？",
      choices: ["再開一個", "收好"],
    },
  ])("$box.name 剩 $left 個", async ({ box, left, stones, seen, line, choices }) => {
    const { api } = await use(box, vi.fn().mockResolvedValue(opened(box, left, stones)))

    expect(api.useItem).toHaveBeenCalledExactlyOnceWith(60)
    expect(spoken()).toEqual({
      name: "收尾者",
      result: `打開了 ${box.name}`,
      kind: "success",
      line,
      alert: false,
    })
    expect(gained()).toEqual(seen)
    expect(portrait()).not.toBeVisible()
    expect(options()).toEqual(choices)
  })

  // Scenario「An entry with a quantity above one」
  test("同一種得到兩個：一張圖，名稱後寫數量", async () => {
    const box = boxOf("大魔石寶箱", 1)
    const result = {
      ...opened(box, 0, [strengthStone]),
      obtained: [makeObtainedItem("力量魔石LV1", { category: "Stone", quantity: 2 })],
    }
    await use(box, vi.fn().mockResolvedValue(result))

    expect(gained()).toEqual([{ ...shownStrength, name: "力量魔石LV1 ×2" }])
    expect(spoken().line).toBe("我拿到這些！")
  })

  test("最後一個：點背景回背包頁", async () => {
    const box = boxOf("精鍊寶盒", 1, "RefineBox")
    await use(box, vi.fn().mockResolvedValue(opened(box, 0, [refineStone])))
    expect(spoken().line).toBe("我拿到這個！")
    await pressBackground()

    expect(isSpeaking()).toBe(false)
    expect(pages()).toEqual(["背包"])
    expect(cellNames()).toEqual(["擴充道具欄"])
  })

  test("再開一個只顯示新的結果；收好關掉", async () => {
    const box = boxOf("魔石寶箱", 3)
    const { api } = await use(
      box,
      vi
        .fn()
        .mockResolvedValueOnce(opened(box, 2, [strengthStone]))
        .mockResolvedValueOnce(opened(box, 1, [largeStone])),
    )
    await click("再開一個")

    expect(api.useItem).toHaveBeenCalledTimes(2)
    expect(gained()).toEqual([shownLarge])
    expect(spoken().line).toBe("我拿到這個！／剩 1 個，還要開嗎？")

    await click("收好")
    expect(isSpeaking()).toBe(false)
    expect(pages()).toEqual(["背包"])
  })

  // 重新掛上，出現的動畫才會再播一次
  test("連續開到一樣的，當成新的結果再出現一次", async () => {
    const box = boxOf("魔石寶箱", 3)
    await use(
      box,
      vi
        .fn()
        .mockResolvedValueOnce(opened(box, 2, [strengthStone]))
        .mockResolvedValueOnce(opened(box, 1, [strengthStone])),
    )
    const first = shown("list", "得到的東西")
    await click("再開一個")

    expect(gained()).toEqual([shownStrength])
    expect(shown("list", "得到的東西")).not.toBe(first)
  })

  test("再開一個失敗：東西收掉、說失敗，點掉回背包頁", async () => {
    const box = boxOf("魔石寶箱", 3)
    await use(
      box,
      vi
        .fn()
        .mockResolvedValueOnce(opened(box, 2, [strengthStone]))
        .mockRejectedValueOnce(new ApiError(409, ["BAG_FULL"])),
    )
    await click("再開一個")

    expect(spoken()).toMatchObject({ result: "背包已滿", kind: "failure" })
    expect(gained()).toEqual([])
    expect(portrait()).toBeVisible()
    await pressBackground()
    expect(isSpeaking()).toBe(false)
    expect(pages()).toEqual(["背包"])
  })
})

// 規格「Hatching an egg」
describe("孵蛋", () => {
  const eggs = (quantity: number) =>
    makeItem({
      inventoryId: 61,
      itemId: "egg",
      name: "中央平原的蛋",
      category: "Consumable",
      consumable: "PetEgg",
      eggPlaceName: "中央平原",
      quantity,
    })
  const hatched = (left: number, pet: Partial<HatchedPet> = {}) =>
    usedResult(bagWith(left > 0 ? [eggs(left)] : []), { hatchedPet: makeHatchedPet(pet) })
  const wolf = { monsterId: "monster-4", name: "草原狼", level: 4, personality: "Cold" } as const

  test("孵出來的寵物站在中間，還有蛋時可以接著孵", async () => {
    const { api } = await use(eggs(3), vi.fn().mockResolvedValue(hatched(2)))

    expect(api.useItem).toHaveBeenCalledExactlyOnceWith(61)
    expect(spoken()).toEqual({
      name: "收尾者",
      result: "孵出了 香茅史萊姆",
      kind: "success",
      line: "以後請多指教！／蛋還有 2 顆，要接著孵嗎？",
      alert: false,
    })
    expect(gained()).toEqual([
      {
        picture: "monsters/monster-3",
        name: "香茅史萊姆",
        tags: ["Lv 2", "積極　物理傷害+10%"],
      },
    ])
    expect(portrait()).not.toBeVisible()
    expect(options()).toEqual(["再孵一個", "收好"])
  })

  test.each([
    ["Common", "香茅史萊姆"],
    ["Uncommon", "香茅史萊姆"],
    ["Rare", "香茅史萊姆稀有"],
    ["Legendary", "香茅史萊姆傳說"],
  ] as const)("%s 的名牌", async (rarity, name) => {
    await use(eggs(1), vi.fn().mockResolvedValue(hatched(0, { rarity })))

    expect(gained()[0]?.name).toBe(name)
  })

  test("最後一顆：沒有選項，點背景回背包頁", async () => {
    await use(eggs(1), vi.fn().mockResolvedValue(hatched(0)))
    expect(spoken().line).toBe("以後請多指教！")
    expect(options()).toEqual([])
    await pressBackground()

    expect(isSpeaking()).toBe(false)
    expect(pages()).toEqual(["背包"])
    expect(cellNames()).toEqual(["擴充道具欄"])
  })

  test("再孵一個只顯示新的那隻；收好關掉", async () => {
    const { api } = await use(
      eggs(3),
      vi.fn().mockResolvedValueOnce(hatched(2)).mockResolvedValueOnce(hatched(1, wolf)),
    )
    await click("再孵一個")

    expect(api.useItem).toHaveBeenCalledTimes(2)
    expect(gained()).toEqual([
      { picture: "monsters/monster-4", name: "草原狼", tags: ["Lv 4", "冷酷　魔法傷害+10%"] },
    ])
    expect(spoken().line).toBe("以後請多指教！／蛋還有 1 顆，要接著孵嗎？")

    await click("收好")
    expect(isSpeaking()).toBe(false)
    expect(pages()).toEqual(["背包"])
  })

  test("孵到一半獸欄滿了：寵物收掉、說失敗，「先不要」回背包頁", async () => {
    await use(
      eggs(3),
      vi
        .fn()
        .mockResolvedValueOnce(hatched(2))
        .mockRejectedValueOnce(new ApiError(409, ["PETS_FULL"])),
    )
    await click("再孵一個")

    expect(spoken()).toMatchObject({
      result: "獸欄已滿",
      kind: "failure",
      line: "牠沒地方住了，／我得先去獸欄整理一下。",
    })
    expect(options()).toEqual(["去獸欄", "先不要"])
    expect(gained()).toEqual([])
    await click("先不要")
    expect(isSpeaking()).toBe(false)
    expect(pages()).toEqual(["背包"])
    expect(cell("中央平原的蛋")).toHaveTextContent("×2")
  })

  test("怪物沒有圖就用怪物佔位圖", async () => {
    await use(eggs(1), vi.fn().mockResolvedValue(hatched(0, { monsterId: "no-such-monster" })))

    expect(shown("list", "得到的東西").querySelector("img")?.getAttribute("src")).toBe(
      monsterPlaceholder,
    )
    expect(gained()[0]).toMatchObject({ name: "香茅史萊姆", tags: ["Lv 2", "積極　物理傷害+10%"] })
  })
})

// 規格 level-up-popup「Level-up popup after an item gives levels」
describe("用道具升級", () => {
  const capsule = makeItem({
    inventoryId: 63,
    name: "經驗膠囊",
    category: "Consumable",
    consumable: "ExperienceCapsule",
    amount: 9000,
    quantity: 2,
  })
  const after = bagWith([{ ...capsule, quantity: 1 }])
  const gain = (report: Parameters<typeof makeLevelUpReport>[0]) =>
    vi.fn().mockResolvedValue(usedResult(after, { levelUp: makeLevelUpReport(report) }))

  test("升兩級：主角說，卡片只列有成長的", async () => {
    await use(
      capsule,
      gain({
        levelBefore: 11,
        levelAfter: 13,
        proficiency: 800,
        proficiencyLevelBefore: 3,
        proficiencyLevelAfter: 3,
        growth: { strength: 4, intelligence: 0, agility: 2, spirit: 0 },
        maxHealthPointsGrowth: 1200,
        maxManaPointsGrowth: 0,
      }),
    )

    expect(screen.queryByRole("dialog")).toBeNull()
    expect(spoken()).toMatchObject({
      result: "升到 Lv 13",
      kind: "success",
      line: "我又變強了！",
    })
    expect(cardText()).toBe("戰士熟練度+800力量+4敏捷+2HP 上限+1,200")
    expect(options()).toEqual([])

    await pressBackground()
    expect(pages()).toEqual(["背包"])
    expect(screen.getByTestId("bag-grid")).toHaveTextContent("×1")
  })

  test("熟練度等級與奧義", async () => {
    await use(
      capsule,
      gain({ proficiencyLevelBefore: 3, proficiencyLevelAfter: 4, masterySkillName: "破軍" }),
    )

    expect(cardText()).toContain("等級 Lv 3 → Lv 4習得奧義破軍")
  })

  test("沒加熟練度就沒有那一段", async () => {
    await use(capsule, gain({ proficiency: 0 }))

    expect(cardText()).toMatch(/^力量/)
  })

  test("離開期間的升級不在背包說", async () => {
    const report = offlineResponse({ levelUp: makeLevelUpReport() }, { awaySeconds: 7200 })
    const onAdventureSettled = vi.fn()
    await use(
      capsule,
      vi.fn().mockResolvedValue(usedResult(after, { offline: report })),
      onAdventureSettled,
    )

    expect(spoken()).toMatchObject({ result: "使用了 經驗膠囊", line: "經驗值 +9,000。" })
    expect(gained()).toEqual([])
    expect(onAdventureSettled).toHaveBeenCalledExactlyOnceWith(report)
  })
})
