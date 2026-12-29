import { expect, test } from "vitest"
import { makePet, makePets, makeWorld } from "../test/fixtures"
import {
  feedCooldownElapsed,
  activationRatio,
  deployGroups,
  activationText,
  experienceBar,
  personalityBonus,
  feedEffect,
  fruitDisabled,
  fruitPointsText,
  canAbsorbAny,
  hallChip,
  intimacyRatio,
  stableChip,
} from "./companions"
import type { MercenaryContract } from "./mercenaries"
import type { Pet, PetBonuses, PetFood } from "./pets"

const contract = (overrides: Partial<MercenaryContract> = {}): MercenaryContract => ({
  mercenaryId: "mercenary-1",
  name: "葛雷",
  remaining: 640,
  placeId: 4,
  placeName: "迷霧森林",
  fighting: true,
  nextFightAt: null,
  ...overrides,
})

const smallVigor: PetFood = {
  id: "fruit-vigor-small",
  name: "初級活力果實",
  intimacy: 1,
  cost: 20,
  bonus: "PhysicalDamage",
  points: 1,
}

// 規格 companions-screen：Entrance with a carried pet and a fighting mercenary
test("Chips_ForACarriedPetAndAFightingMercenary", () => {
  const pets = [makePet({ id: 1, name: "小風", carried: true }), makePet({ id: 2, name: "夜影" })]

  expect(stableChip(makePets(pets))).toBe("寵物 2 / 50・小風 攜帶中")
  expect(hallChip(contract())).toBe("葛雷・戰鬥中")
})

// 上限以伺服器給的 maxPets 為準
test("StableChip_UsesTheServerLimit", () => {
  expect(stableChip(makePets([makePet({ name: "夜影" })], { maxPets: 4 }))).toBe("寵物 1 / 4")
})

test("Chips_WithoutPetsOrWithARestingMercenary", () => {
  expect(stableChip(makePets([]))).toBe("寵物 0 / 50")
  expect(hallChip(null)).toBe("沒有契約")
  expect(hallChip(contract({ fighting: false }))).toBe("葛雷・休息中")
})

// 規格 companions-screen：Bars for a pet——親密以 100 為滿，登場率以 100% 為滿
test("Ratios_CapAtFull", () => {
  expect(intimacyRatio(100)).toBe(1)
  expect(intimacyRatio(20)).toBeCloseTo(0.2)
  expect(activationRatio(44)).toBeCloseTo(0.44)
  expect(activationRatio(60)).toBeCloseTo(0.6)
  expect(activationRatio(130)).toBe(1)
})

const withFruit = (pet: Pet, key: keyof PetBonuses, fruitPoints: number): Pet => ({
  ...pet,
  bonuses: { ...pet.bonuses, [key]: { points: fruitPoints, fruitPoints } },
})

const mediumVigor = { ...smallVigor, id: "fruit-vigor-medium", intimacy: 2, cost: 50, points: 2 }
const smallSweet: PetFood = {
  ...smallVigor,
  id: "fruit-sweet-small",
  name: "初級甜味果實",
  bonus: "HealthPoints",
}

// 規格 companions-screen：Feeding a fruit（30 → 32 點、親密 88 → 90）／Feeding at full intimacy
test("FeedEffect_FloatsTheBonusAndIntimacyThatRose", () => {
  const before = withFruit(makePet({ intimacy: 88 }), "physicalDamage", 30)
  expect(
    feedEffect(before, withFruit({ ...before, intimacy: 90 }, "physicalDamage", 32), mediumVigor),
  ).toEqual(["物理傷害 +0.2%", "♥ +2"])

  const full = withFruit(makePet({ intimacy: 100 }), "healthPoints", 10)
  expect(feedEffect(full, withFruit(full, "healthPoints", 11), smallSweet)).toEqual([
    "最大 HP +0.1%",
  ])
  expect(feedEffect(full, full, smallSweet)).toEqual([])
})

// 規格 companions-screen「Feeding from the fruit trough」：點數 ÷ 10，整數不寫小數
test.each([
  [34, "+3.4%"],
  [100, "+10%"],
  [0, "+0%"],
  [2, "+0.2%"],
])("fruitPointsText_%i", (points, text) => {
  expect(fruitPointsText(points)).toBe(text)
})

// 規格 companions-screen：Deployable places——每個地點依大陸分組、附建議等級
test("DeployGroups_ListEveryPlaceByContinent", () => {
  const groups = deployGroups(makeWorld())

  expect(groups.map((group) => group.name)).toEqual(["中央大陸", "魔法王國", "禁區"])
  expect(groups[0]!.places.map((place) => [place.name, place.level])).toEqual([
    ["中央平原", "Lv 1–10"],
    ["黑暗沼澤", "Lv 10–20"],
  ])
  expect(groups[2]!.places.map((place) => place.name)).toEqual(["廢棄洞窟", "黑曜神廟"])
})

// 規格 companions-screen：Fruits disabled／A fruit with nothing left to give is disabled／吃飽不停用
test("FruitDisabled_WhenCoolingPoorOrNothingCanRise", () => {
  const now = new Date("2026-11-14T08:00:00Z")
  const ready = makePet({ satiety: 50, intimacy: 60, nextFeedAt: new Date(now.getTime() - 1000) })

  expect(fruitDisabled(ready, smallVigor, 100, now)).toBe(false)
  expect(
    fruitDisabled({ ...ready, nextFeedAt: new Date(now.getTime() + 3000) }, smallVigor, 100, now),
  ).toBe(true)
  expect(fruitDisabled({ ...ready, satiety: 100 }, smallVigor, 100, now)).toBe(false)
  expect(fruitDisabled(ready, smallVigor, 19, now)).toBe(true)
  const fullVigor = withFruit(ready, "physicalDamage", 100)
  expect(fruitDisabled(fullVigor, smallVigor, 100, now)).toBe(false)
  expect(fruitDisabled({ ...fullVigor, intimacy: 100 }, smallVigor, 100, now)).toBe(true)
  expect(fruitDisabled({ ...fullVigor, intimacy: 100 }, smallSweet, 100, now)).toBe(false)
})

// 冷卻金線從已經過去的進度接著縮：餵完 4 秒才看到的線，剩 6 秒
test.each([
  [6_000, 4_000],
  [10_000, 0],
  [0, 10_000],
  [-3_000, 10_000],
  [12_000, 0],
])("FeedCooldownElapsed_FromTheRemainingTime %#", (remaining, elapsed) => {
  const now = new Date("2026-11-14T08:00:00Z")
  expect(feedCooldownElapsed(new Date(now.getTime() + remaining), now)).toBe(elapsed)
})

// 規格 companions-screen「Bars for a pet」：300 / 800 → 37.5%；登場率 44 → 44%、「44.0%」
test("experienceBar_ShowsExperienceAgainstTheNextLevel", () => {
  expect(experienceBar(makePet({ level: 8, experience: 300, experienceToNextLevel: 800 }))).toEqual(
    {
      ratio: 0.375,
      text: "300 / 800",
      max: false,
    },
  )
  expect(
    experienceBar(makePet({ level: 30, experience: 1250, experienceToNextLevel: 3000 })).text,
  ).toBe("1,250 / 3,000")
  expect(activationRatio(44)).toBeCloseTo(0.44)
  expect(activationText(44)).toBe("44.0%")
  expect(activationText(32.4)).toBe("32.4%")
})

// 規格 companions-screen「Experience at the highest level」：Lv 150 → 滿、MAX
test("experienceBar_IsFullAndMaxAtLevel150", () => {
  expect(experienceBar(makePet({ level: 150, experience: 0, experienceToNextLevel: 0 }))).toEqual({
    ratio: 1,
    text: "MAX",
    max: true,
  })
})

// 規格 companions-screen「personality bonus」表
test.each([
  ["Aggressive", "物理傷害 +10%"],
  ["Cold", "魔法傷害 +10%"],
  ["Ironwall", "最大 HP +10%"],
  ["Desperate", "登場率 +10%"],
] as const)("personalityBonus_%s", (personality, text) => {
  expect(personalityBonus(personality)).toBe(text)
})

// 規格 companions-screen：Nothing to feed——Lv 150、只有一隻、另一隻攜帶中
test("canAbsorbAny_NeedsAnotherUncarriedPetBelowTheTopLevel", () => {
  const eater = makePet({ id: 1, level: 12 })
  const other = makePet({ id: 2 })
  expect(canAbsorbAny([eater, other], eater)).toBe(true)
  expect(canAbsorbAny([eater], eater)).toBe(false)
  expect(canAbsorbAny([eater, { ...other, carried: true }], eater)).toBe(false)
  expect(canAbsorbAny([{ ...eater, level: 150 }, other], { ...eater, level: 150 })).toBe(false)
})
