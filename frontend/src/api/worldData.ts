import {
  monsterFrequencies,
  recommendations,
  WorldAreaVo,
  type AreaStars,
  type Liberation,
  type PlaceMonster,
  type WorldPlace,
} from "../game/world"
import {
  parseArray,
  parseBoolean,
  parseNullableNumber,
  parseNumber,
  parseObject,
  parseOneOf,
  parseString,
} from "./parse"

const toMonsters = (value: unknown, path: string): PlaceMonster[] =>
  parseArray(value, path, (item, itemPath) => {
    const monster = parseObject(item, itemPath)
    return {
      monsterId: parseString(monster.monsterId, `${itemPath}.monsterId`),
      name: parseString(monster.name, `${itemPath}.name`),
      minimumLevel: parseNumber(monster.minimumLevel, `${itemPath}.minimumLevel`),
      maximumLevel: parseNumber(monster.maximumLevel, `${itemPath}.maximumLevel`),
      frequency: parseOneOf(monster.frequency, monsterFrequencies, `${itemPath}.frequency`),
    }
  })

const toPlace = (value: unknown, path: string): WorldPlace => {
  const dto = parseObject(value, path)
  const recommended = parseObject(dto.recommended, `${path}.recommended`)
  return {
    id: parseNumber(dto.id, `${path}.id`),
    name: parseString(dto.name, `${path}.name`),
    subPlaces: parseArray(dto.subPlaces, `${path}.subPlaces`, (item, itemPath) => {
      const subPlace = parseObject(item, itemPath)
      return {
        index: parseNumber(subPlace.index, `${itemPath}.index`),
        name: parseString(subPlace.name, `${itemPath}.name`),
        monsters: toMonsters(subPlace.monsters, `${itemPath}.monsters`),
      }
    }),
    recommended: {
      minimum: parseNumber(recommended.minimum, `${path}.recommended.minimum`),
      maximum: parseNumber(recommended.maximum, `${path}.recommended.maximum`),
    },
    current: parseBoolean(dto.current, `${path}.current`),
    recommendation: parseOneOf(dto.recommendation, recommendations, `${path}.recommendation`),
    monsters: toMonsters(dto.monsters, `${path}.monsters`),
  }
}

const toStars = (value: unknown, path: string): AreaStars => {
  const dto = parseObject(value, path)
  return {
    selected: parseNumber(dto.selected, `${path}.selected`),
    unlocked: parseNumber(dto.unlocked, `${path}.unlocked`),
    levels: parseArray(dto.levels, `${path}.levels`, (item, itemPath) => {
      const level = parseObject(item, itemPath)
      return {
        stars: parseNumber(level.stars, `${itemPath}.stars`),
        levelBonus: parseNumber(level.levelBonus, `${itemPath}.levelBonus`),
        experienceMultiplier: parseNumber(
          level.experienceMultiplier,
          `${itemPath}.experienceMultiplier`,
        ),
      }
    }),
  }
}

const toLiberation = (value: unknown, path: string): Liberation => {
  const dto = parseObject(value, path)
  return {
    stars: parseNumber(dto.stars, `${path}.stars`),
    title: parseString(dto.title, `${path}.title`),
    kills: parseArray(dto.kills, `${path}.kills`, (item, itemPath) => {
      const kill = parseObject(item, itemPath)
      return {
        monsterId: parseString(kill.monsterId, `${itemPath}.monsterId`),
        monsterName: parseString(kill.monsterName, `${itemPath}.monsterName`),
        count: parseNumber(kill.count, `${itemPath}.count`),
        minimumMonsterLevel: parseNullableNumber(
          kill.minimumMonsterLevel,
          `${itemPath}.minimumMonsterLevel`,
        ),
        placeName: parseString(kill.placeName, `${itemPath}.placeName`),
        progress: parseNumber(kill.progress, `${itemPath}.progress`),
      }
    }),
    deliver: parseArray(dto.deliver, `${path}.deliver`, (item, itemPath) => {
      const delivery = parseObject(item, itemPath)
      return {
        itemId: parseString(delivery.itemId, `${itemPath}.itemId`),
        itemName: parseString(delivery.itemName, `${itemPath}.itemName`),
        quantity: parseNumber(delivery.quantity, `${itemPath}.quantity`),
        owned: parseNumber(delivery.owned, `${itemPath}.owned`),
      }
    }),
    ready: parseBoolean(dto.ready, `${path}.ready`),
  }
}

export const WorldConverter = {
  toVo(value: unknown, path = "area"): WorldAreaVo {
    const dto = parseObject(value, path)
    return WorldAreaVo.create({
      id: parseString(dto.id, `${path}.id`),
      name: parseString(dto.name, `${path}.name`),
      stars: toStars(dto.stars, `${path}.stars`),
      liberation:
        dto.liberation === null ? null : toLiberation(dto.liberation, `${path}.liberation`),
      places: parseArray(dto.places, `${path}.places`, toPlace),
    })
  },
}
