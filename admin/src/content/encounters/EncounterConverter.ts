import type { components } from "../../api/schema"
import { parseNullableNumber, parseNumber, parseString } from "../shared/parse"
import { EncounterVo } from "./EncounterVo"

export type EncounterDto = components["schemas"]["EncounterRecord"]

export const EncounterConverter = {
  toVo(dto: EncounterDto, path = "encounter"): EncounterVo {
    return EncounterVo.create({
      placeId: parseNumber(dto.placeId, `${path}.placeId`),
      subPlace: parseNullableNumber(dto.subPlace, `${path}.subPlace`),
      monsterId: parseString(dto.monsterId, `${path}.monsterId`),
      minimumLevel: parseNumber(dto.minimumLevel, `${path}.minimumLevel`),
      maximumLevel: parseNumber(dto.maximumLevel, `${path}.maximumLevel`),
      minimumStars: parseNumber(dto.minimumStars, `${path}.minimumStars`),
    })
  },

  toDto(vo: EncounterVo): EncounterDto {
    return {
      id: vo.id,
      placeId: vo.placeId,
      subPlace: vo.subPlace,
      monsterId: vo.monsterId,
      minimumLevel: vo.minimumLevel,
      maximumLevel: vo.maximumLevel,
      minimumStars: vo.minimumStars,
    }
  },
}
