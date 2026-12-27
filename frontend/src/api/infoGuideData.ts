import { buffKinds } from "../game/buffs"
import type {
  GuideArea,
  GuideInnRoom,
  GuideMercenary,
  GuideStar,
  InfoGuideVo,
} from "../game/infoGuide"
import {
  parseArray,
  parseNullableNumber,
  parseNumber,
  parseObject,
  parseOneOf,
  parseString,
} from "./parse"

const toStar = (value: unknown, path: string): GuideStar => {
  const dto = parseObject(value, path)
  return {
    stars: parseNumber(dto.stars, `${path}.stars`),
    levelBonus: parseNumber(dto.levelBonus, `${path}.levelBonus`),
    experienceMultiplier: parseNumber(dto.experienceMultiplier, `${path}.experienceMultiplier`),
    liberationKills: parseNullableNumber(dto.liberationKills, `${path}.liberationKills`),
  }
}

const toArea = (value: unknown, path: string): GuideArea => {
  const dto = parseObject(value, path)
  return {
    areaId: parseString(dto.areaId, `${path}.areaId`),
    areaName: parseString(dto.areaName, `${path}.areaName`),
    stars: parseArray(dto.stars, `${path}.stars`, toStar),
  }
}

const toRoom = (value: unknown, path: string): GuideInnRoom => {
  const dto = parseObject(value, path)
  return {
    name: parseString(dto.name, `${path}.name`),
    kind: parseOneOf(dto.kind, buffKinds, `${path}.kind`),
    multiplier: parseNumber(dto.multiplier, `${path}.multiplier`),
    pricePerLevel: parseNumber(dto.pricePerLevel, `${path}.pricePerLevel`),
  }
}

const toInn = (value: unknown, path: string): InfoGuideVo["inn"] => {
  const dto = parseObject(value, path)
  return {
    seconds: parseNumber(dto.seconds, `${path}.seconds`),
    rooms: parseArray(dto.rooms, `${path}.rooms`, toRoom),
  }
}

const toMercenary = (value: unknown, path: string): GuideMercenary => {
  const dto = parseObject(value, path)
  return {
    name: parseString(dto.name, `${path}.name`),
    fights: parseNumber(dto.fights, `${path}.fights`),
    experiencePercent: parseNumber(dto.experiencePercent, `${path}.experiencePercent`),
    moneyPercent: parseNumber(dto.moneyPercent, `${path}.moneyPercent`),
    dropPercent: parseNumber(dto.dropPercent, `${path}.dropPercent`),
    deathCost: parseNumber(dto.deathCost, `${path}.deathCost`),
  }
}

export const InfoGuideConverter = {
  toVo(value: unknown, path: string): InfoGuideVo {
    const dto = parseObject(value, path)
    const totalsPath = `${path}.proficiencyLevelTotals`
    return {
      areaStars: parseArray(dto.areaStars, `${path}.areaStars`, toArea),
      inn: toInn(dto.inn, `${path}.inn`),
      mercenaries: parseArray(dto.mercenaries, `${path}.mercenaries`, toMercenary),
      proficiencyLevelTotals:
        dto.proficiencyLevelTotals === null
          ? null
          : parseArray(dto.proficiencyLevelTotals, totalsPath, parseNumber),
    }
  },
}
