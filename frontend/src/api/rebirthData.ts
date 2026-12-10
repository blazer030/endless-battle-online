import {
  RebirthPreviewVo,
  RebirthResultVo,
  rebirthAbilities,
  type RebirthAbilityRow,
  type RebirthRetained,
  type RebirthTier,
} from "../game/rebirth"
import { AdventureOfflineConverter } from "./adventureData"
import { CharacterConverter } from "./characterData"
import { ParseError, parseArray, parseBoolean, parseNumber, parseObject, parseOneOf } from "./parse"

const toTier = (value: unknown, path: string): RebirthTier => {
  const dto = parseObject(value, path)
  return {
    level: parseNumber(dto.level, `${path}.level`),
    percent: parseNumber(dto.percent, `${path}.percent`),
  }
}

const toAbilityRow = (value: unknown, path: string): RebirthAbilityRow => {
  const dto = parseObject(value, path)
  return {
    ability: parseOneOf(dto.ability, rebirthAbilities, `${path}.ability`),
    current: parseNumber(dto.current, `${path}.current`),
    growth: parseNumber(dto.growth, `${path}.growth`),
    retained: parseNumber(dto.retained, `${path}.retained`),
    after: parseNumber(dto.after, `${path}.after`),
  }
}

const toRetained = (value: unknown, path: string): RebirthRetained => {
  const dto = parseObject(value, path)
  return {
    ability: parseOneOf(dto.ability, rebirthAbilities, `${path}.ability`),
    amount: parseNumber(dto.amount, `${path}.amount`),
  }
}

// 預覽的六項能力各一筆，少了或重複都不收
const toAbilityRows = (value: unknown, path: string): RebirthAbilityRow[] => {
  const rows = parseArray(value, path, toAbilityRow)
  const complete =
    rows.length === rebirthAbilities.length &&
    rebirthAbilities.every((ability) => rows.some((row) => row.ability === ability))
  if (!complete) throw new ParseError(path, `${rebirthAbilities.join("、")} 各一筆`)
  return rows
}

export const RebirthPreviewConverter = {
  toVo(value: unknown, path = "rebirth"): RebirthPreviewVo {
    const dto = parseObject(value, path)
    return RebirthPreviewVo.create({
      level: parseNumber(dto.level, `${path}.level`),
      requiredLevel: parseNumber(dto.requiredLevel, `${path}.requiredLevel`),
      available: parseBoolean(dto.available, `${path}.available`),
      retainPercent: parseNumber(dto.retainPercent, `${path}.retainPercent`),
      tiers: parseArray(dto.tiers, `${path}.tiers`, toTier),
      abilities: toAbilityRows(dto.abilities, `${path}.abilities`),
    })
  },
}

export const RebirthResultConverter = {
  toVo(value: unknown, path = "rebirthResult"): RebirthResultVo {
    const dto = parseObject(value, path)
    return RebirthResultVo.create({
      character: CharacterConverter.toVo(dto.character, `${path}.character`),
      retainPercent: parseNumber(dto.retainPercent, `${path}.retainPercent`),
      retained: parseArray(dto.retained, `${path}.retained`, toRetained),
      offline: AdventureOfflineConverter.toVo(dto.offline, `${path}.offline`),
    })
  },
}
