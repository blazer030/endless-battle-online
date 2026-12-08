import type { components } from "../../api/schema"
import {
  parseArray,
  parseNullableString,
  parseNumber,
  parseObject,
  parseOneOf,
  parseOptionalNumber,
  parseString,
} from "../shared/parse"
import { contentStats, contentStatValues, type ContentStatKey } from "../shared/stats"
import { jobBonusKinds, jobBonusTargets } from "./jobBonuses"
import { JobVo, type JobBonusVo } from "./JobVo"

const bonusTargetValues = jobBonusTargets.map(({ value }) => value)
const bonusKindValues = jobBonusKinds.map(({ value }) => value)

export type JobDto = components["schemas"]["JobRecord"]

const parseBonus = (item: unknown, itemPath: string): JobBonusVo => {
  const bonus = parseObject(item, itemPath)
  return {
    target: parseOneOf(bonus.target, `${itemPath}.target`, bonusTargetValues),
    kind: parseOneOf(bonus.kind, `${itemPath}.kind`, bonusKindValues),
    value: parseNumber(bonus.value, `${itemPath}.value`),
  }
}

export const JobConverter = {
  toVo(dto: JobDto, path = "job"): JobVo {
    const growth = parseObject(dto.growth, `${path}.growth`)
    const damage = parseObject(dto.damage, `${path}.damage`)
    const weights = parseObject(damage.weights, `${path}.damage.weights`)
    const rangeAt = (value: unknown, rangePath: string) => {
      const range = parseObject(value, rangePath)
      return {
        minimum: parseNumber(range.minimum, `${rangePath}.minimum`),
        maximum: parseNumber(range.maximum, `${rangePath}.maximum`),
      }
    }
    return JobVo.create({
      id: parseString(dto.id, `${path}.id`),
      name: parseString(dto.name, `${path}.name`),
      tier: parseNumber(dto.tier, `${path}.tier`),
      parentJobId: parseNullableString(dto.parentJobId, `${path}.parentJobId`),
      proficiencyLevelCosts: parseArray(
        dto.proficiencyLevelCosts,
        `${path}.proficiencyLevelCosts`,
        (item, itemPath) => parseNumber(item, itemPath),
      ),
      proficiencyRequirements: parseArray(
        dto.proficiencyRequirements,
        `${path}.proficiencyRequirements`,
        (item, itemPath) => {
          const requirement = parseObject(item, itemPath)
          return {
            jobId: parseString(requirement.jobId, `${itemPath}.jobId`),
            level: parseNumber(requirement.level, `${itemPath}.level`),
          }
        },
      ),
      proficiencyLevelBonuses: parseArray(
        dto.proficiencyLevelBonuses,
        `${path}.proficiencyLevelBonuses`,
        parseBonus,
      ),
      masterySkillId: parseNullableString(dto.masterySkillId ?? null, `${path}.masterySkillId`),
      statRequirements: parseArray(
        dto.statRequirements,
        `${path}.statRequirements`,
        (item, itemPath) => {
          const requirement = parseObject(item, itemPath)
          return {
            stat: parseOneOf(requirement.stat, `${itemPath}.stat`, contentStatValues),
            minimum: parseNumber(requirement.minimum, `${itemPath}.minimum`),
          }
        },
      ),
      mainStat: parseOneOf(dto.mainStat, `${path}.mainStat`, contentStatValues),
      growth: contentStats.map(({ key }) => ({
        stat: key,
        ...rangeAt(growth[key], `${path}.growth.${key}`),
      })),
      healthGrowth: rangeAt(growth.maxHealthPoints, `${path}.growth.maxHealthPoints`),
      manaGrowth: rangeAt(growth.maxManaPoints, `${path}.growth.maxManaPoints`),
      startingHealthPoints:
        parseOptionalNumber(dto.startingHealthPoints, `${path}.startingHealthPoints`) ?? null,
      startingManaPoints:
        parseOptionalNumber(dto.startingManaPoints, `${path}.startingManaPoints`) ?? null,
      damage: {
        weights: {
          strength: parseNumber(weights.strength, `${path}.damage.weights.strength`),
          intelligence: parseNumber(weights.intelligence, `${path}.damage.weights.intelligence`),
          agility: parseNumber(weights.agility, `${path}.damage.weights.agility`),
          spirit: parseNumber(weights.spirit, `${path}.damage.weights.spirit`),
        },
        physicalMultiplier: parseNumber(
          damage.physicalMultiplier,
          `${path}.damage.physicalMultiplier`,
        ),
        magicMultiplier: parseNumber(damage.magicMultiplier, `${path}.damage.magicMultiplier`),
        stability: parseNumber(damage.stability, `${path}.damage.stability`),
      },
      bonuses: parseArray(dto.bonuses, `${path}.bonuses`, parseBonus),
    })
  },

  toDto(vo: JobVo): JobDto {
    const rangeOf = (key: ContentStatKey) => {
      const row = vo.growth.find((candidate) => candidate.stat === key)
      return { minimum: row?.minimum ?? 0, maximum: row?.maximum ?? 0 }
    }
    return {
      id: vo.id,
      name: vo.name,
      tier: vo.tier,
      parentJobId: vo.parentJobId,
      proficiencyLevelCosts: [...vo.proficiencyLevelCosts],
      proficiencyRequirements: vo.proficiencyRequirements.map((requirement) => ({
        ...requirement,
      })),
      proficiencyLevelBonuses: vo.proficiencyLevelBonuses.map((bonus) => ({ ...bonus })),
      masterySkillId: vo.masterySkillId,
      statRequirements: vo.statRequirements.map((requirement) => ({ ...requirement })),
      mainStat: vo.mainStat,
      growth: {
        strength: rangeOf("strength"),
        intelligence: rangeOf("intelligence"),
        agility: rangeOf("agility"),
        spirit: rangeOf("spirit"),
        maxHealthPoints: { ...vo.healthGrowth },
        maxManaPoints: { ...vo.manaGrowth },
      },
      startingHealthPoints: vo.startingHealthPoints,
      startingManaPoints: vo.startingManaPoints,
      damage: { ...vo.damage, weights: { ...vo.damage.weights } },
      bonuses: vo.bonuses.map((bonus) => ({ ...bonus })),
    }
  },
}
