import {
  monsterNumberKeys,
  monsterRarities,
  monsterStars,
  type InfoDrop,
  type InfoMonster,
  type InfoMonsterDrop,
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
  }
}

const toMonsterDrop = (value: unknown, path: string): InfoMonsterDrop => {
  const dto = parseObject(value, path)
  return {
    ...toDrop(value, path),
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

// 畫面用星數當索引，必須剛好是 1 星到 5 星
const toStars = <T>(
  value: unknown,
  path: string,
  toStar: (value: unknown, path: string) => T,
): T[] => {
  const stars = parseArray(value, path, (item, itemPath) =>
    parseNumber(parseObject(item, itemPath).stars, `${itemPath}.stars`),
  )
  if (stars.join() !== monsterStars.join())
    throw new ParseError(path, `星數 ${monsterStars.join("、")} 各一筆`)
  return parseArray(value, path, toStar)
}

const toLevels = (value: unknown, path: string): LevelsAtStar => {
  const dto = parseObject(value, path)
  return {
    minimumLevel: parseNumber(dto.minimumLevel, `${path}.minimumLevel`),
    maximumLevel: parseNumber(dto.maximumLevel, `${path}.maximumLevel`),
  }
}

const toPlace = (value: unknown, path: string): InfoPlace => {
  const dto = parseObject(value, path)
  return {
    id: parseNumber(dto.id, `${path}.id`),
    name: parseString(dto.name, `${path}.name`),
    areaId: parseString(dto.areaId, `${path}.areaId`),
    subPlaces: parseArray(dto.subPlaces, `${path}.subPlaces`, parseString),
    stars: toStars(dto.stars, `${path}.stars`, toLevels),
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
  if (!places.some(({ id }) => id === placeId))
    throw new ParseError(`${path}.placeId`, "places 裡有的地點")
  return {
    id: parseString(dto.id, `${path}.id`),
    name: parseString(dto.name, `${path}.name`),
    elementName: parseString(dto.elementName, `${path}.elementName`),
    rarity: parseOneOf(dto.rarity, monsterRarities, `${path}.rarity`),
    placeId,
    subPlaces: parseArray(dto.subPlaces, `${path}.subPlaces`, parseString),
    drops: parseArray(dto.drops, `${path}.drops`, toMonsterDrop),
    stars: toStars(dto.stars, `${path}.stars`, toMonsterStar),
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
