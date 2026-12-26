import {
  InfoJobVo,
  normalAttacks,
  type InfoJobDamage,
  type InfoSkill,
  type InfoSkillLevel,
} from "../game/infoJobs"
import { growthStatKeys } from "../game/jobBook"
import type { JobBonus } from "../game/jobBonus"
import { skillTypes } from "../game/skillOverview"
import { toCombatWeights, toJobBonus, toJobDamage } from "./inventoryData"
import {
  ParseError,
  parseArray,
  parseBoolean,
  parseNullableNumber,
  parseNullableString,
  parseNumber,
  parseObject,
  parseOneOf,
  parseString,
} from "./parse"
import { toGrowth, toGrowthRange, toProficiencyRequirement, toStatRequirements } from "./publicData"
import type { components } from "./schema"
import { toDetailRow } from "./skillData"

export type InfoJobDto = components["schemas"]["InfoJobResponse"]

const toDamage = (value: unknown, path: string): InfoJobDamage => {
  const dto = parseObject(value, path)
  return {
    ...toJobDamage(value, path),
    stability: parseNumber(dto.stability, `${path}.stability`),
    normalAttack: parseOneOf(dto.normalAttack, normalAttacks, `${path}.normalAttack`),
  }
}

const toLevelBonus = (value: unknown, path: string): JobBonus & { level: number } => ({
  ...toJobBonus(value, path),
  level: parseNumber(parseObject(value, path).level, `${path}.level`),
})

const toSkillLevel = (value: unknown, path: string): InfoSkillLevel => {
  const dto = parseObject(value, path)
  return {
    level: parseNumber(dto.level, `${path}.level`),
    money: parseNumber(dto.money, `${path}.money`),
    rows: parseArray(dto.rows, `${path}.rows`, toDetailRow),
  }
}

const toSkill = (value: unknown, path: string): InfoSkill => {
  const dto = parseObject(value, path)
  const maxLevel = parseNumber(dto.maxLevel, `${path}.maxLevel`)
  const levels = parseArray(dto.levels, `${path}.levels`, toSkillLevel)
  // 畫面用等級當索引取那一級的列
  if (levels.length !== maxLevel) throw new ParseError(`${path}.levels`, `${maxLevel} 級的陣列`)
  return {
    id: parseString(dto.id, `${path}.id`),
    name: parseString(dto.name, `${path}.name`),
    slotType: parseOneOf(dto.type, skillTypes, `${path}.type`),
    description: parseString(dto.description, `${path}.description`),
    icon: parseNullableString(dto.icon, `${path}.icon`),
    maxLevel,
    mastery: parseBoolean(dto.mastery, `${path}.mastery`),
    levels,
  }
}

export const InfoJobConverter = {
  toVo(value: unknown, path = "job"): InfoJobVo {
    const dto = parseObject(value, path)
    const growth = parseObject(dto.growth, `${path}.growth`)
    const criticalDamage = parseObject(dto.criticalDamage, `${path}.criticalDamage`)
    return InfoJobVo.create({
      id: parseString(dto.id, `${path}.id`),
      name: parseString(dto.name, `${path}.name`),
      tier: parseNumber(dto.tier, `${path}.tier`),
      statRequirements: toStatRequirements(dto.statRequirements, `${path}.statRequirements`),
      proficiencyRequirements: parseArray(
        dto.proficiencyRequirements,
        `${path}.proficiencyRequirements`,
        toProficiencyRequirement,
      ),
      mainStat: parseOneOf(dto.mainStat, growthStatKeys, `${path}.mainStat`),
      growth: toGrowth(growth, `${path}.growth`),
      maxHealthPointsGrowth: toGrowthRange(
        growth.maxHealthPoints,
        `${path}.growth.maxHealthPoints`,
      ),
      maxManaPointsGrowth: toGrowthRange(growth.maxManaPoints, `${path}.growth.maxManaPoints`),
      startingHealthPoints: parseNullableNumber(
        dto.startingHealthPoints,
        `${path}.startingHealthPoints`,
      ),
      startingManaPoints: parseNullableNumber(dto.startingManaPoints, `${path}.startingManaPoints`),
      bonuses: parseArray(dto.bonuses, `${path}.bonuses`, toJobBonus),
      damage: toDamage(dto.damage, `${path}.damage`),
      combatWeights: toCombatWeights(dto.combatWeights, `${path}.combatWeights`),
      criticalDamage: {
        physical: parseNumber(criticalDamage.physical, `${path}.criticalDamage.physical`),
        magic: parseNumber(criticalDamage.magic, `${path}.criticalDamage.magic`),
      },
      proficiencyLevelCosts: parseArray(
        dto.proficiencyLevelCosts,
        `${path}.proficiencyLevelCosts`,
        parseNumber,
      ),
      proficiencyLevelBonuses: parseArray(
        dto.proficiencyLevelBonuses,
        `${path}.proficiencyLevelBonuses`,
        toLevelBonus,
      ),
      skills: parseArray(dto.skills, `${path}.skills`, toSkill),
    })
  },
}
