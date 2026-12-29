import { describe, expect, test } from "vitest"
import { makePet } from "../test/fixtures"
import { defaultFeedingView, feedingPreview, feedingRows, toggleFedPet } from "./petFeeding"

// 普通寵物給的經驗是 100 × 等級
const common = (id: number, name: string, level: number, carried = false) =>
  makePet({ id, name, level, carried, absorbWorth: 100 * level })

const breeze = makePet({ id: 1, name: "小風", level: 10, experience: 0 })
const bubble = common(2, "泡泡", 2)
const shell = common(3, "殼殼", 3)

// 規格 companions-screen「Feeding pets to a pet」
describe("feedingPreview", () => {
  // 規格「Selecting several pets」
  test("SeveralPets_AddsTheirWorthAndKeepsTheLevelWhenNotEnough", () => {
    expect(feedingPreview(breeze, [breeze, bubble, shell], [2, 3])).toEqual({
      fed: [bubble, shell],
      worth: 500,
      levelBefore: 10,
      levelAfter: 10,
      experienceAfter: "500 / 1,000",
      reachesHighest: false,
    })
  })

  // 規格「Enough to reach the highest level」
  test("EnoughForTheHighestLevel_SaysSoAndWritesMax", () => {
    const nearly = makePet({ id: 1, level: 149, experience: 0, maxLevel: 150 })
    const stored = common(2, "甲", 149)
    expect(feedingPreview(nearly, [nearly, stored], [2])).toMatchObject({
      levelBefore: 149,
      levelAfter: 150,
      experienceAfter: "MAX",
      reachesHighest: true,
    })
  })
})

describe("toggleFedPet", () => {
  test("PressedAgain_IsNoLongerSelected", () => {
    const both = toggleFedPet(toggleFedPet([], 2), 3)
    expect(both).toEqual([2, 3])
    expect(toggleFedPet(both, 2)).toEqual([3])
  })
})

const summary = (rows: ReturnType<typeof feedingRows>) =>
  rows.map(({ pet, selected, disabled }) => [pet.name, selected, disabled])

describe("feedingRows", () => {
  test("FirstView_ListsTheOthersLowestLevelFirstAndTheCarriedLastAndDisabled", () => {
    const carried = common(4, "攜帶的", 1, true)
    const rows = feedingRows(breeze, [breeze, shell, carried, bubble], defaultFeedingView, [3])
    expect(summary(rows)).toEqual([
      ["泡泡", false, false],
      ["殼殼", true, false],
      ["攜帶的", false, true],
    ])
  })

  test("TheFedPetIsTheCarriedOne_IsNotListed", () => {
    const eater = { ...breeze, carried: true }
    expect(summary(feedingRows(eater, [eater, bubble], defaultFeedingView, []))).toEqual([
      ["泡泡", false, false],
    ])
  })

  // 規格「Enough to reach the highest level」
  test("EnoughSelected_DisablesTheUnselectedUntilOneIsTakenBack", () => {
    const nearly = makePet({ id: 1, level: 149, experience: 0, maxLevel: 150 })
    const pets = [nearly, common(2, "甲", 149), common(3, "乙", 149), common(4, "丙", 149)]
    const disabled = (selected: readonly number[]) =>
      feedingRows(nearly, pets, defaultFeedingView, selected).map((row) => [
        row.pet.id,
        row.disabled,
      ])
    expect(disabled([2])).toEqual([
      [4, true],
      [3, true],
      [2, false],
    ])
    expect(disabled([])).toEqual([
      [4, false],
      [3, false],
      [2, false],
    ])
  })

  // 規格「The selection survives the filter」
  test("FilterHidesASelectedPet_ItStillCounts", () => {
    const rare = makePet({ id: 5, name: "阿焰", rarity: "Rare" })
    const pets = [breeze, bubble, rare]
    const view = { ...defaultFeedingView, filter: "Rare" } as const
    expect(summary(feedingRows(breeze, pets, view, [2]))).toEqual([["阿焰", false, false]])
    expect(feedingPreview(breeze, pets, [2]).fed).toEqual([bubble])
  })
})
