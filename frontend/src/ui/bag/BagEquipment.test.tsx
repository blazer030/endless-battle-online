import { fireEvent, screen, within } from "@testing-library/react"
import { afterEach, beforeEach, expect, test, vi } from "vitest"
import { makeCharacter, makeItem, makeJobChoice } from "../../test/fixtures"
import {
  allShown,
  backButton,
  click,
  equipmentPage,
  goBack,
  openBag,
  openEquipment,
  pages,
  pressBackground,
  renderBag,
  shown,
  statValues,
} from "./bagScreenTesting"
import { bagWith, bonusOf, demoBag, fighter, smallSupply, steelSword } from "./testing"

beforeEach(() => {
  vi.useFakeTimers()
})
afterEach(() => {
  vi.useRealTimers()
})

const ironSword = makeItem({
  inventoryId: 20,
  itemId: "iron-sword",
  name: "鐵劍",
  refineLevel: 3,
  contentOrder: 1,
  bonus: bonusOf({ attack: 8 }),
})
const staff = makeItem({
  inventoryId: 21,
  itemId: "staff",
  name: "木杖",
  contentOrder: 2,
  jobId: "job-7",
  requires: { strength: 0, intelligence: 10, agility: 0, spirit: 0 },
  bonus: bonusOf({ magicAttack: 30 }),
})
const wornSteel = { ...steelSword, refineLevel: 2, bonus: bonusOf({ attack: 28 }) }
const potions = { ...smallSupply, inventoryId: 30, quantity: 24 }
const boots = makeItem({
  inventoryId: 31,
  itemId: "boots",
  name: "疾風靴",
  category: "Foot",
  bonus: bonusOf({ evasion: 120, defense: 3 }),
})
const wearing = (overrides: Parameters<typeof bagWith>[1] = {}, items = [ironSword, staff]) =>
  bagWith(items, {
    equipment: [
      { slot: "Weapon", quantity: 1, item: wornSteel, active: true },
      { slot: "Supply", quantity: 24, item: potions, active: true },
    ],
    ...overrides,
  })

const mageJob = () => vi.fn().mockResolvedValue([makeJobChoice({ id: "job-7", name: "術士" })])

const row = (name: string) => shown("button", new RegExp(`^${name} `))
// 列上的標籤，名稱與數值之間補一個空白
const tagsIn = (element: HTMLElement) =>
  [...element.querySelectorAll("span")]
    .filter((span) => span.children.length === 1 && span.firstElementChild?.tagName === "B")
    .map((span) => `${span.firstChild?.textContent} ${span.querySelector("b")?.textContent}`)
const listed = () =>
  within(shown("list", /^可以換上的/))
    .getAllByRole("button")
    .map((button) => button.querySelector("b")?.textContent)

// 規格「Equipment page」
test("能力區的值跟角色回應的一樣", async () => {
  await renderBag({ inventory: demoBag() })
  await openEquipment()

  const { stats } = fighter
  const text = (value: number) => value.toLocaleString("en-US")
  for (const [label, value] of [
    ["HP", stats.maxHealthPoints],
    ["SP", stats.maxManaPoints],
    ["力量", stats.strength],
    ["智力", stats.intelligence],
    ["敏捷", stats.agility],
    ["精神", stats.spirit],
    ["命中", stats.hit],
    ["迴避", stats.evasion],
    ["魔法抵抗", stats.magicResistance],
    ["異常狀態抵抗", stats.statusResistance],
  ] as const)
    expect(statValues(label), label).toBe(text(value))
  expect(statValues("傷害")).toEqual([text(stats.physicalDamage), text(stats.magicDamage)])
  expect(statValues("護甲")).toEqual([text(stats.physicalArmor), text(stats.magicArmor)])
  expect(statValues("暴擊")).toEqual([text(stats.physicalCritical), text(stats.magicCritical)])
  expect(statValues("暴擊抵抗")).toEqual([
    text(stats.physicalCriticalResistance),
    text(stats.magicCriticalResistance),
  ])
})

test("能力區的值有千分位", async () => {
  await renderBag({ character: makeCharacter({ ...fighter, baseMaxHealthPoints: 12_345 }) })
  await openEquipment()

  expect(statValues("HP")).toBe("12,345")
})

// 規格 job-mastery-rewards「The bag shows the same strength as the character page」：(22＋50)×1.1＝79.2
test("能力區算進熟練度等級的加成", async () => {
  await renderBag({
    character: makeCharacter({
      ...fighter,
      baseStats: { ...fighter.baseStats, strength: 22 },
    }),
    inventory: bagWith([], {
      bonus: bonusOf({}),
      equipment: [],
      jobBonuses: [{ target: "Strength", kind: "Percent", value: 10 }],
      proficiencyLevelBonuses: Array.from({ length: 5 }, () => ({
        target: "Strength" as const,
        kind: "Flat" as const,
        value: 10,
      })),
    }),
  })
  await openEquipment()

  expect(statValues("力量")).toBe("79")
})

test("七列依部位順序：有裝備的、空的、補給", async () => {
  await renderBag({ inventory: wearing() })
  await openEquipment()

  const rows = within(equipmentPage()).getAllByRole("button")
  expect(rows).toHaveLength(7)
  expect(row("武器")).toHaveAccessibleName("武器 鋼劍 +2")
  expect(tagsIn(row("武器"))).toEqual(["物理攻擊 +28"])
  expect(row("頭部")).toHaveAccessibleName("頭部 沒有頭部裝備")
  expect(row("補給")).toHaveAccessibleName("補給 小補給藥劑 ×24")
  expect(tagsIn(row("補給"))).toEqual(["HP +50", "SP +25"])
})

test("按空的部位開那個部位的清單", async () => {
  await renderBag({ inventory: wearing() })
  await openEquipment()

  fireEvent.click(row("頭部"))

  expect(pages()).toEqual(["頭部"])
  expect(backButton()).toHaveTextContent("裝備")
  expect(screen.getByText("沒有別的可以換")).toBeInTheDocument()
  expect(shown("region", "頭部")).not.toHaveTextContent("裝備中")
})

// 規格「Inactive equipment is marked in the bag」
test("失效的靴子：標「失效」、標籤劃掉", async () => {
  await renderBag({
    inventory: wearing({ equipment: [{ slot: "Foot", quantity: 1, item: boots, active: false }] }),
  })
  await openEquipment()

  const foot = row("腳部")
  expect(foot).toHaveTextContent("失效")
  expect(foot.querySelector("[data-unmet]")).not.toBeNull()
  expect(foot.querySelector("[data-struck]")).toHaveTextContent("物理護甲+3迴避+120")
  expect(row("武器")).not.toHaveTextContent("失效")

  fireEvent.click(foot)
  expect(shown("button", "疾風靴")).toHaveTextContent("失效")
  expect(shown("region", "腳部")).not.toHaveTextContent("裝備中")
})

// 規格「Equipment pick list」
test("清單：身上那件釘在上面，下面是背包裡的", async () => {
  await renderBag({ inventory: wearing() })
  await openEquipment()
  fireEvent.click(row("武器"))

  expect(shown("button", "鋼劍 +2")).toHaveTextContent("裝備中")
  expect(within(shown("list", "可以換上的武器")).queryByText("鋼劍 +2")).toBeNull()
  expect(listed()).toEqual(["鐵劍 +3", "木杖"])
})

test("條件不足的標出來，照樣能按", async () => {
  await renderBag({ inventory: wearing(), api: { getJobs: mageJob() } })
  await openEquipment()
  fireEvent.click(row("武器"))

  const staffRow = shown("button", "木杖")
  expect(staffRow).toBeEnabled()
  expect(staffRow).toHaveTextContent("需要職業術士（未達到）智力10（未達到）")
  expect(staffRow.querySelectorAll("[data-unmet]")).toHaveLength(3)
  expect(shown("button", "鐵劍 +3")).not.toHaveTextContent("需要")
})

// 名稱在背景讀：沒讀到也不擋住背包，顯示「—」，背包有變時再讀一次
test("職業名稱讀不到時寫「—」，不寫編號；背包變了再讀", async () => {
  const getJobs = mageJob().mockRejectedValueOnce(new Error("連不到"))
  await renderBag({
    inventory: wearing(),
    api: { getJobs, unequip: vi.fn().mockResolvedValue(wearing({ equipment: [] })) },
  })
  await openEquipment()
  fireEvent.click(row("武器"))
  expect(shown("button", "木杖")).toHaveTextContent("需要職業—（未達到）")

  await click("鋼劍 +2")
  await click("卸下")
  await pressBackground()
  fireEvent.click(row("武器"))

  expect(shown("button", "木杖")).toHaveTextContent("需要職業術士（未達到）")
  expect(getJobs).toHaveBeenCalledTimes(2)
})

test("沒有限其他職業的道具就不讀職業", async () => {
  const own = { ...staff, jobId: fighter.jobId }
  const { api } = await renderBag({ inventory: wearing({}, [ironSword, own]) })
  await openEquipment()
  fireEvent.click(row("武器"))

  expect(shown("button", "木杖")).toHaveTextContent(`需要職業${fighter.jobName}智力10`)
  expect(api.getJobs).not.toHaveBeenCalled()
})

test("補給的清單只有補給品", async () => {
  const others = [
    makeItem({ inventoryId: 40, name: "力量秘藥", category: "Consumable", consumable: "Elixir" }),
    makeItem({ inventoryId: 41, name: "魔石寶箱", category: "Consumable", consumable: "StoneBox" }),
  ]
  await renderBag({ inventory: wearing({}, [{ ...smallSupply, quantity: 37 }, ...others]) })
  await openEquipment()
  fireEvent.click(row("補給"))

  expect(listed()).toEqual(["小補給藥劑"])
  expect(shown("list", "可以換上的補給")).toHaveTextContent("×37")
  expect(allShown("button", { name: "小補給藥劑" })[0]).toHaveTextContent("×24")
})

// 規格「Entrance and places」
test("從清單回裝備頁，捲動位置不變", async () => {
  await renderBag({ inventory: wearing() })
  await openEquipment()
  screen.getByTestId("equipment-rows").scrollTop = 120
  fireEvent.click(row("飾品"))

  await goBack()

  expect(pages()).toEqual(["裝備"])
  expect(screen.getByTestId("equipment-rows").scrollTop).toBe(120)
})

// 規格「Sorting」
test("清單跟背包頁用同一份排序", async () => {
  await renderBag({ inventory: wearing({}, [staff, ironSword]) })
  await openBag()
  await click("排序：種類")
  fireEvent.click(shown("option", "物理攻擊"))
  await goBack()
  await openEquipment()
  fireEvent.click(row("武器"))
  expect(listed()).toEqual(["鐵劍 +3", "木杖"])

  await click("排序：物理攻擊")
  fireEvent.click(shown("option", "魔法攻擊"))
  expect(listed()).toEqual(["木杖", "鐵劍 +3"])

  await goBack()
  await goBack()
  await openBag()
  expect(shown("button", "排序：魔法攻擊")).toBeInTheDocument()
  await click("排序：魔法攻擊")
  expect(shown("option", "魔法攻擊")).toHaveAttribute("aria-selected", "true")
})

test("排序選單開著就離開，再開同一個部位時是關的", async () => {
  await renderBag({ inventory: wearing() })
  await openEquipment()
  fireEvent.click(row("武器"))
  await click("排序：種類")
  await goBack()

  fireEvent.click(row("武器"))

  expect(allShown("listbox")).toEqual([])
  expect(screen.queryByTestId("sort-mask")).toBeNull()
})
