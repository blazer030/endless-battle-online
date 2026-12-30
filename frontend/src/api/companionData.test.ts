import { expect, test } from "vitest"
import { HonourShopVo } from "../game/honour"
import { MercenaryHireVo, MercenaryOverviewVo } from "../game/mercenaries"
import { PetFeedVo, PetsVo } from "../game/pets"
import {
  makeCharacter,
  makeHonourShop,
  makeMercenaryOverview,
  makePet,
  makePets,
} from "../test/fixtures"
import {
  HonourShopConverter,
  MercenaryHireConverter,
  MercenaryOverviewConverter,
  PetFeedConverter,
  PetsConverter,
} from "./companionData"
import { ParseError } from "./parse"
import { asApiDto } from "../test/apiDto"

const asDto = asApiDto

const parseFailure = (convert: () => unknown) => {
  try {
    convert()
  } catch (error) {
    if (error instanceof ParseError) return error
    throw error
  }
  throw new Error("沒有丟出 ParseError")
}

const pets = makePets([makePet({ id: 3, nextFeedAt: new Date("2026-11-12T08:30:00Z") })])
const petsDto = asDto(pets)

test("PetsConverter_ConvertsTheWholeResponse", () => {
  const converted = PetsConverter.toVo(petsDto)

  expect(converted).toBeInstanceOf(PetsVo)
  expect(converted).toEqual(pets)
})

test("PetsConverter_ConvertsTheNextFeedTimeToADate", () => {
  expect(PetsConverter.toVo(petsDto).pets[0].nextFeedAt).toEqual(
    new Date(Date.UTC(2026, 10, 12, 8, 30)),
  )
})

test("PetsConverter_RejectsAnUnknownPersonality", () => {
  const dto = asDto(petsDto)
  ;(dto.pets as Record<string, unknown>[])[0].personality = "Lazy"

  expect(parseFailure(() => PetsConverter.toVo(dto)).path).toBe("pets.pets[0].personality")
})

test("PetsConverter_RejectsAnUnknownRarity", () => {
  const dto = asDto(petsDto)
  ;(dto.pets as Record<string, unknown>[])[0].rarity = "Mythic"

  expect(parseFailure(() => PetsConverter.toVo(dto)).path).toBe("pets.pets[0].rarity")
})

test("PetsConverter_MissingNextFeedTimeNamesThePath", () => {
  const dto = asDto(petsDto)
  delete (dto.pets as Record<string, unknown>[])[0].nextFeedAt

  expect(parseFailure(() => PetsConverter.toVo(dto)).path).toBe("pets.pets[0].nextFeedAt")
})

// 物種從內容裡消失時伺服器不給能力
test("PetsConverter_KeepsMissingAbilitiesAsNull", () => {
  const dto = asDto(petsDto)
  for (const key of ["maxHealthPoints", "physicalDamage", "spirit", "element"])
    (dto.pets as Record<string, unknown>[])[0][key] = null

  expect(PetsConverter.toVo(dto).pets[0]).toMatchObject({
    level: 1,
    maxHealthPoints: null,
    physicalDamage: null,
    spirit: null,
    element: null,
  })
})

// 規格 pet-growth「Growth values of a pet」的數字：伺服器算好，前端只轉型
test("PetsConverter_ConvertsGrowthValuesAndBonuses", () => {
  const growing = makePets([
    makePet({
      level: 8,
      experience: 300,
      experienceToNextLevel: 800,
      absorbWorth: 1600,
      bonuses: {
        physicalDamage: { points: 0, fruitPoints: 0 },
        magicDamage: { points: 140, fruitPoints: 40 },
        healthPoints: { points: 0, fruitPoints: 0 },
        entry: { points: 0, fruitPoints: 0 },
      },
    }),
  ])

  const pet = PetsConverter.toVo(asDto(growing)).pets[0]

  expect(pet).toMatchObject({
    level: 8,
    experience: 300,
    experienceToNextLevel: 800,
    maxLevel: 150,
    absorbWorth: 1600,
    bonuses: { magicDamage: { points: 140, fruitPoints: 40 } },
    strength: 3,
    hit: 40,
    statusResistance: 9,
  })
  expect(PetsConverter.toVo(asDto(growing)).foods[5]).toMatchObject({
    bonus: "MagicDamage",
    points: 2,
  })
})

test("PetsConverter_RejectsAnUnknownFruitBonus", () => {
  const dto = asDto(petsDto)
  ;(dto.foods as Record<string, unknown>[])[0].bonus = "Luck"

  expect(parseFailure(() => PetsConverter.toVo(dto)).path).toBe("pets.foods[0].bonus")
})

test("PetsConverter_KeepsMissingRatingsAsNull", () => {
  const dto = asDto(petsDto)
  for (const key of ["strength", "intelligence", "hit", "statusResistance"])
    (dto.pets as Record<string, unknown>[])[0][key] = null

  expect(PetsConverter.toVo(dto).pets[0]).toMatchObject({
    strength: null,
    intelligence: null,
    hit: null,
    statusResistance: null,
  })
})

test("PetsConverter_IgnoresUnknownFields", () => {
  expect(PetsConverter.toVo({ ...petsDto, barn: "east" })).not.toHaveProperty("barn")
})

const feedDto = asDto({ pets, character: makeCharacter({ money: 980 }) })

test("PetFeedConverter_ConvertsPetsAndCharacter", () => {
  const converted = PetFeedConverter.toVo(feedDto)

  expect(converted).toBeInstanceOf(PetFeedVo)
  expect(converted.pets).toEqual(pets)
  expect(converted.character.money).toBe(980)
})

test("PetFeedConverter_MissingCharacterNamesThePath", () => {
  expect(parseFailure(() => PetFeedConverter.toVo({ pets: petsDto })).path).toBe(
    "petFeed.character",
  )
})

test("PetFeedConverter_IgnoresUnknownFields", () => {
  expect(PetFeedConverter.toVo({ ...feedDto, crumbs: 1 })).not.toHaveProperty("crumbs")
})

const overview = makeMercenaryOverview({
  contract: {
    mercenaryId: "mercenary-f",
    name: "F級傭兵",
    remaining: 99,
    placeId: 1,
    placeName: "中央平原",
    fighting: true,
    nextFightAt: new Date("2026-11-12T08:31:40Z"),
  },
})
const overviewDto = asDto(overview)

test("MercenaryOverviewConverter_ConvertsTheWholeResponse", () => {
  const converted = MercenaryOverviewConverter.toVo(overviewDto)

  expect(converted).toBeInstanceOf(MercenaryOverviewVo)
  expect(converted).toEqual(overview)
  expect(converted.contract?.nextFightAt).toEqual(new Date(Date.UTC(2026, 10, 12, 8, 31, 40)))
})

test("MercenaryOverviewConverter_KeepsAMissingContractOrFightAsNull", () => {
  const contract = overviewDto.contract as Record<string, unknown>

  expect(MercenaryOverviewConverter.toVo({ ...overviewDto, contract: null }).contract).toBeNull()
  expect(
    MercenaryOverviewConverter.toVo({
      ...overviewDto,
      contract: { ...contract, nextFightAt: null },
    }).contract?.nextFightAt,
  ).toBeNull()
})

test("MercenaryOverviewConverter_MissingExperiencePercentNamesThePath", () => {
  const dto = asDto(overviewDto)
  delete (dto.catalogue as Record<string, unknown>[])[1].experiencePercent

  expect(parseFailure(() => MercenaryOverviewConverter.toVo(dto)).path).toBe(
    "mercenaries.catalogue[1].experiencePercent",
  )
})

test("MercenaryOverviewConverter_IgnoresUnknownFields", () => {
  expect(MercenaryOverviewConverter.toVo({ ...overviewDto, guild: "north" })).not.toHaveProperty(
    "guild",
  )
})

const hireDto = asDto({ mercenaries: overview, character: makeCharacter({ money: 0 }) })

test("MercenaryHireConverter_ConvertsOverviewAndCharacter", () => {
  const converted = MercenaryHireConverter.toVo(hireDto)

  expect(converted).toBeInstanceOf(MercenaryHireVo)
  expect(converted.mercenaries).toEqual(overview)
  expect(converted.character.money).toBe(0)
})

test("MercenaryHireConverter_MissingOverviewNamesThePath", () => {
  expect(
    parseFailure(() => MercenaryHireConverter.toVo({ character: hireDto.character })).path,
  ).toBe("mercenaryHire.mercenaries")
})

test("MercenaryHireConverter_IgnoresUnknownFields", () => {
  expect(MercenaryHireConverter.toVo({ ...hireDto, receipt: 1 })).not.toHaveProperty("receipt")
})

const honour = makeHonourShop()
const honourDto = asDto(honour)

test("HonourShopConverter_ConvertsTheWholeResponse", () => {
  const converted = HonourShopConverter.toVo(honourDto)

  expect(converted).toBeInstanceOf(HonourShopVo)
  expect(converted).toEqual(honour)
})

test("HonourShopConverter_RejectsAnUnknownExchangeKind", () => {
  const dto = asDto(honourDto)
  ;(dto.exchanges as Record<string, unknown>[])[0].kind = "pet"

  expect(parseFailure(() => HonourShopConverter.toVo(dto)).path).toBe("honour.exchanges[0].kind")
})

test("HonourShopConverter_MissingOwnedCountNamesThePath", () => {
  const dto = asDto(honourDto)
  delete (dto.medals as Record<string, unknown>[])[1].owned

  expect(parseFailure(() => HonourShopConverter.toVo(dto)).path).toBe("honour.medals[1].owned")
})

test("HonourShopConverter_ReadsItemAndMercenaryDetails", () => {
  const converted = HonourShopConverter.toVo(honourDto)

  expect(converted.hiredMercenaryName).toBe("葛雷")
  expect(converted.exchanges[0].mercenary).toEqual({
    fights: 900,
    moneyPercent: 80,
    dropPercent: 80,
    experiencePercent: 100,
    deathCost: 1,
  })
  expect(converted.exchanges[0].item).toBeNull()
  expect(converted.exchanges[1].item?.requirements).toEqual([
    { stat: "strength", minimum: 435, met: false },
  ])
  expect(converted.exchanges[1].item?.elixir).toEqual({
    kind: "Attack",
    multiplier: 1.05,
    seconds: 7200,
  })
})

test("HonourShopConverter_RejectsAnExchangeWithBothDetails", () => {
  const dto = asDto(honourDto)
  const exchanges = dto.exchanges as Record<string, unknown>[]
  exchanges[0].item = exchanges[1].item

  expect(parseFailure(() => HonourShopConverter.toVo(dto)).path).toBe("honour.exchanges[0].item")
})

test("HonourShopConverter_RejectsAnItemExchangeWithoutItem", () => {
  const dto = asDto(honourDto)
  ;(dto.exchanges as Record<string, unknown>[])[1].item = null

  expect(parseFailure(() => HonourShopConverter.toVo(dto)).path).toBe("honour.exchanges[1].item")
})

test("HonourShopConverter_RejectsAnUnknownRequirementStat", () => {
  const dto = asDto(honourDto)
  const item = (dto.exchanges as Record<string, Record<string, unknown>>[])[1].item
  ;(item.requirements as Record<string, unknown>[])[0].stat = "life"

  expect(parseFailure(() => HonourShopConverter.toVo(dto)).path).toBe(
    "honour.exchanges[1].item.requirements[0].stat",
  )
})

test("HonourShopConverter_IgnoresUnknownFields", () => {
  expect(HonourShopConverter.toVo({ ...honourDto, banner: "x" })).not.toHaveProperty("banner")
})

test("PetsConverter_RequiresAnExplicitLock", () => {
  const dto = asDto(petsDto)
  const pet = (dto.pets as Record<string, unknown>[])[0]
  pet.locked = true
  expect(PetsConverter.toVo(dto).pets[0].locked).toBe(true)
  delete pet.locked
  expect(() => PetsConverter.toVo(dto)).toThrow(ParseError)
})
