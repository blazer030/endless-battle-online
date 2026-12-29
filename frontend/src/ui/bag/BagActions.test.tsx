import { act, fireEvent, screen } from "@testing-library/react"
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest"
import { ApiError } from "../../api/client"
import type { CharacterVo } from "../../game/character"
import type { InventoryItem, InventoryVo } from "../../game/inventory"
import { makeCharacter, makeInventory, makeItem } from "../../test/fixtures"
import { pressBack } from "../../test/deviceBack"
import { InactiveQuestionGuardMilliseconds } from "../../motion/timings"
import { offlineResponse } from "../adventure/testing"
import {
  backButton,
  cardHeading,
  cardRows,
  cell,
  cellNames,
  chooseCategory,
  click,
  isSpeaking,
  openBag,
  openEquipment,
  options,
  pages,
  pressBackground,
  renderBag,
  shown,
  spoken,
  statValues,
  tab,
  wait,
} from "./bagScreenTesting"
import { bagWith, bonusOf, fighter, steelSword, usedResult, wornSword } from "./testing"

beforeEach(() => {
  vi.useFakeTimers()
})
afterEach(() => {
  vi.useRealTimers()
})

type Options = Parameters<typeof renderBag>[0]

const openCell = async (name: string, category: string, rendering: Options) => {
  const rendered = await renderBag(rendering)
  await openBag()
  await chooseCategory(category)
  await click(name)
  return rendered
}
const openPickList = async (slot: string, rendering: Options) => {
  const rendered = await renderBag(rendering)
  await openEquipment()
  fireEvent.click(shown("button", new RegExp(`^${slot} `)))
  return rendered
}

const refinedIron = { ...wornSword, inventoryId: 7, refineLevel: 3 }
const wearing = (item: InventoryItem, items: InventoryItem[] = []) =>
  bagWith(items, {
    bonus: item.bonus,
    equipment: [{ slot: "Weapon", item, active: true }],
  })
const capsule = makeItem({
  inventoryId: 63,
  itemId: "exp-capsule",
  name: "經驗膠囊",
  category: "Consumable",
  consumable: "ExperienceCapsule",
  amount: 9000,
})
const elixir = makeItem({
  inventoryId: 61,
  itemId: "elixir",
  name: "力量秘藥",
  category: "Consumable",
  consumable: "Elixir",
  amount: 1,
})
// 瀏覽器在按鈕上按 Enter：keydown 沒被擋下就送一次 click，按住時每次重複都算
const pressEnter = async (button: HTMLElement, { repeat = false } = {}) => {
  if (fireEvent.keyDown(button, { key: "Enter", repeat })) fireEvent.click(button)
  await wait()
}
const refused = (reason: string) => vi.fn().mockRejectedValue(new ApiError(409, [reason]))

// 規格「Item card actions」「Action results」
test("從格子裝備：送一次、說結果，點掉回背包頁", async () => {
  const { api, onCharacterChange } = await openCell("鋼劍", "武器", {
    inventory: bagWith([steelSword]),
    api: { equip: vi.fn().mockResolvedValue(wearing(steelSword, [wornSword])) },
  })
  onCharacterChange.mockClear()

  await click("裝備")

  expect(api.equip).toHaveBeenCalledExactlyOnceWith(steelSword.inventoryId)
  expect(spoken()).toMatchObject({
    result: "已裝備 鋼劍",
    kind: "success",
    line: "嗯，我準備好了。",
    alert: false,
  })
  expect(options()).toEqual([])
  expect(screen.getByTestId("bag-grid")).toHaveTextContent("+2")
  expect(api.getMyCharacter).toHaveBeenCalledTimes(2)
  expect(onCharacterChange).toHaveBeenCalledExactlyOnceWith(fighter)

  await pressBackground()
  expect(isSpeaking()).toBe(false)
  expect(pages()).toEqual(["背包"])
  expect(tab("武器")).toHaveAttribute("aria-selected", "true")
})

test("從清單裝備，點掉結果回裝備頁", async () => {
  await openPickList("武器", {
    inventory: wearing(steelSword, [refinedIron]),
    api: { equip: vi.fn().mockResolvedValue(wearing(refinedIron, [steelSword])) },
  })
  await click("鐵劍 +3")
  await click("裝備")
  await pressBackground()

  expect(pages()).toEqual(["裝備"])
  expect(shown("button", /^武器 /)).toHaveAccessibleName("武器 鐵劍 +3")
  expect(backButton()).toHaveTextContent("返回")
})

const ring = makeItem({
  inventoryId: 11,
  name: "戒指",
  category: "Accessory",
  bonus: bonusOf({ strength: 2 }),
})
const strong = makeCharacter({
  ...fighter,
  baseStats: { ...fighter.baseStats, strength: 24 },
})

// 規格「Equipment page」的「Values follow an action at once」
test("角色還沒重讀回來，能力區就是新的值", async () => {
  const getMyCharacter = vi
    .fn()
    .mockResolvedValueOnce(strong)
    .mockReturnValue(new Promise(() => {}))
  const { api } = await openPickList("飾品", {
    character: strong,
    inventory: bagWith([], {
      bonus: ring.bonus,
      equipment: [{ slot: "Accessory", item: ring, active: true }],
    }),
    api: {
      getMyCharacter,
      unequip: vi.fn().mockResolvedValue(bagWith([ring], { bonus: bonusOf({}), equipment: [] })),
    },
  })
  expect(statValues("力量")).toBe("26")

  await click("戒指")
  await click("卸下")
  expect(api.unequip).toHaveBeenCalledExactlyOnceWith("Accessory")
  expect(spoken()).toMatchObject({ result: "已卸下 戒指", line: "我先收進背包。" })
  await pressBackground()

  expect(statValues("力量")).toBe("24")
})

test("重讀角色失敗留著舊的；比較晚送的那次先回來時，舊的不蓋掉它", async () => {
  const answers: ((character: CharacterVo) => void)[] = []
  const later = () => new Promise<CharacterVo>((resolve) => answers.push(resolve))
  const getMyCharacter = vi
    .fn()
    .mockResolvedValueOnce(fighter)
    .mockRejectedValueOnce(new Error("連不到"))
    .mockImplementation(later)
  const { onCharacterChange } = await openCell("經驗膠囊", "道具", {
    inventory: bagWith([{ ...capsule, quantity: 9 }]),
    api: {
      getMyCharacter,
      useItem: vi.fn().mockResolvedValue(usedResult(bagWith([{ ...capsule, quantity: 9 }]))),
    },
  })
  onCharacterChange.mockClear()
  await click("使用")
  await pressBackground()
  expect(onCharacterChange).not.toHaveBeenCalled()

  const useAgain = async () => {
    await click("經驗膠囊")
    await click("使用")
    await pressBackground()
  }
  await useAgain()
  await useAgain()
  const richer = { ...fighter, money: 7 } as CharacterVo
  await act(async () => answers[1](richer))
  await act(async () => answers[0](fighter))

  expect(onCharacterChange).toHaveBeenCalledExactlyOnceWith(richer)
  expect(screen.getByTestId("bag-top-bar")).toHaveTextContent("7")
})

test("經驗膠囊與秘藥的結果；使用前結算的冒險交出去", async () => {
  const report = offlineResponse({}, { awaySeconds: 7200 })
  const onAdventureSettled = vi.fn()
  const useItem = vi
    .fn()
    .mockResolvedValueOnce(usedResult(bagWith([elixir])))
    .mockImplementation(() =>
      Promise.resolve(
        usedResult(bagWith([]), {
          offline: report,
          buff: {
            kind: "Attack",
            multiplier: 1.05,
            itemId: "elixir",
            itemName: "力量秘藥",
            startsAt: new Date(),
            endsAt: new Date(Date.now() + 7_200_000),
          },
        }),
      ),
    )
  await openCell("經驗膠囊", "道具", {
    inventory: bagWith([capsule, elixir]),
    api: { useItem },
    onAdventureSettled,
  })
  await click("使用")
  expect(spoken()).toMatchObject({ result: "使用了 經驗膠囊", line: "經驗值 +9,000。" })
  expect(onAdventureSettled).not.toHaveBeenCalled()

  await pressBackground()
  await click("力量秘藥")
  await click("使用")
  expect(spoken()).toMatchObject({
    result: "力量秘藥 生效",
    line: "物理傷害 ×1.05，持續 120 分鐘。",
  })
  expect(onAdventureSettled).toHaveBeenCalledExactlyOnceWith(report)
})

describe("失敗", () => {
  test("背包滿了：主角說，沒有彈窗，點掉回到那張卡", async () => {
    const { api } = await openCell("經驗膠囊", "道具", {
      inventory: bagWith([capsule]),
      api: { useItem: refused("BAG_FULL") },
    })
    await click("使用")

    expect(spoken()).toMatchObject({
      result: "背包已滿",
      kind: "failure",
      line: "我得先騰出一些位置。",
      alert: true,
    })
    expect(screen.queryByRole("alertdialog")).toBeNull()
    expect(api.getMyCharacter).toHaveBeenCalledOnce()

    await pressBackground()
    expect(cardHeading()).toEqual(["經驗膠囊", "道具・持有 1"])
    expect(cellNames()).toContain("經驗膠囊")
  })

  // 規格「A full stable offers the way to it」
  describe("獸欄已滿", () => {
    const egg = makeItem({
      inventoryId: 70,
      name: "草原蛋",
      category: "Consumable",
      consumable: "PetEgg",
      quantity: 2,
    })
    const useEgg = async () => {
      const opened = await openCell("草原蛋", "道具", {
        inventory: bagWith([egg]),
        api: { useItem: refused("PETS_FULL") },
      })
      await click("使用")
      return opened
    }

    // 「The background does not dismiss it」「Not now」
    test("點背景沒有反應，「先不要」回背包頁，蛋還在", async () => {
      const { api, onOpenStable } = await useEgg()
      expect(spoken()).toMatchObject({
        result: "獸欄已滿",
        kind: "failure",
        line: "牠沒地方住了，／我得先去獸欄整理一下。",
        alert: true,
      })
      expect(options()).toEqual(["去獸欄", "先不要"])

      await pressBackground()
      expect(options()).toEqual(["去獸欄", "先不要"])

      await click("先不要")
      expect(isSpeaking()).toBe(false)
      expect(pages()).toEqual(["背包"])
      expect(cell("草原蛋")).toHaveTextContent("×2")
      expect(api.useItem).toHaveBeenCalledOnce()
      expect(onOpenStable).not.toHaveBeenCalled()
    })

    // 規格 device-back-key「The bag's full stable question」
    test("返回鍵等同「先不要」", async () => {
      const { onOpenStable } = await useEgg()

      pressBack()
      await wait()
      expect(isSpeaking()).toBe(false)
      expect(pages()).toEqual(["背包"])
      expect(onOpenStable).not.toHaveBeenCalled()
    })

    test("「去獸欄」帶著蛋的分類離開", async () => {
      const { onOpenStable } = await useEgg()

      await click("去獸欄")
      expect(onOpenStable).toHaveBeenCalledExactlyOnceWith("Consumable")
    })
  })

  test("沒連到伺服器：連線失敗", async () => {
    await openCell("鋼劍", "武器", {
      inventory: bagWith([steelSword]),
      api: { equip: vi.fn().mockRejectedValue(new TypeError("Failed to fetch")) },
    })
    await click("裝備")

    expect(spoken()).toMatchObject({ result: "連線失敗", kind: "failure", alert: true })
  })
})

test("等待時選項外觀不變，再按不會送第二次，取消也沒作用", async () => {
  let answer: (inventory: InventoryVo) => void = () => {}
  const equip = vi.fn().mockReturnValue(
    new Promise<InventoryVo>((resolve) => {
      answer = resolve
    }),
  )
  await openCell("鋼劍", "武器", { inventory: bagWith([steelSword]), api: { equip } })
  await click("裝備")
  await click("裝備")
  await click("取消")
  expect(equip).toHaveBeenCalledOnce()
  expect(options()).toEqual(["裝備", "賣出", "取消"])

  answer(wearing(steelSword, [wornSword]))
  await wait()
  expect(spoken().result).toBe("已裝備 鋼劍")
})

// 規格「Question before equipment becomes inactive」
describe("會失效的提問", () => {
  const agile = makeCharacter({
    ...fighter,
    baseStats: { strength: 0, intelligence: 0, agility: 48, spirit: 0 },
  })
  const needs = (agility: number) => ({ strength: 0, intelligence: 0, agility, spirit: 0 })
  const agilityRing = makeItem({
    inventoryId: 1,
    name: "敏捷戒指",
    category: "Accessory",
    bonus: bonusOf({ agility: 5 }),
  })
  const boots = makeItem({
    inventoryId: 2,
    name: "疾風靴",
    category: "Foot",
    refineLevel: 2,
    requires: needs(50),
  })
  const helmet = makeItem({ inventoryId: 3, name: "皮帽", category: "Head" })
  const amulet = makeItem({ inventoryId: 4, name: "護符", category: "Accessory" })
  const equipped = (item: InventoryItem, slot: "Accessory" | "Foot" | "Head", active = true) => ({
    slot,
    item,
    active,
  })
  const dressed = makeInventory([amulet], {
    bonus: bonusOf({ agility: 5 }),
    equipment: [
      equipped(agilityRing, "Accessory"),
      equipped(boots, "Foot"),
      equipped(helmet, "Head"),
    ],
  })
  const unequip = () =>
    vi.fn().mockResolvedValue(
      makeInventory([amulet, agilityRing], {
        equipment: [equipped(boots, "Foot", false), equipped(helmet, "Head")],
      }),
    )

  test("換上會讓靴子失效：先問，不送請求", async () => {
    const { api } = await openCell("護符", "飾品", { character: agile, inventory: dressed })
    await click("裝備")

    expect(api.equip).not.toHaveBeenCalled()
    expect(spoken()).toMatchObject({
      result: "有裝備會失效",
      kind: "warning",
      line: "換上的話，／我就用不了這些了。",
    })
    expect(cardRows()).toEqual(["疾風靴 +2腳部"])
    expect(options()).toEqual(["裝備", "取消"])
    expect(screen.queryByRole("alertdialog")).toBeNull()
    expect(screen.queryByRole("dialog")).toBeNull()
  })

  test("取消回到那張卡，不送請求", async () => {
    const { api } = await openPickList("飾品", { character: agile, inventory: dressed })
    await click("敏捷戒指")
    await click("卸下")
    expect(spoken().line).toBe("拿下來的話，／我就用不了這些了。")

    await click("取消")

    expect(cardHeading()).toEqual(["敏捷戒指", "飾品・裝備中"])
    expect(api.unequip).not.toHaveBeenCalled()
  })

  // 提問的確認鈕跟卡片的主要按鈕在同一個位置：開卡那一下的連點、按住 Enter 都不算確認
  test("提問剛出現時的第二下不算確認，看到之後再按才算", async () => {
    const { api } = await openPickList("飾品", {
      character: agile,
      inventory: dressed,
      api: { unequip: unequip() },
    })
    await click("敏捷戒指")
    await click("卸下")
    await wait(InactiveQuestionGuardMilliseconds - 1)
    await click("卸下")
    expect(api.unequip).not.toHaveBeenCalled()
    expect(spoken().result).toBe("有裝備會失效")

    await wait(1)
    await click("卸下")
    expect(api.unequip).toHaveBeenCalledExactlyOnceWith("Accessory")
  })

  test("按住 Enter 不會連帶確認", async () => {
    const { api } = await openPickList("飾品", { character: agile, inventory: dressed })
    await click("敏捷戒指")
    await pressEnter(shown("button", "卸下"))
    expect(spoken().result).toBe("有裝備會失效")

    await wait(InactiveQuestionGuardMilliseconds)
    await pressEnter(shown("button", "卸下"), { repeat: true })

    expect(api.unequip).not.toHaveBeenCalled()
    expect(spoken().result).toBe("有裝備會失效")
  })

  test("確認送一次，之後不再問", async () => {
    const { api } = await openPickList("飾品", {
      character: agile,
      inventory: dressed,
      api: { unequip: unequip() },
    })
    await click("敏捷戒指")
    await click("卸下")
    await wait(InactiveQuestionGuardMilliseconds)
    await click("卸下")

    expect(api.unequip).toHaveBeenCalledExactlyOnceWith("Accessory")
    expect(spoken()).toMatchObject({ result: "已卸下 敏捷戒指", line: "我先收進背包。" })
    await pressBackground()
    expect(isSpeaking()).toBe(false)
    expect(pages()).toEqual(["裝備"])
  })

  // 用了道具之後角色在背景重讀：判斷會不會失效要用重讀回來的那一份
  describe("角色還在重讀", () => {
    const agileEnough = { ...agile, baseStats: { ...agile.baseStats, agility: 60 } } as CharacterVo
    const withCapsule = { ...dressed, bag: makeInventory([amulet, capsule]).bag }
    const useCapsuleThenEquip = async (getMyCharacter: () => Promise<CharacterVo>) => {
      const rendered = await openCell("經驗膠囊", "道具", {
        character: agileEnough,
        inventory: withCapsule,
        api: { getMyCharacter, useItem: vi.fn().mockResolvedValue(usedResult(dressed)) },
      })
      await click("使用")
      await pressBackground()
      await chooseCategory("飾品")
      await click("護符")
      await click("裝備")
      return rendered
    }

    test("等它回來才判斷", async () => {
      let answer: (character: CharacterVo) => void = () => undefined
      const { api } = await useCapsuleThenEquip(
        vi
          .fn()
          .mockResolvedValueOnce(agileEnough)
          .mockReturnValueOnce(new Promise((resolve) => (answer = resolve))),
      )
      expect(api.equip).not.toHaveBeenCalled()
      expect(cardHeading()).toEqual(["護符", "飾品"])

      await act(async () => answer(agile))
      await wait(1000)

      expect(spoken().result).toBe("有裝備會失效")
      expect(api.equip).not.toHaveBeenCalled()
    })

    test("那次沒讀到就再讀一次", async () => {
      const { api } = await useCapsuleThenEquip(
        vi
          .fn()
          .mockResolvedValueOnce(agileEnough)
          .mockRejectedValueOnce(new Error("連不到"))
          .mockResolvedValueOnce(agile),
      )

      expect(spoken().result).toBe("有裝備會失效")
      expect(api.equip).not.toHaveBeenCalled()
    })

    test("還是讀不到：連線失敗，不送出，點掉回到那張卡", async () => {
      const { api } = await useCapsuleThenEquip(
        vi.fn().mockResolvedValueOnce(agileEnough).mockRejectedValue(new Error("連不到")),
      )

      expect(spoken()).toMatchObject({ result: "連線失敗", kind: "failure" })
      expect(api.equip).not.toHaveBeenCalled()
      await pressBackground()
      expect(cardHeading()).toEqual(["護符", "飾品"])
    })
  })

  test.each([
    ["沒有裝備會失效", true],
    ["靴子本來就失效", false],
  ])("%s：直接送", async (_, active) => {
    const { api } = await openPickList("頭部", {
      character: agile,
      inventory: makeInventory([], {
        equipment: [
          equipped(active ? { ...boots, requires: needs(10) } : boots, "Foot", active),
          equipped(helmet, "Head"),
        ],
      }),
      api: { unequip: vi.fn().mockResolvedValue(makeInventory([helmet])) },
    })
    await click("皮帽")
    await click("卸下")

    expect(api.unequip).toHaveBeenCalledExactlyOnceWith("Head")
    expect(spoken().result).toBe("已卸下 皮帽")
  })
})
