import { expect, test } from "vitest"
import { RebirthPreviewVo, RebirthResultVo } from "../game/rebirth"
import { asApiDto } from "../test/apiDto"
import { makeCharacter, makeSummary, oneStar } from "../test/fixtures"
import { ParseError } from "./parse"
import { RebirthPreviewConverter, RebirthResultConverter } from "./rebirthData"

// 規格 rebirth 的「level 180 warrior at 5 percent」
const previewDto = {
  level: 180,
  requiredLevel: 100,
  available: true,
  retainPercent: 5,
  tiers: [
    { level: 100, percent: 5 },
    { level: 300, percent: 10 },
    { level: 500, percent: 20 },
  ],
  abilities: [
    { ability: "strength", current: 498, growth: 448, retained: 23, after: 73 },
    { ability: "intelligence", current: 112, growth: 90, retained: 5, after: 27 },
    { ability: "agility", current: 205, growth: 179, retained: 9, after: 35 },
    { ability: "spirit", current: 214, growth: 179, retained: 9, after: 44 },
    { ability: "maxHealthPoints", current: 9640, growth: 8950, retained: 448, after: 1138 },
    { ability: "maxManaPoints", current: 1205, growth: 537, retained: 27, after: 695 },
  ],
}

test("RebirthPreviewConverter_ConvertsTheWholePreview", () => {
  const preview = RebirthPreviewConverter.toVo(previewDto)

  expect(preview).toBeInstanceOf(RebirthPreviewVo)
  expect(preview).toMatchObject({
    level: 180,
    requiredLevel: 100,
    available: true,
    retainPercent: 5,
  })
  expect(preview.tiers).toEqual(previewDto.tiers)
  expect(preview.abilities).toEqual(previewDto.abilities)
})

// 六項要齊全：少一項或重複都是壞掉的回應，不在畫面上當 0
test("RebirthPreviewConverter_RejectsMissingAbilities", () => {
  const withoutAgility = {
    ...previewDto,
    abilities: previewDto.abilities.filter((row) => row.ability !== "agility"),
  }
  const strengthTwice = {
    ...previewDto,
    abilities: previewDto.abilities.map((row) =>
      row.ability === "agility" ? { ...row, ability: "strength" } : row,
    ),
  }

  expect(() => RebirthPreviewConverter.toVo(withoutAgility)).toThrow(ParseError)
  expect(() => RebirthPreviewConverter.toVo(strengthTwice)).toThrow(ParseError)
})

const offlineDto = {
  events: [],
  summary: makeSummary({ fights: 300, wins: 300 }),
  eventsCoverAll: false,
  character: asApiDto(makeCharacter({ level: 183 })),
  mercenary: null,
  waitSecondsLeft: 0,
  waitEvent: null,
  levelUp: null,
  areaStars: oneStar,
  activeMissions: [],
  offline: {
    awaySeconds: 7200,
    capped: false,
    caughtUp: true,
    levelBefore: 180,
    items: [],
    discardedItems: 0,
    missions: [],
  },
}

test("RebirthResultConverter_ConvertsTheWholeResult", () => {
  const result = RebirthResultConverter.toVo({
    character: asApiDto(makeCharacter({ level: 1 })),
    retainPercent: 5,
    retained: previewDto.abilities.map(({ ability, retained }) => ({ ability, amount: retained })),
    offline: offlineDto,
  })

  expect(result).toBeInstanceOf(RebirthResultVo)
  expect(result.character.level).toBe(1)
  expect(result.retainPercent).toBe(5)
  expect(result.retained).toEqual([
    { ability: "strength", amount: 23 },
    { ability: "intelligence", amount: 5 },
    { ability: "agility", amount: 9 },
    { ability: "spirit", amount: 9 },
    { ability: "maxHealthPoints", amount: 448 },
    { ability: "maxManaPoints", amount: 27 },
  ])
  expect(result.offline.offline.awaySeconds).toBe(7200)
  expect(result.offline.character.level).toBe(183)
})
