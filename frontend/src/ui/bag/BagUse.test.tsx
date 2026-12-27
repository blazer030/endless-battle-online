import { screen } from "@testing-library/react"
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest"
import { ApiError } from "../../api/client"
import type { InventoryItem, ObtainedItem } from "../../game/inventory"
import { makeItem, makeLevelUpReport, makeObtainedItem } from "../../test/fixtures"
import { offlineResponse } from "../adventure/testing"
import type { BagScreenApi } from "./BagTalkScreen"
import {
  cardRows,
  cardText,
  cellNames,
  chooseCategory,
  click,
  isSpeaking,
  openBag,
  options,
  pages,
  pressBackground,
  renderBag,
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
const opened = (box: InventoryItem, left: number, obtained: ObtainedItem[]) =>
  usedResult(bagWith(left > 0 ? [{ ...box, quantity: left }] : []), { obtained })

// 規格「Opening a box」
describe("開箱", () => {
  test.each([
    {
      box: boxOf("魔石寶箱", 3),
      left: 2,
      names: ["火之魔石"],
      line: "我拿到這些！／剩 2 個，還要開嗎？",
      choices: ["再開一個", "收好"],
    },
    {
      box: boxOf("大魔石寶箱", 1),
      left: 0,
      names: ["火之魔石", "水之魔石"],
      line: "我拿到這些！",
      choices: [],
    },
    {
      box: boxOf("精鍊寶盒", 2, "RefineBox"),
      left: 1,
      names: ["初級精鍊石"],
      line: "我拿到這些！／剩 1 個，還要開嗎？",
      choices: ["再開一個", "收好"],
    },
  ])("$box.name 剩 $left 個", async ({ box, left, names, line, choices }) => {
    const { api } = await use(
      box,
      vi.fn().mockResolvedValue(
        opened(
          box,
          left,
          names.map((name) => makeObtainedItem(name)),
        ),
      ),
    )

    expect(api.useItem).toHaveBeenCalledExactlyOnceWith(60)
    expect(spoken()).toEqual({
      name: "收尾者",
      result: `打開了 ${box.name}`,
      kind: "success",
      line,
      alert: false,
    })
    expect(cardRows()).toEqual(names.map((name) => `${name}×1`))
    expect(options()).toEqual(choices)
  })

  test("最後一個：點背景回背包頁", async () => {
    const box = boxOf("精鍊寶盒", 1, "RefineBox")
    await use(box, vi.fn().mockResolvedValue(opened(box, 0, [makeObtainedItem("初級精鍊石")])))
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
        .mockResolvedValueOnce(opened(box, 2, [makeObtainedItem("火之魔石")]))
        .mockResolvedValueOnce(opened(box, 1, [makeObtainedItem("水之魔石")])),
    )
    await click("再開一個")

    expect(api.useItem).toHaveBeenCalledTimes(2)
    expect(cardRows()).toEqual(["水之魔石×1"])
    expect(spoken().line).toBe("我拿到這些！／剩 1 個，還要開嗎？")

    await click("收好")
    expect(isSpeaking()).toBe(false)
    expect(pages()).toEqual(["背包"])
  })

  test("再開一個失敗：卡片收掉、說失敗，點掉回背包頁", async () => {
    const box = boxOf("魔石寶箱", 3)
    await use(
      box,
      vi
        .fn()
        .mockResolvedValueOnce(opened(box, 2, [makeObtainedItem("火之魔石")]))
        .mockRejectedValueOnce(new ApiError(409, ["BAG_FULL"])),
    )
    await click("再開一個")

    expect(spoken()).toMatchObject({ result: "背包已滿", kind: "failure" })
    expect(screen.queryByTestId("talk-card")).toBeNull()
    await pressBackground()
    expect(isSpeaking()).toBe(false)
    expect(pages()).toEqual(["背包"])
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
    expect(onAdventureSettled).toHaveBeenCalledExactlyOnceWith(report)
  })
})
