import type { components } from "../../api/schema"
import { contentElements } from "../shared/elements"
import { parseDrop } from "../shared/drops"
import {
  parseArray,
  parseBoolean,
  parseNullableString,
  parseNumber,
  parseObject,
  parseOneOf,
  parseOptionalNumber,
  parseString,
} from "../shared/parse"
import { MonsterVo } from "./MonsterVo"
import { monsterRarities } from "./rarity"

export type MonsterDto = components["schemas"]["MonsterRecord"]

const isPresent = (value: unknown) => value !== undefined && value !== null

// 可選欄位沒寫時不送，內容檔也就不會出現這個鍵
const optional = <K extends string>(key: K, value: number | null) =>
  value === null ? {} : ({ [key]: value } as Record<K, number>)

export const MonsterConverter = {
  // 回應只有執行時才知道真正的形狀，所以逐欄檢查；不認識的欄位不會進到 VO
  toVo(dto: MonsterDto, path = "monster"): MonsterVo {
    const field = (name: keyof MonsterDto) => `${path}.${name}`
    return MonsterVo.create({
      id: parseString(dto.id, field("id")),
      name: parseString(dto.name, field("name")),
      hitPoints: parseNumber(dto.hitPoints, field("hitPoints")),
      skillPoints: parseNumber(dto.skillPoints, field("skillPoints")),
      physicalDamage: parseNumber(dto.physicalDamage, field("physicalDamage")),
      magicDamage: parseNumber(dto.magicDamage, field("magicDamage")),
      physicalArmor: parseNumber(dto.physicalArmor, field("physicalArmor")),
      magicArmor: parseNumber(dto.magicArmor, field("magicArmor")),
      hit: parseOptionalNumber(dto.hit, field("hit")) ?? null,
      evasion: parseOptionalNumber(dto.evasion, field("evasion")) ?? null,
      stability: parseOptionalNumber(dto.stability, field("stability")) ?? null,
      armorPenetration:
        parseOptionalNumber(dto.armorPenetration, field("armorPenetration")) ?? null,
      physicalCritical:
        parseOptionalNumber(dto.physicalCritical, field("physicalCritical")) ?? null,
      magicCritical: parseOptionalNumber(dto.magicCritical, field("magicCritical")) ?? null,
      physicalCriticalResistance:
        parseOptionalNumber(dto.physicalCriticalResistance, field("physicalCriticalResistance")) ??
        null,
      magicCriticalResistance:
        parseOptionalNumber(dto.magicCriticalResistance, field("magicCriticalResistance")) ?? null,
      magicResistance: parseOptionalNumber(dto.magicResistance, field("magicResistance")) ?? null,
      statusResistance:
        parseOptionalNumber(dto.statusResistance, field("statusResistance")) ?? null,
      strength: parseNumber(dto.strength, field("strength")),
      intelligence: parseNumber(dto.intelligence, field("intelligence")),
      agility: parseNumber(dto.agility, field("agility")),
      spirit: parseNumber(dto.spirit, field("spirit")),
      element: parseOneOf(dto.element, field("element"), contentElements),
      encounterRate: parseNumber(dto.encounterRate, field("encounterRate")),
      experience: parseNumber(dto.experience, field("experience")),
      money: parseNumber(dto.money, field("money")),
      drops: parseArray(dto.drops, `${path}.drops`, parseDrop),
      stars: parseArray(dto.stars, field("stars"), (item, itemPath) => {
        const settings = parseObject(item, itemPath)
        return {
          star: parseNumber(settings.star, `${itemPath}.star`),
          drops: parseArray(settings.drops, `${itemPath}.drops`, parseDrop),
        }
      }),
      skills: parseArray(dto.skills, field("skills"), (item, itemPath) => {
        const skill = parseObject(item, itemPath)
        return {
          skillId: parseString(skill.skillId, `${itemPath}.skillId`),
          level: parseNumber(skill.level, `${itemPath}.level`),
          activationRate: parseNumber(skill.activationRate, `${itemPath}.activationRate`),
        }
      }),
      exclusiveMissionId: parseNullableString(dto.exclusiveMissionId, field("exclusiveMissionId")),
      isNpc: parseBoolean(dto.isNpc, field("isNpc")),
      npcMessage: parseNullableString(dto.npcMessage, field("npcMessage")),
      rarity: isPresent(dto.rarity)
        ? parseOneOf(dto.rarity, field("rarity"), monsterRarities)
        : null,
      hatchable: isPresent(dto.hatchable) ? parseBoolean(dto.hatchable, field("hatchable")) : null,
      effectiveRarity: parseOneOf(dto.effectiveRarity, field("effectiveRarity"), monsterRarities),
      effectiveHatchable: parseBoolean(dto.effectiveHatchable, field("effectiveHatchable")),
    })
  },

  toDto(vo: MonsterVo): MonsterDto {
    return {
      id: vo.id,
      name: vo.name,
      hitPoints: vo.hitPoints,
      skillPoints: vo.skillPoints,
      physicalDamage: vo.physicalDamage,
      magicDamage: vo.magicDamage,
      physicalArmor: vo.physicalArmor,
      magicArmor: vo.magicArmor,
      ...optional("hit", vo.hit),
      ...optional("evasion", vo.evasion),
      ...optional("stability", vo.stability),
      ...optional("armorPenetration", vo.armorPenetration),
      ...optional("physicalCritical", vo.physicalCritical),
      ...optional("magicCritical", vo.magicCritical),
      ...optional("physicalCriticalResistance", vo.physicalCriticalResistance),
      ...optional("magicCriticalResistance", vo.magicCriticalResistance),
      ...optional("magicResistance", vo.magicResistance),
      ...optional("statusResistance", vo.statusResistance),
      strength: vo.strength,
      intelligence: vo.intelligence,
      agility: vo.agility,
      spirit: vo.spirit,
      element: vo.element,
      encounterRate: vo.encounterRate,
      experience: vo.experience,
      money: vo.money,
      drops: vo.drops.map((drop) => ({ ...drop })),
      stars: vo.stars.map(({ star, drops }) => ({
        star,
        drops: drops.map((drop) => ({ ...drop })),
      })),
      skills: vo.skills.map((skill) => ({ ...skill })),
      exclusiveMissionId: vo.exclusiveMissionId,
      isNpc: vo.isNpc,
      npcMessage: vo.npcMessage,
      ...(vo.rarity === null ? {} : { rarity: vo.rarity }),
      ...(vo.hatchable === null ? {} : { hatchable: vo.hatchable }),
    }
  },
}
