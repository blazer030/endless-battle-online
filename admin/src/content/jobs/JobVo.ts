import type { ContentStatKey, ContentStatValue } from "../shared/stats"
import type { JobBonusKind, JobBonusTarget } from "./jobBonuses"
import type { JobCombatWeightsVo, JobCriticalDamageVo } from "./jobCombatWeights"

export type JobGrowthRowVo = {
  readonly stat: ContentStatKey
  readonly minimum: number
  readonly maximum: number
}

export type JobRangeVo = { readonly minimum: number; readonly maximum: number }

export type JobStatRequirementVo = { readonly stat: ContentStatValue; readonly minimum: number }

export const normalAttacks = ["Physical", "Magic", "Both"] as const
export type NormalAttack = (typeof normalAttacks)[number]

// 傷害設定：四項能力的權重、物理與魔法加乘（互相獨立）、穩定度（下限佔上限的百分比）、普通攻擊打哪一面（檔案沒寫時 null）
export type JobDamageVo = {
  readonly weights: Readonly<Record<ContentStatKey, number>>
  readonly physicalMultiplier: number
  readonly magicMultiplier: number
  readonly stability: number
  readonly normalAttack: NormalAttack | null
}

export type JobBonusVo = {
  readonly target: JobBonusTarget
  readonly kind: JobBonusKind
  readonly value: number
}

// 熟練度等級到 level 就生效
export type JobLevelBonusVo = JobBonusVo & { readonly level: number }

export type JobProficiencyRequirementVo = {
  readonly jobId: string
  readonly level: number
}

type JobVoParams = {
  id: string
  name: string
  tier: number
  parentJobId: string | null
  proficiencyLevelCosts: readonly number[]
  proficiencyRequirements: readonly JobProficiencyRequirementVo[]
  proficiencyLevelBonuses: readonly JobLevelBonusVo[]
  masterySkillId: string | null
  statRequirements: readonly JobStatRequirementVo[]
  mainStat: ContentStatValue
  growth: readonly JobGrowthRowVo[]
  healthGrowth: JobRangeVo
  manaGrowth: JobRangeVo
  startingHealthPoints: number | null
  startingManaPoints: number | null
  damage: JobDamageVo
  combatWeights: JobCombatWeightsVo
  criticalDamage: JobCriticalDamageVo
  bonuses: readonly JobBonusVo[]
}

export class JobVo {
  readonly id: string
  readonly name: string
  readonly tier: number
  readonly parentJobId: string | null
  // 升到 Lv 1～5 各要的熟練度點數
  readonly proficiencyLevelCosts: readonly number[]
  // 轉職條件：每筆一個職業與熟練度等級
  readonly proficiencyRequirements: readonly JobProficiencyRequirementVo[]
  // 熟練度 Lv 1～5 的等級獎勵，照等級由小到大，一級至少一筆
  readonly proficiencyLevelBonuses: readonly JobLevelBonusVo[]
  // 奧義技能；沒有是 null
  readonly masterySkillId: string | null
  readonly statRequirements: readonly JobStatRequirementVo[]
  // 四項能力各一列，順序固定
  readonly growth: readonly JobGrowthRowVo[]
  readonly mainStat: ContentStatValue
  readonly healthGrowth: JobRangeVo
  readonly manaGrowth: JobRangeVo
  // 只有初階職業有
  readonly startingHealthPoints: number | null
  readonly startingManaPoints: number | null
  readonly damage: JobDamageVo
  // 十個戰鬥值與護甲各自的四項能力權重，沒有權重的能力是 0
  readonly combatWeights: JobCombatWeightsVo
  // 物理與魔法暴擊傷害（整數百分比）
  readonly criticalDamage: JobCriticalDamageVo
  readonly bonuses: readonly JobBonusVo[]

  private constructor(params: JobVoParams) {
    this.id = params.id
    this.name = params.name
    this.tier = params.tier
    this.parentJobId = params.parentJobId
    this.proficiencyLevelCosts = params.proficiencyLevelCosts
    this.proficiencyRequirements = params.proficiencyRequirements
    this.proficiencyLevelBonuses = params.proficiencyLevelBonuses
    this.masterySkillId = params.masterySkillId
    this.statRequirements = params.statRequirements
    this.growth = params.growth
    this.mainStat = params.mainStat
    this.healthGrowth = params.healthGrowth
    this.manaGrowth = params.manaGrowth
    this.startingHealthPoints = params.startingHealthPoints
    this.startingManaPoints = params.startingManaPoints
    this.damage = params.damage
    this.combatWeights = params.combatWeights
    this.criticalDamage = params.criticalDamage
    this.bonuses = params.bonuses
  }

  static create(params: JobVoParams): JobVo {
    return new JobVo(params)
  }
}
