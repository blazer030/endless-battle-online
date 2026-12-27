import {
  monsterNumberKeys,
  monsterRarities,
  monsterStars,
  type InfoDrop,
  type InfoMonster,
  type InfoMonsterSkill,
  type InfoMonsterStar,
  type InfoMonstersVo,
  type InfoPlace,
  type LevelsAtStar,
  type MonsterNumbers,
} from "../game/infoMonsters"
import {
  ParseError,
  parseArray,
  parseNullableNumber,
  parseNumber,
  parseObject,
  parseOneOf,
  parseString,
} from "./parse"
import { toDetailRow } from "./skillData"

const toDrop = (value: unknown, path: string): InfoDrop => {
  const dto = parseObject(value, path)
  return {
    itemId: parseString(dto.itemId, `${path}.itemId`),
    itemName: parseString(dto.itemName, `${path}.itemName`),
    denominator: parseNumber(dto.denominator, `${path}.denominator`),
    minimumMonsterLevel: parseNullableNumber(
      dto.minimumMonsterLevel,
      `${path}.minimumMonsterLevel`,
    ),
    maximumMonsterLevel: parseNullableNumber(
      dto.maximumMonsterLevel,
      `${path}.maximumMonsterLevel`,
    ),
  }
}

// 至少一筆，從 1 以上起照星數連續排
const requireConsecutive = (stars: readonly LevelsAtStar[], path: string) => {
  if (
    stars.length === 0 ||
    stars[0].stars < 1 ||
    stars.some((star, index) => star.stars !== stars[0].stars + index)
  )
    throw new ParseError(path, "至少一筆、從 1 以上起連續的星數")
}

const toLevels = (value: unknown, path: string): LevelsAtStar => {
  const dto = parseObject(value, path)
  return {
    stars: parseNumber(dto.stars, `${path}.stars`),
    minimumLevel: parseNumber(dto.minimumLevel, `${path}.minimumLevel`),
    maximumLevel: parseNumber(dto.maximumLevel, `${path}.maximumLevel`),
  }
}

const toPlace = (value: unknown, path: string): InfoPlace => {
  const dto = parseObject(value, path)
  const stars = parseArray(dto.stars, `${path}.stars`, toLevels)
  requireConsecutive(stars, `${path}.stars`)
  if (stars[0].stars !== 1 || stars.length > monsterStars.length)
    throw new ParseError(`${path}.stars`, `從 1 星起，最多 ${monsterStars.length} 級`)
  return {
    id: parseNumber(dto.id, `${path}.id`),
    name: parseString(dto.name, `${path}.name`),
    areaId: parseString(dto.areaId, `${path}.areaId`),
    subPlaces: parseArray(dto.subPlaces, `${path}.subPlaces`, parseString),
    stars,
    drops: parseArray(dto.drops, `${path}.drops`, toDrop),
  }
}

const toNumbers = (value: unknown, path: string): MonsterNumbers => {
  const dto = parseObject(value, path)
  return Object.fromEntries(
    monsterNumberKeys.map((key) => [key, parseNumber(dto[key], `${path}.${key}`)]),
  ) as MonsterNumbers
}

const toSkill = (value: unknown, path: string): InfoMonsterSkill => {
  const dto = parseObject(value, path)
  return {
    id: parseString(dto.id, `${path}.id`),
    name: parseString(dto.name, `${path}.name`),
    rate: parseNumber(dto.rate, `${path}.rate`),
    level: parseNumber(dto.level, `${path}.level`),
    rows: parseArray(dto.rows, `${path}.rows`, toDetailRow),
  }
}

const toMonsterStar = (value: unknown, path: string): InfoMonsterStar => {
  const dto = parseObject(value, path)
  return {
    ...toLevels(value, path),
    minimum: toNumbers(dto.minimum, `${path}.minimum`),
    maximum: toNumbers(dto.maximum, `${path}.maximum`),
    skills: parseArray(dto.skills, `${path}.skills`, toSkill),
  }
}

const toMonster = (value: unknown, path: string, places: readonly InfoPlace[]): InfoMonster => {
  const dto = parseObject(value, path)
  const placeId = parseNumber(dto.placeId, `${path}.placeId`)
  const place = places.find(({ id }) => id === placeId)
  if (place === undefined) throw new ParseError(`${path}.placeId`, "places 裡有的地點")
  const stars = parseArray(dto.stars, `${path}.stars`, toMonsterStar)
  requireConsecutive(stars, `${path}.stars`)
  if (stars.at(-1)?.stars !== place.stars.length)
    throw new ParseError(`${path}.stars`, "到地點最高的星數為止")
  return {
    id: parseString(dto.id, `${path}.id`),
    name: parseString(dto.name, `${path}.name`),
    elementName: parseString(dto.elementName, `${path}.elementName`),
    rarity: parseOneOf(dto.rarity, monsterRarities, `${path}.rarity`),
    placeId,
    subPlaces: parseArray(dto.subPlaces, `${path}.subPlaces`, parseString),
    drops: parseArray(dto.drops, `${path}.drops`, toDrop),
    stars,
  }
}

export const InfoMonstersConverter = {
  toVo(value: unknown, path: string): InfoMonstersVo {
    const dto = parseObject(value, path)
    const places = parseArray(dto.places, `${path}.places`, toPlace)
    return {
      areas: parseArray(dto.areas, `${path}.areas`, (item, itemPath) => {
        const area = parseObject(item, itemPath)
        return {
          id: parseString(area.id, `${itemPath}.id`),
          name: parseString(area.name, `${itemPath}.name`),
        }
      }),
      places,
      monsters: parseArray(dto.monsters, `${path}.monsters`, (item, itemPath) =>
        toMonster(item, itemPath, places),
      ),
    }
  },
}
