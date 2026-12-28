import {
  attackKinds,
  CharacterVo,
  type AdventureSettings,
  type BaseStats,
  type CharacterStats,
  type CreateCharacterCommand,
} from "../game/character"
import { growthStatKeys } from "../game/jobBook"
import { jobBonusTargets } from "../game/jobBonus"
import {
  type DamageBreakdown,
  type DamageTerm,
  type StatBreakdownValue,
  StatBreakdownVo,
} from "../game/statBreakdown"
import {
  parseArray,
  parseBoolean,
  parseNullableNumber,
  parseNullableString,
  parseNumber,
  parseObject,
  parseOneOf,
  parseString,
} from "./parse"
import type { components } from "./schema"

type Schemas = components["schemas"]
export type CharacterDto = Schemas["CharacterResponse"]
export type CreateCharacterDto = Schemas["CreateCharacterRequest"]
export type AdventureSettingsDto = Schemas["AdventureSettingsRequest"]

export const toBaseStats = (value: unknown, path: string): BaseStats => {
  const dto = parseObject(value, path)
  return {
    strength: parseNumber(dto.strength, `${path}.strength`),
    intelligence: parseNumber(dto.intelligence, `${path}.intelligence`),
    agility: parseNumber(dto.agility, `${path}.agility`),
    spirit: parseNumber(dto.spirit, `${path}.spirit`),
  }
}

const toStats = (value: unknown, path: string): CharacterStats => {
  const dto = parseObject(value, path)
  return {
    ...toBaseStats(dto, path),
    // 兩份傷害是上限
    physicalDamage: parseNumber(dto.physicalDamage, `${path}.physicalDamage`),
    magicDamage: parseNumber(dto.magicDamage, `${path}.magicDamage`),
    physicalArmor: parseNumber(dto.physicalArmor, `${path}.physicalArmor`),
    magicArmor: parseNumber(dto.magicArmor, `${path}.magicArmor`),
    hit: parseNumber(dto.hit, `${path}.hit`),
    evasion: parseNumber(dto.evasion, `${path}.evasion`),
    physicalCritical: parseNumber(dto.physicalCritical, `${path}.physicalCritical`),
    magicCritical: parseNumber(dto.magicCritical, `${path}.magicCritical`),
    physicalCriticalResistance: parseNumber(
      dto.physicalCriticalResistance,
      `${path}.physicalCriticalResistance`,
    ),
    magicCriticalResistance: parseNumber(
      dto.magicCriticalResistance,
      `${path}.magicCriticalResistance`,
    ),
    magicResistance: parseNumber(dto.magicResistance, `${path}.magicResistance`),
    statusResistance: parseNumber(dto.statusResistance, `${path}.statusResistance`),
    maxHealthPoints: parseNumber(dto.maxHealthPoints, `${path}.maxHealthPoints`),
    maxManaPoints: parseNumber(dto.maxManaPoints, `${path}.maxManaPoints`),
  }
}

const toSettings = (value: unknown, path: string): AdventureSettings => {
  const dto = parseObject(value, path)
  const percent = (key: string) => parseNumber(dto[key], `${path}.${key}`)
  return {
    potionHealthPointsPercent: percent("potionHealthPointsPercent"),
    potionManaPointsPercent: percent("potionManaPointsPercent"),
    restHealthPointsPercent: percent("restHealthPointsPercent"),
    restManaPointsPercent: percent("restManaPointsPercent"),
    escapeHealthPointsPercent: percent("escapeHealthPointsPercent"),
    healthPotionItemId: parseNullableString(dto.healthPotionItemId, `${path}.healthPotionItemId`),
    manaPotionItemId: parseNullableString(dto.manaPotionItemId, `${path}.manaPotionItemId`),
  }
}

export const CharacterConverter = {
  toVo(value: unknown, path = "character"): CharacterVo {
    const dto = parseObject(value, path)
    return CharacterVo.create({
      name: parseString(dto.name, `${path}.name`),
      level: parseNumber(dto.level, `${path}.level`),
      experience: parseNumber(dto.experience, `${path}.experience`),
      nextLevelExperience: parseNumber(dto.nextLevelExperience, `${path}.nextLevelExperience`),
      money: parseNumber(dto.money, `${path}.money`),
      healthPoints: parseNumber(dto.healthPoints, `${path}.healthPoints`),
      manaPoints: parseNumber(dto.manaPoints, `${path}.manaPoints`),
      sex: parseNumber(dto.sex, `${path}.sex`),
      birth: parseNumber(dto.birth, `${path}.birth`),
      jobId: parseString(dto.jobId, `${path}.jobId`),
      jobName: parseString(dto.jobName, `${path}.jobName`),
      dominantAttackKind: parseOneOf(
        dto.dominantAttackKind,
        attackKinds,
        `${path}.dominantAttackKind`,
      ),
      stats: toStats(dto.stats, `${path}.stats`),
      baseStats: toBaseStats(dto.baseStats, `${path}.baseStats`),
      baseMaxHealthPoints: parseNumber(dto.baseMaxHealthPoints, `${path}.baseMaxHealthPoints`),
      baseMaxManaPoints: parseNumber(dto.baseMaxManaPoints, `${path}.baseMaxManaPoints`),
      placeId: parseNumber(dto.placeId, `${path}.placeId`),
      placeName: parseString(dto.placeName, `${path}.placeName`),
      subPlace: parseNullableNumber(dto.subPlace, `${path}.subPlace`),
      subPlaceName: parseNullableString(dto.subPlaceName, `${path}.subPlaceName`),
      areaName: parseString(dto.areaName, `${path}.areaName`),
      jobProficiency: parseArray(dto.jobProficiency, `${path}.jobProficiency`, (item, itemPath) => {
        const row = parseObject(item, itemPath)
        return {
          jobId: parseString(row.jobId, `${itemPath}.jobId`),
          proficiency: parseNumber(row.proficiency, `${itemPath}.proficiency`),
        }
      }),
      settings: toSettings(dto.settings, `${path}.settings`),
    })
  },
}

export const CreateCharacterConverter = {
  toDto(command: CreateCharacterCommand): CreateCharacterDto {
    return {
      name: command.name,
      sex: command.sex,
      birth: command.birth,
      jobId: command.jobId,
    }
  },
}

export const AdventureSettingsConverter = {
  toDto(settings: AdventureSettings): AdventureSettingsDto {
    return { ...settings }
  },
}

const toDamageTerm = (value: unknown, path: string): DamageTerm => {
  const term = parseObject(value, path)
  return {
    stat: parseOneOf(term.stat, growthStatKeys, `${path}.stat`),
    value: parseNumber(term.value, `${path}.value`),
    weight: parseNumber(term.weight, `${path}.weight`),
    product: parseNumber(term.product, `${path}.product`),
  }
}

const toStatBreakdownValue = (value: unknown, path: string): StatBreakdownValue => {
  const dto = parseObject(value, path)
  return {
    target: parseOneOf(dto.target, jobBonusTargets, `${path}.target`),
    terms: parseArray(dto.terms, `${path}.terms`, toDamageTerm),
    base: parseNumber(dto.base, `${path}.base`),
    equipment: parseNumber(dto.equipment, `${path}.equipment`),
    jobFlat: parseNumber(dto.jobFlat, `${path}.jobFlat`),
    proficiencyFlat: parseNumber(dto.proficiencyFlat, `${path}.proficiencyFlat`),
    subtotal: parseNumber(dto.subtotal, `${path}.subtotal`),
    jobPercent: parseNumber(dto.jobPercent, `${path}.jobPercent`),
    proficiencyPercent: parseNumber(dto.proficiencyPercent, `${path}.proficiencyPercent`),
    value: parseNumber(dto.value, `${path}.value`),
    floored: parseBoolean(dto.floored, `${path}.floored`),
  }
}

const toDamageBreakdown = (value: unknown, path: string): DamageBreakdown | null => {
  if (value === null) return null
  const dto = parseObject(value, path)
  return {
    terms: parseArray(dto.terms, `${path}.terms`, toDamageTerm),
    baseDamage: parseNumber(dto.baseDamage, `${path}.baseDamage`),
    equipmentAttack: parseNumber(dto.equipmentAttack, `${path}.equipmentAttack`),
    maximum: parseNumber(dto.maximum, `${path}.maximum`),
    stability: parseNumber(dto.stability, `${path}.stability`),
    minimum: parseNumber(dto.minimum, `${path}.minimum`),
  }
}

export const StatBreakdownConverter = {
  toVo(value: unknown, path = "statBreakdown"): StatBreakdownVo {
    const dto = parseObject(value, path)
    return StatBreakdownVo.create({
      values: parseArray(dto.values, `${path}.values`, toStatBreakdownValue),
      physicalDamage: toDamageBreakdown(dto.physicalDamage, `${path}.physicalDamage`),
      magicDamage: toDamageBreakdown(dto.magicDamage, `${path}.magicDamage`),
    })
  },
}
