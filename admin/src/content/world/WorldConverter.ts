import type { components } from "../../api/schema"
import { parseDrop } from "../shared/drops"
import {
  parseArray,
  parseBoolean,
  parseNullableNumber,
  parseNumber,
  parseObject,
  parseString,
} from "../shared/parse"
import { AreaVo, PlaceVo, type AreaStarVo, type LiberationVo } from "./WorldVo"

export type AreaDto = components["schemas"]["AreaRecord"]

export type PlaceDto = components["schemas"]["PlaceRecord"]

const parseLiberation = (value: unknown, path: string): LiberationVo => {
  const liberation = parseObject(value, path)
  return {
    title: parseString(liberation.title, `${path}.title`),
    kills: parseArray(liberation.kills, `${path}.kills`, (item, itemPath) => {
      const kill = parseObject(item, itemPath)
      return {
        monsterId: parseString(kill.monsterId, `${itemPath}.monsterId`),
        count: parseNumber(kill.count, `${itemPath}.count`),
        minimumMonsterLevel: parseNullableNumber(
          kill.minimumMonsterLevel,
          `${itemPath}.minimumMonsterLevel`,
        ),
      }
    }),
    deliver: parseArray(liberation.deliver, `${path}.deliver`, (item, itemPath) => {
      const delivery = parseObject(item, itemPath)
      return {
        itemId: parseString(delivery.itemId, `${itemPath}.itemId`),
        quantity: parseNumber(delivery.quantity, `${itemPath}.quantity`),
      }
    }),
  }
}

const parseStar = (value: unknown, path: string): AreaStarVo => {
  const star = parseObject(value, path)
  return {
    levelBonus: parseNumber(star.levelBonus, `${path}.levelBonus`),
    experienceMultiplier: parseNumber(star.experienceMultiplier, `${path}.experienceMultiplier`),
    liberation:
      star.liberation === null ? null : parseLiberation(star.liberation, `${path}.liberation`),
  }
}

export const AreaConverter = {
  toVo(dto: AreaDto, path = "area"): AreaVo {
    return AreaVo.create({
      id: parseString(dto.id, `${path}.id`),
      name: parseString(dto.name, `${path}.name`),
      placeIds: parseArray(dto.placeIds, `${path}.placeIds`, parseNumber),
      experienceMultiplier: parseNumber(dto.experienceMultiplier, `${path}.experienceMultiplier`),
      published: parseBoolean(dto.published, `${path}.published`),
      stars: parseArray(dto.stars, `${path}.stars`, parseStar),
    })
  },

  toDto(vo: AreaVo): AreaDto {
    return {
      id: vo.id,
      name: vo.name,
      placeIds: [...vo.placeIds],
      experienceMultiplier: vo.experienceMultiplier,
      published: vo.published,
      stars: vo.stars.map((star) => ({
        ...star,
        liberation: star.liberation && {
          title: star.liberation.title,
          kills: star.liberation.kills.map((kill) => ({ ...kill })),
          deliver: star.liberation.deliver.map((delivery) => ({ ...delivery })),
        },
      })),
    }
  },
}

export const PlaceConverter = {
  toVo(dto: PlaceDto, path = "place"): PlaceVo {
    const recommendedPath = `${path}.recommendedLevel`
    const recommended = parseObject(dto.recommendedLevel, recommendedPath)
    return PlaceVo.create({
      id: parseNumber(dto.id, `${path}.id`),
      name: parseString(dto.name, `${path}.name`),
      subPlaceNames: parseArray(dto.subPlaceNames, `${path}.subPlaceNames`, parseString),
      recommendedMinimum: parseNumber(recommended.minimum, `${recommendedPath}.minimum`),
      recommendedMaximum: parseNumber(recommended.maximum, `${recommendedPath}.maximum`),
      drops: parseArray(dto.drops, `${path}.drops`, parseDrop),
    })
  },

  toDto(vo: PlaceVo): PlaceDto {
    return {
      id: vo.id,
      name: vo.name,
      subPlaceNames: [...vo.subPlaceNames],
      recommendedLevel: { minimum: vo.recommendedMinimum, maximum: vo.recommendedMaximum },
      drops: vo.drops.map((drop) => ({ ...drop })),
    }
  },
}
