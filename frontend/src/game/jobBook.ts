// 職業介紹冊用的職業資料（來自 /api/public/jobs）
export const growthStatKeys = ["strength", "intelligence", "agility", "spirit"] as const

export type GrowthStatKey = (typeof growthStatKeys)[number]

export type GrowthRange = { readonly minimum: number; readonly maximum: number }

export type StatRequirement = { readonly stat: string; readonly minimum: number }

export type SkillPrerequisite = {
  readonly skillId: string
  readonly name: string
  readonly level: number
}

export type SkillLevelSummary = { readonly level: number; readonly summary: string }

export type JobSkill = {
  readonly id: string
  readonly name: string
  readonly description: string
  readonly maxLevel: number
  // 沒有前置技能時為 null
  readonly prerequisite: SkillPrerequisite | null
  // 從 Lv1 到最高級
  readonly levels: readonly SkillLevelSummary[]
}

type JobVoParams = {
  id: string
  name: string
  tier: number
  parentId: string | null
  unlockLevel: number
  proficiencyRequired: number
  statRequirements: StatRequirement[]
  mainStat: GrowthStatKey
  growth: Record<GrowthStatKey, GrowthRange>
  maxHealthPointsGrowth: GrowthRange
  maxManaPointsGrowth: GrowthRange
  startingHealthPoints: number | null
  startingManaPoints: number | null
  skills: JobSkill[]
}

export class JobVo {
  readonly id: string
  readonly name: string
  readonly tier: number
  // 初階職業為 null
  readonly parentId: string | null
  readonly unlockLevel: number
  readonly proficiencyRequired: number
  readonly statRequirements: readonly StatRequirement[]
  readonly mainStat: GrowthStatKey
  readonly growth: Readonly<Record<GrowthStatKey, GrowthRange>>
  // 每升一級基礎 HP、SP 上限的成長範圍
  readonly maxHealthPointsGrowth: GrowthRange
  readonly maxManaPointsGrowth: GrowthRange
  // 初階職業的起始 HP、SP；高階職業為 null
  readonly startingHealthPoints: number | null
  readonly startingManaPoints: number | null
  readonly skills: readonly JobSkill[]

  private constructor(params: JobVoParams) {
    this.id = params.id
    this.name = params.name
    this.tier = params.tier
    this.parentId = params.parentId
    this.unlockLevel = params.unlockLevel
    this.proficiencyRequired = params.proficiencyRequired
    this.statRequirements = params.statRequirements
    this.mainStat = params.mainStat
    this.growth = params.growth
    this.maxHealthPointsGrowth = params.maxHealthPointsGrowth
    this.maxManaPointsGrowth = params.maxManaPointsGrowth
    this.startingHealthPoints = params.startingHealthPoints
    this.startingManaPoints = params.startingManaPoints
    this.skills = params.skills
  }

  static create(params: JobVoParams): JobVo {
    return new JobVo(params)
  }
}
