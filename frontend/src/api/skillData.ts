import { toJobBonus } from "./inventoryData"
import { growthStatKeys } from "../game/jobBook"
import {
  JobChoiceVo,
  type JobChoiceSkill,
  type JobLevelBonus,
  type JobMasterySkill,
  type JobChoiceSkillLevel,
  type JobProficiencyRequirementCheck,
  type JobStatCheck,
  SkillOverviewVo,
  skillTimings,
  skillTypes,
  type LearnableSkill,
  type LearnableSkillNextLevel,
  type Skill,
  skillDetailKinds,
  type SkillDetailRow,
  type SkillJob,
  type SkillNextLevel,
  type SkillPrerequisiteCheck,
  type SkillSlotCommand,
} from "../game/skillOverview"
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
import {
  toGrowth,
  toGrowthRange,
  toPrerequisite,
  toProficiencyRequirement,
  toStatRequirement,
} from "./publicData"
import type { components } from "./schema"

type SetSkillSlotsDto = components["schemas"]["SetSkillSlotsRequest"]

const toPrerequisiteCheck = (value: unknown, path: string): SkillPrerequisiteCheck | null => {
  const prerequisite = toPrerequisite(value, path)
  if (prerequisite === null) return null
  return { ...prerequisite, met: parseBoolean(parseObject(value, path).met, `${path}.met`) }
}

const toProficiencyRequirementCheck = (
  value: unknown,
  path: string,
): JobProficiencyRequirementCheck => {
  const dto = parseObject(value, path)
  return {
    ...toProficiencyRequirement(value, path),
    currentLevel: parseNumber(dto.currentLevel, `${path}.currentLevel`),
    met: parseBoolean(dto.met, `${path}.met`),
  }
}

const toStatCheck = (value: unknown, path: string): JobStatCheck => ({
  ...toStatRequirement(value, path),
  met: parseBoolean(parseObject(value, path).met, `${path}.met`),
})

const toNextLevel = (value: unknown, path: string): SkillNextLevel | null => {
  if (value === null) return null
  const dto = parseObject(value, path)
  return {
    level: parseNumber(dto.level, `${path}.level`),
    money: parseNumber(dto.money, `${path}.money`),
    proficiency: parseNumber(dto.proficiency, `${path}.proficiency`),
    summary: parseString(dto.summary, `${path}.summary`),
    canLearn: parseBoolean(dto.canLearn, `${path}.canLearn`),
    enoughMoney: parseBoolean(dto.enoughMoney, `${path}.enoughMoney`),
    enoughProficiency: parseBoolean(dto.enoughProficiency, `${path}.enoughProficiency`),
  }
}

const toSkill = (value: unknown, path: string): Skill => {
  const dto = parseObject(value, path)
  return {
    id: parseString(dto.id, `${path}.id`),
    name: parseString(dto.name, `${path}.name`),
    slotType: parseOneOf(dto.slotType, skillTypes, `${path}.slotType`),
    timing: parseOneOf(dto.timing, skillTimings, `${path}.timing`),
    description: parseString(dto.description, `${path}.description`),
    icon: parseNullableString(dto.icon, `${path}.icon`),
    level: parseNumber(dto.level, `${path}.level`),
    maxLevel: parseNumber(dto.maxLevel, `${path}.maxLevel`),
    summary: parseNullableString(dto.summary, `${path}.summary`),
    taughtByCurrentJob: parseBoolean(dto.taughtByCurrentJob, `${path}.taughtByCurrentJob`),
    prerequisite: toPrerequisiteCheck(dto.prerequisite, `${path}.prerequisite`),
    next: toNextLevel(dto.next, `${path}.next`),
  }
}

const toDetailRow = (value: unknown, path: string): SkillDetailRow => {
  const dto = parseObject(value, path)
  return {
    kind: parseOneOf(dto.kind, skillDetailKinds, `${path}.kind`),
    text: parseString(dto.text, `${path}.text`),
  }
}

const toLearnableNextLevel = (value: unknown, path: string): LearnableSkillNextLevel | null => {
  if (value === null) return null
  const dto = parseObject(value, path)
  return {
    level: parseNumber(dto.level, `${path}.level`),
    money: parseNumber(dto.money, `${path}.money`),
    skillPoints: parseNumber(dto.skillPoints, `${path}.skillPoints`),
    rows: parseArray(dto.rows, `${path}.rows`, toDetailRow),
    canLearn: parseBoolean(dto.canLearn, `${path}.canLearn`),
    enoughMoney: parseBoolean(dto.enoughMoney, `${path}.enoughMoney`),
    enoughSkillPoints: parseBoolean(dto.enoughSkillPoints, `${path}.enoughSkillPoints`),
  }
}

const toLearnableSkill = (value: unknown, path: string): LearnableSkill => {
  const dto = parseObject(value, path)
  return {
    id: parseString(dto.id, `${path}.id`),
    name: parseString(dto.name, `${path}.name`),
    slotType: parseOneOf(dto.slotType, skillTypes, `${path}.slotType`),
    timing: parseOneOf(dto.timing, skillTimings, `${path}.timing`),
    description: parseString(dto.description, `${path}.description`),
    icon: parseNullableString(dto.icon, `${path}.icon`),
    level: parseNumber(dto.level, `${path}.level`),
    maxLevel: parseNumber(dto.maxLevel, `${path}.maxLevel`),
    rows: dto.rows === null ? null : parseArray(dto.rows, `${path}.rows`, toDetailRow),
    prerequisite: toPrerequisiteCheck(dto.prerequisite, `${path}.prerequisite`),
    next: toLearnableNextLevel(dto.next, `${path}.next`),
    mastery: parseBoolean(dto.mastery, `${path}.mastery`),
  }
}

const toSkillJob = (value: unknown, path: string): SkillJob => {
  const dto = parseObject(value, path)
  return {
    jobId: parseString(dto.jobId, `${path}.jobId`),
    jobName: parseString(dto.jobName, `${path}.jobName`),
    tier: parseNumber(dto.tier, `${path}.tier`),
    current: parseBoolean(dto.current, `${path}.current`),
    skillPoints: parseNumber(dto.skillPoints, `${path}.skillPoints`),
    skills: parseArray(dto.skills, `${path}.skills`, toLearnableSkill),
  }
}

const toJobChoiceSkillLevel = (value: unknown, path: string): JobChoiceSkillLevel => {
  const dto = parseObject(value, path)
  return {
    level: parseNumber(dto.level, `${path}.level`),
    rows: parseArray(dto.rows, `${path}.rows`, toDetailRow),
  }
}

const toJobChoiceSkill = (value: unknown, path: string): JobChoiceSkill => {
  const dto = parseObject(value, path)
  return {
    id: parseString(dto.id, `${path}.id`),
    name: parseString(dto.name, `${path}.name`),
    description: parseString(dto.description, `${path}.description`),
    slotType: parseOneOf(dto.slotType, skillTypes, `${path}.slotType`),
    icon: parseNullableString(dto.icon, `${path}.icon`),
    maxLevel: parseNumber(dto.maxLevel, `${path}.maxLevel`),
    level: parseNumber(dto.level, `${path}.level`),
    prerequisite: toPrerequisite(dto.prerequisite, `${path}.prerequisite`),
    levels: parseArray(dto.levels, `${path}.levels`, toJobChoiceSkillLevel),
  }
}

const toJobLevelBonus = (value: unknown, path: string): JobLevelBonus => {
  const dto = parseObject(value, path)
  return {
    ...toJobBonus(value, path),
    level: parseNumber(dto.level, `${path}.level`),
    reached: parseBoolean(dto.reached, `${path}.reached`),
  }
}

const toJobMasterySkill = (value: unknown, path: string): JobMasterySkill | null => {
  if (value === null) return null
  const dto = parseObject(value, path)
  return {
    id: parseString(dto.id, `${path}.id`),
    name: parseString(dto.name, `${path}.name`),
    slotType: parseOneOf(dto.slotType, skillTypes, `${path}.slotType`),
    timing: parseOneOf(dto.timing, skillTimings, `${path}.timing`),
    description: parseString(dto.description, `${path}.description`),
    icon: parseNullableString(dto.icon, `${path}.icon`),
    rows: parseArray(dto.rows, `${path}.rows`, toDetailRow),
    mastered: parseBoolean(dto.mastered, `${path}.mastered`),
  }
}

export const SkillOverviewConverter = {
  toVo(value: unknown, path = "skills"): SkillOverviewVo {
    const dto = parseObject(value, path)
    return SkillOverviewVo.create({
      jobId: parseString(dto.jobId, `${path}.jobId`),
      skillPoints: parseNumber(dto.skillPoints, `${path}.skillPoints`),
      skills: parseArray(dto.skills, `${path}.skills`, toSkill),
      slots: parseArray(dto.slots, `${path}.slots`, (item, itemPath) => {
        const slot = parseObject(item, itemPath)
        return {
          slot: parseNumber(slot.slot, `${itemPath}.slot`),
          skillId: parseString(slot.skillId, `${itemPath}.skillId`),
        }
      }),
      jobs: parseArray(dto.jobs, `${path}.jobs`, toSkillJob),
    })
  },
}

export const JobChoiceConverter = {
  toVo(value: unknown, path = "job"): JobChoiceVo {
    const dto = parseObject(value, path)
    const growth = parseObject(dto.growth, `${path}.growth`)
    return JobChoiceVo.create({
      id: parseString(dto.id, `${path}.id`),
      name: parseString(dto.name, `${path}.name`),
      tier: parseNumber(dto.tier, `${path}.tier`),
      parentId: parseNullableString(dto.parentId, `${path}.parentId`),
      parentName: parseNullableString(dto.parentName, `${path}.parentName`),
      statRequirements: parseArray(dto.statRequirements, `${path}.statRequirements`, toStatCheck),
      mainStat: parseOneOf(dto.mainStat, growthStatKeys, `${path}.mainStat`),
      growth: toGrowth(growth, `${path}.growth`),
      maxHealthPointsGrowth: toGrowthRange(
        growth.maxHealthPoints,
        `${path}.growth.maxHealthPoints`,
      ),
      maxManaPointsGrowth: toGrowthRange(growth.maxManaPoints, `${path}.growth.maxManaPoints`),
      current: parseBoolean(dto.current, `${path}.current`),
      eligible: parseBoolean(dto.eligible, `${path}.eligible`),
      proficiency: parseNumber(dto.proficiency, `${path}.proficiency`),
      proficiencyLevel: parseNumber(dto.proficiencyLevel, `${path}.proficiencyLevel`),
      proficiencyInLevel: parseNumber(dto.proficiencyInLevel, `${path}.proficiencyInLevel`),
      proficiencyForNextLevel: parseNullableNumber(
        dto.proficiencyForNextLevel,
        `${path}.proficiencyForNextLevel`,
      ),
      proficiencyRequirements: parseArray(
        dto.proficiencyRequirements,
        `${path}.proficiencyRequirements`,
        toProficiencyRequirementCheck,
      ),
      skills: parseArray(dto.skills, `${path}.skills`, toJobChoiceSkill),
      bonuses: parseArray(dto.bonuses, `${path}.bonuses`, toJobBonus),
      proficiencyLevelBonuses: parseArray(
        dto.proficiencyLevelBonuses,
        `${path}.proficiencyLevelBonuses`,
        toJobLevelBonus,
      ),
      masterySkill: toJobMasterySkill(dto.masterySkill, `${path}.masterySkill`),
    })
  },
}

export const SkillSlotsConverter = {
  toDto(commands: readonly SkillSlotCommand[]): SetSkillSlotsDto {
    return { slots: commands.map(({ slot, skillId }) => ({ slot, skillId })) }
  },
}
