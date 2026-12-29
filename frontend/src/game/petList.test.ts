import { describe, expect, test } from "vitest"
import { makePet } from "../test/fixtures"
import type { MonsterRarity } from "./infoMonsters"
import {
  arrangedPets,
  defaultPetView,
  hasNoPetFor,
  petRarityTag,
  togglePetSort,
  type PetRarityFilter,
  type PetSortKey,
  type PetView,
} from "./petList"
import type { Pet } from "./pets"

const names = (pets: readonly Pet[]) => pets.map(({ name }) => name)

const breeze = makePet({ id: 1, name: "小風", level: 12, carried: true, rarity: "Common" })
const blaze = makePet({ id: 2, name: "阿焰", level: 40, rarity: "Rare" })
const bubble = makePet({ id: 3, name: "泡泡", level: 3, rarity: "Common" })

const filtered = (filter: PetRarityFilter): PetView => ({ ...defaultPetView, filter })
const sortedBy = (key: PetSortKey): PetView => ({
  ...defaultPetView,
  sort: togglePetSort({ key: key === "level" ? "newest" : "level", descending: true }, key),
})

// 規格 companions-screen「The carried pet stays on top」
describe("arrangedPets", () => {
  test("CarriedPet_StaysOnTopWhateverTheFilter", () => {
    const pets = [bubble, blaze, breeze]

    const all = arrangedPets(pets, defaultPetView)
    expect(all.carried?.name).toBe("小風")
    expect(names(all.others)).toEqual(["阿焰", "泡泡"])

    const rare = arrangedPets(pets, filtered("Rare"))
    expect(rare.carried?.name).toBe("小風")
    expect(names(rare.others)).toEqual(["阿焰"])
  })

  test("CommonFilter_ShowsOnlyCommonPets", () => {
    const spark = makePet({ id: 4, name: "火花", rarity: "Uncommon" })
    expect(names(arrangedPets([bubble, blaze, spark], filtered("Common")).others)).toEqual(["泡泡"])
  })

  // 規格的例子表「first direction of each sort key」
  const byRarity = (["Common", "Legendary", "Uncommon", "Rare"] as MonsterRarity[]).map(
    (rarity, index) => makePet({ id: index + 1, name: rarity, rarity }),
  )
  test.each<[PetSortKey, readonly Pet[], string[]]>([
    ["level", [bubble, blaze], ["阿焰", "泡泡"]],
    ["rarity", byRarity, ["Legendary", "Rare", "Uncommon", "Common"]],
    ["newest", [blaze, bubble], ["泡泡", "阿焰"]],
  ])("SortKey_%s_StartsWithTheHighestOrTheNewest", (key, pets, expected) => {
    expect(names(arrangedPets(pets, sortedBy(key)).others)).toEqual(expected)
  })

  // 規格「Reversing the order」
  test("SameKeyAgain_ReversesTheOrder", () => {
    const view = { ...defaultPetView, sort: togglePetSort(defaultPetView.sort, "level") }
    expect(names(arrangedPets([blaze, bubble, breeze], view).others)).toEqual(["泡泡", "阿焰"])
  })

  test("EqualOnTheKey_LevelThenRarityThenNewest_InEitherDirection", () => {
    const pets = [
      makePet({ id: 1, name: "舊的普通", level: 5 }),
      makePet({ id: 2, name: "新的普通", level: 5 }),
      makePet({ id: 3, name: "少見", level: 5, rarity: "Uncommon" }),
    ]
    const expected = ["少見", "新的普通", "舊的普通"]
    expect(names(arrangedPets(pets, defaultPetView).others)).toEqual(expected)
    const reversed = { ...defaultPetView, sort: { key: "level", descending: false } } as const
    expect(names(arrangedPets(pets, reversed).others)).toEqual(expected)

    const sameRarity = [
      makePet({ id: 1, name: "低", level: 2 }),
      makePet({ id: 2, name: "高", level: 9 }),
    ]
    expect(names(arrangedPets(sameRarity, sortedBy("rarity")).others)).toEqual(["高", "低"])
  })
})

// 規格「A filter with no pet is disabled」
test("hasNoPetFor_OnlyTheCarriedPetMatches_IsTrue", () => {
  const rareCarried = makePet({ id: 9, rarity: "Rare", carried: true })
  expect(hasNoPetFor([rareCarried, bubble], "Rare")).toBe(true)
  expect(hasNoPetFor([rareCarried, bubble], "Common")).toBe(false)
  expect(hasNoPetFor([], "All")).toBe(false)
})

// 規格「Rarity tags」
test.each<[MonsterRarity, string | null]>([
  ["Common", null],
  ["Uncommon", "少見"],
  ["Rare", "稀有"],
  ["Legendary", "傳說"],
])("petRarityTag_%s_Is%s", (rarity, tag) => {
  expect(petRarityTag(rarity)?.label ?? null).toBe(tag)
})
