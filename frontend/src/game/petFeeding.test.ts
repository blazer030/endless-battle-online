import { describe, expect, test } from "vitest"
import { makePet } from "../test/fixtures"
import {
  feedingBulkAction,
  defaultFeedingView,
  feedingPreview,
  feedingRows,
  toggleFedPet,
} from "./petFeeding"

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

describe("SelectAll_StopsAtCapAcrossFilters", () => {
  const recipient = { ...breeze, level: 149, experience: 14600 }
  const pets = [common(11, "甲", 1), common(12, "乙", 2), common(13, "丙", 4)]

  test.each([
    { descending: false, expected: [11, 12] },
    { descending: true, expected: [13] },
  ])("stops on the first sufficient pet in order $descending", ({ descending, expected }) => {
    const view = { ...defaultFeedingView, sort: { ...defaultFeedingView.sort, descending } }
    const batch = feedingBulkAction(
      recipient,
      feedingRows(recipient, pets, view, []),
      feedingPreview(recipient, pets, []),
    )
    expect(batch.next).toEqual(expected)
    expect(feedingPreview(recipient, pets, batch.next).experienceAfter).toBe("MAX")
  })

  test("a hidden selection counts toward the cap and cannot be cleared by another filter", () => {
    const list = [...pets, { ...shell, rarity: "Rare" as const }]
    const selected = [13]
    const rows = feedingRows(recipient, list, { ...defaultFeedingView, filter: "Rare" }, selected)
    expect(rows.every((row) => row.disabled)).toBe(true)
    expect(feedingBulkAction(recipient, rows, feedingPreview(recipient, list, selected))).toEqual({
      label: "全選",
      disabled: true,
      next: selected,
    })
  })

  test("counts hidden worth before appending in the visible order", () => {
    const list = [
      pets[0],
      { ...pets[1], rarity: "Rare" as const },
      { ...pets[2], rarity: "Rare" as const },
    ]
    const view = { ...defaultFeedingView, filter: "Rare" } as const
    const next = (pet: typeof recipient, selected: number[]) =>
      feedingBulkAction(
        pet,
        feedingRows(pet, list, view, selected),
        feedingPreview(pet, list, selected),
      ).next
    expect(next(recipient, [11])).toEqual([11, 12])
    expect(next(breeze, [11])).toEqual([11, 12, 13])
    expect(next(breeze, [11, 12, 13])).toEqual([11])
  })

  test("a stale batch omits the recipient, locked, missing and carried pets", () => {
    const list = [recipient, { ...pets[0], carried: true }, { ...pets[1], locked: true }, pets[2]]
    expect(feedingPreview(recipient, list, [1, 11, 12, 13, 14]).fed).toEqual([pets[2]])
  })

  test("ties use newest first and clearing does not select a replacement", () => {
    const target = { ...recipient, experience: 0 }
    const list = [5, 7, 9].map((id) => common(id, "同名", 149))
    const rows = (selected: number[]) => feedingRows(target, list, defaultFeedingView, selected)
    expect(feedingBulkAction(target, rows([]), feedingPreview(target, list, [])).next).toEqual([9])
    expect(feedingBulkAction(target, rows([9]), feedingPreview(target, list, [9]))).toEqual({
      label: "全不選",
      disabled: false,
      next: [],
    })
    expect(rows([]).every((row) => !row.disabled && !row.selected)).toBe(true)
  })
})
