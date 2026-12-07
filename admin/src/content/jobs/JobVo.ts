import type { ContentStatKey, ContentStatValue } from "../shared/stats"

export type JobGrowthRowVo = {
  readonly stat: ContentStatKey
  readonly minimum: number
  readonly maximum: number
}

export type JobRangeVo = { readonly minimum: number; readonly maximum: number }

export type JobStatRequirementVo = { readonly stat: ContentStatValue; readonly minimum: number }

type JobVoParams = {
  id: string
  name: string
  tier: number
  parentJobId: string | null
  unlockLevel: number
  proficiencyRequired: number
  statRequirements: readonly JobStatRequirementVo[]
  mainStat: ContentStatValue
  growth: readonly JobGrowthRowVo[]
  healthGrowth: JobRangeVo
  manaGrowth: JobRangeVo
  startingHealthPoints: number | null
  startingManaPoints: number | null
}

export class JobVo {
  readonly id: string
  readonly name: string
  readonly tier: number
  readonly parentJobId: string | null
  readonly unlockLevel: number
  readonly proficiencyRequired: number
  readonly statRequirements: readonly JobStatRequirementVo[]
  // 四項能力各一列，順序固定
  readonly growth: readonly JobGrowthRowVo[]
  readonly mainStat: ContentStatValue
  readonly healthGrowth: JobRangeVo
  readonly manaGrowth: JobRangeVo
  // 只有初階職業有
  readonly startingHealthPoints: number | null
  readonly startingManaPoints: number | null

  private constructor(params: JobVoParams) {
    this.id = params.id
    this.name = params.name
    this.tier = params.tier
    this.parentJobId = params.parentJobId
    this.unlockLevel = params.unlockLevel
    this.proficiencyRequired = params.proficiencyRequired
    this.statRequirements = params.statRequirements
    this.growth = params.growth
    this.mainStat = params.mainStat
    this.healthGrowth = params.healthGrowth
    this.manaGrowth = params.manaGrowth
    this.startingHealthPoints = params.startingHealthPoints
    this.startingManaPoints = params.startingManaPoints
  }

  static create(params: JobVoParams): JobVo {
    return new JobVo(params)
  }
}
