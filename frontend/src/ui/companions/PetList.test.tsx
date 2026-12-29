import { afterEach, beforeEach, expect, test, vi } from "vitest"
import { fireEvent, within } from "@testing-library/react"
import { makePet, makePets } from "../../test/fixtures"
import {
  allShown,
  click,
  isPanelShown,
  openStable,
  renderCompanions,
  shown,
  wait,
} from "./companionsScreenTesting"
import { createCompanionsApi } from "./testing"

beforeEach(() => {
  vi.useFakeTimers()
})
afterEach(() => {
  vi.useRealTimers()
})

const breeze = makePet({ id: 1, name: "小風", level: 12, carried: true, rarity: "Common" })
const flame = makePet({ id: 2, name: "阿焰", level: 40, rarity: "Rare" })
const bubble = makePet({ id: 3, name: "泡泡", level: 3, rarity: "Common" })

const openList = async (pets = [breeze, flame, bubble]) => {
  const rendered = await renderCompanions({ api: createCompanionsApi(makePets(pets)) })
  if (pets.length > 0) await openStable()
  return rendered
}
const rowNames = () =>
  allShown("button", { name: / Lv \d+$/ }).map((row) => row.getAttribute("aria-label"))
const sortBy = async (name: string) => {
  await click(/^排序：/)
  fireEvent.click(shown("option", name))
  await wait()
}

// 規格 companions-screen「Pet list」
test("PetList_ShowsTheCountAndEachPet", async () => {
  await openList([
    breeze,
    { ...flame, species: "熔岩幼龍", personality: "Cold", activationPercent: 24 },
    { ...bubble, name: "綠風蜂", species: "綠風蜂" },
  ])

  expect(shown("region", "寵物")).toHaveTextContent("3 / 50")
  expect(shown("button", "小風 Lv 12")).toHaveAccessibleDescription(/攜帶中/)
  const rare = shown("button", "阿焰 Lv 40")
  expect(rare).toHaveAccessibleDescription(/稀有.*冷酷.*登場率\s*24\.0%.*熔岩幼龍/)
  expect(rare).not.toHaveAccessibleDescription(/攜帶中/)
  // 名字就是物種時不重複寫；普通不掛稀有度標籤
  expect(shown("button", "綠風蜂 Lv 3")).not.toHaveAccessibleDescription(/綠風蜂|普通/)
})

test("PetList_ShowsTheMonsterPicture", async () => {
  await openList([{ ...flame, monsterId: "monster-20" }])

  const picture = within(shown("button", "阿焰 Lv 40")).getByAltText("")
  expect(picture).toHaveAttribute("data-asset", "monsters/monster-20")
  for (let index = 0; index < 3; index += 1) fireEvent.error(picture)
  expect(picture).toHaveAttribute("data-placeholder")
})

// 規格「The carried pet stays on top」
test("PetList_CarriedPetStaysOnTop", async () => {
  await openList()
  expect(rowNames()).toEqual(["小風 Lv 12", "阿焰 Lv 40", "泡泡 Lv 3"])

  await click("稀有")
  expect(rowNames()).toEqual(["小風 Lv 12", "阿焰 Lv 40"])
})

// 規格「Reversing the order」與每個排序的第一個方向
test("PetList_SortMenu_ChoosesAndReverses", async () => {
  await openList()

  await sortBy("等級")
  expect(rowNames()).toEqual(["小風 Lv 12", "泡泡 Lv 3", "阿焰 Lv 40"])
  await sortBy("取得順序")
  expect(rowNames()).toEqual(["小風 Lv 12", "泡泡 Lv 3", "阿焰 Lv 40"])
  await sortBy("稀有度")
  expect(rowNames()).toEqual(["小風 Lv 12", "阿焰 Lv 40", "泡泡 Lv 3"])
})

// 規格「A filter with no pet is disabled」
test("PetList_FilterWithNoOtherPet_IsDisabled", async () => {
  await openList([{ ...flame, carried: true }, bubble])

  expect(shown("button", "稀有")).toBeDisabled()
  expect(shown("button", "普通")).toBeEnabled()
})

// 規格「The chosen filter stays enabled」
test("PetList_TheChosenFilterStaysEnabled", async () => {
  const { api } = await openList()
  vi.mocked(api.releasePet).mockResolvedValue(makePets([breeze, bubble]))

  await click("稀有")
  await click("阿焰 Lv 40")
  await click("放生")
  await click("放生")
  await click("繼續")

  const rare = shown("button", "稀有")
  expect(rare).toBeEnabled()
  expect(rare).toHaveAttribute("aria-pressed", "true")
  expect(rowNames()).toEqual(["小風 Lv 12"])
  expect(shown("region", "寵物")).toHaveTextContent("沒有符合的寵物")
})

test("PetList_WithoutPets_SaysTheStableIsEmpty", async () => {
  await renderCompanions({ api: createCompanionsApi(makePets([])), origin: "bag" })

  expect(shown("region", "寵物")).toHaveTextContent("獸欄是空的")
  expect(allShown("button", { name: "全部" })).toHaveLength(0)
})

test("PetList_OnlyTheCarriedPet_SaysNoneMatches", async () => {
  await openList([breeze])

  expect(rowNames()).toEqual(["小風 Lv 12"])
  expect(shown("region", "寵物")).toHaveTextContent("沒有符合的寵物")
})

// 規格「Pages under a list opened from the bag」；篩選與排序留著
test("PetList_OpensAPetAndKeepsTheViewOnTheWayBack", async () => {
  const { onBack } = await renderCompanions({
    api: createCompanionsApi(makePets([breeze, flame, bubble])),
    origin: "bag",
  })
  await click("普通")
  await sortBy("等級")

  await click("泡泡 Lv 3")
  expect(isPanelShown("寵物")).toBe(false)
  expect(isPanelShown("泡泡")).toBe(true)
  await click("寵物")
  expect(rowNames()).toEqual(["小風 Lv 12", "泡泡 Lv 3"])
  expect(shown("button", "普通")).toHaveAttribute("aria-pressed", "true")

  await click("背包")
  expect(onBack).toHaveBeenCalledOnce()
})
