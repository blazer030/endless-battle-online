import { fireEvent, screen, within } from "@testing-library/react"
import { afterEach, beforeEach, expect, test, vi } from "vitest"
import keyPlaceholder from "../../assets/placeholders/items/key.svg"
import materialPlaceholder from "../../assets/placeholders/items/material.svg"
import weaponPlaceholder from "../../assets/placeholders/items/weapon.svg"
import { makeItem } from "../../test/fixtures"
import { allShown, click, pressBackground, scrollerOf, shown, wait } from "../../test/talkScreen"
import { demoApi, renderHonour } from "./honourScreenTesting"
import { demoExchanges, itemExchange } from "./testing"

beforeEach(() => {
  vi.useFakeTimers()
})
afterEach(() => {
  vi.useRealTimers()
})

const openList = async (exchanges = demoExchanges) => {
  const rendered = await renderHonour({ api: demoApi({ exchanges }) })
  await pressBackground()
  return rendered
}
const tab = async (name: string) => {
  fireEvent.click(shown("tab", name))
  await wait()
}
const rows = () => within(shown("list")).getAllByRole("button")
const rowNames = () => rows().map((row) => row.querySelector("b")?.textContent)
const filled = () =>
  allShown("tab")
    .filter((entry) => !(entry as HTMLButtonElement).disabled)
    .map((entry) => entry.textContent)
const selectedTab = () =>
  allShown("tab").find((entry) => entry.getAttribute("aria-selected") === "true")?.textContent
const medal = (name: string) =>
  within(screen.getByRole("group", { name: "勳章篩選" })).getByRole("button", {
    name: new RegExp(`^${name}`),
  })
const selectedMedals = () =>
  within(screen.getByRole("group", { name: "勳章篩選" }))
    .getAllByRole("button", { pressed: true })
    .map((entry) => entry.textContent)

// 規格 honour-screen「Tabs by reward」
test("Panel_Opened_ShowsTheFirstTabWithAnExchange", async () => {
  await openList()

  expect(allShown("tab").map((entry) => entry.textContent)).toEqual([
    "武器",
    "頭部",
    "身體",
    "手部",
    "腳部",
    "道具",
    "傭兵",
  ])
  expect(filled()).toEqual(["武器", "道具", "傭兵"])
  expect(selectedTab()).toBe("武器")
  expect(rowNames()).toEqual(["巨石槌", "破山斧", "刺心者"])

  await tab("道具")
  expect(rowNames()).toEqual(["90000HP回復劑 ×10", "劣質打孔石 ×3", "靜止鑰匙"])
  await tab("傭兵")
  expect(rowNames()).toEqual(["C級傭兵"])
})

// 規格「Short of medals」
test("Row_ShortOfAMedal_MarksItWithoutDimming", async () => {
  await openList()
  await tab("傭兵")

  const row = shown("button", /C級傭兵.*13 大陸勳章.*13 王國勳章（不足）/)
  expect(row).not.toHaveAttribute("data-unavailable")
  expect(row).toBeEnabled()
})

test("Row_CostingFiveMedals_PutsThemUnderTheName", async () => {
  await openList()
  await tab("道具")

  const row = shown("button", /^劣質打孔石/)
  const cost = within(row).getByTestId("row-cost")
  expect(cost.childElementCount).toBe(5)
  expect(within(row).getByText("劣質打孔石 ×3").parentElement).not.toContainElement(cost)
})

// 規格「Negative armour」
test("Row_WithNegativeArmour_WritesAMinusSign", async () => {
  const zero = makeItem().refineBonus
  await openList([
    itemExchange("n", "詛咒鞋", "Foot", [["item-1304", 1]], {
      item: { bonus: { ...zero, defense: -250 } },
    }),
  ])

  const row = shown("button", /^詛咒鞋/)
  expect(within(row).getByText("物理護甲")).toHaveTextContent("物理護甲-250")
  expect(row).not.toHaveTextContent("+-")
})

test("Row_WithAnUnmetRequirement_TurnsTheFrameRed", async () => {
  await openList()

  const unmet = shown("button", /^刺心者/)
  expect(within(unmet).getByText("（未達到）").parentElement).toHaveTextContent("力量435")
  expect(unmet.querySelectorAll("[data-unmet]")).toHaveLength(2)
  expect(shown("button", /^巨石槌/).querySelectorAll("[data-unmet]")).toHaveLength(0)
})

// 規格「Reward pictures」
test("Row_Picture_FollowsTheReward", async () => {
  await openList()
  const picture = (name: RegExp) => shown("button", name).querySelector("img")?.getAttribute("src")

  expect(picture(/^巨石槌/)).toBe(weaponPlaceholder)
  expect(
    within(shown("button", /^巨石槌/))
      .getByTestId("row-cost")
      .querySelector('[data-asset="items/item-1304"]'),
  ).not.toBeNull()
  await tab("道具")
  expect(picture(/^靜止鑰匙/)).toBe(keyPlaceholder)
  expect(picture(/^劣質打孔石/)).toBe(materialPlaceholder)
  await tab("傭兵")
  expect(within(shown("button", /^C級傭兵/)).getByText("C")).toBeInTheDocument()
})

// 規格「Medal filter」
test("MedalFilter_ShowsTheOwnedCounts", async () => {
  await openList()

  expect(
    within(screen.getByRole("group", { name: "勳章篩選" }))
      .getAllByRole("button")
      .map((entry) => entry.textContent),
  ).toEqual(["大陸 14", "王國 6", "雨林 3", "王城 0", "白銀 2", "全部"])
  expect(medal("王城")).toHaveAttribute("data-none")
  expect(medal("王城")).toBeEnabled()
  expect(selectedMedals()).toEqual(["全部"])
})

// 規格「One medal」「The current tab becomes empty」
test("MedalFilter_OneMedal_ListsOnlyWhatCostsIt", async () => {
  await openList()

  await click(/^王城/)

  expect(selectedMedals()).toEqual(["王城 0"])
  expect(filled()).toEqual(["道具"])
  expect(selectedTab()).toBe("道具")
  expect(rowNames()).toEqual(["劣質打孔石 ×3", "靜止鑰匙"])

  await click(/^王城/)
  expect(selectedMedals()).toEqual(["全部"])
  expect(selectedTab()).toBe("道具")
})

test("MedalFilter_All_UnselectsEveryMedal", async () => {
  await openList()
  await click(/^大陸/)
  await click(/^白銀/)
  expect(selectedMedals()).toEqual(["大陸 14", "白銀 2"])

  await click("全部")

  expect(selectedMedals()).toEqual(["全部"])
})

// 規格「All five is everything」
test("MedalFilter_TheFifthMedal_IsTheSameAsAll", async () => {
  await openList()
  for (const name of [/^大陸/, /^王國/, /^雨林/, /^王城/]) await click(name)

  await click(/^白銀/)

  expect(selectedMedals()).toEqual(["全部"])
  expect(filled()).toEqual(["武器", "道具", "傭兵"])
})

test("List_AfterChangingTheTabOrTheFilter_StartsAtTheTop", async () => {
  await openList()
  scrollerOf("勳章所").scrollTop = 200
  await tab("道具")
  expect(scrollerOf("勳章所").scrollTop).toBe(0)

  scrollerOf("勳章所").scrollTop = 200
  await click(/^王國/)
  expect(scrollerOf("勳章所").scrollTop).toBe(0)
})
