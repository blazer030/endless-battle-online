// 職業介紹冊用的職業資料（來自 /api/public/jobs）
import type { JobBonus } from "./jobBonus"
import { baseStatLabels } from "./stats"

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

// 轉職條件：要那個職業的熟練度達到 level；name 是那個職業的名稱
export type JobProficiencyRequirement = {
  readonly jobId: string
  readonly name: string
  readonly level: number
}

type JobVoParams = {
  id: string
  name: string
  tier: number
  parentId: string | null
  unlockLevel: number
  proficiencyRequired: number
  proficiencyRequirements: JobProficiencyRequirement[]
  statRequirements: StatRequirement[]
  mainStat: GrowthStatKey
  growth: Record<GrowthStatKey, GrowthRange>
  maxHealthPointsGrowth: GrowthRange
  maxManaPointsGrowth: GrowthRange
  startingHealthPoints: number | null
  startingManaPoints: number | null
  bonuses: JobBonus[]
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
  // 轉職條件，照內容順序；初階職業是空清單
  readonly proficiencyRequirements: readonly JobProficiencyRequirement[]
  readonly statRequirements: readonly StatRequirement[]
  readonly mainStat: GrowthStatKey
  readonly growth: Readonly<Record<GrowthStatKey, GrowthRange>>
  // 每升一級基礎 HP、SP 上限的成長範圍
  readonly maxHealthPointsGrowth: GrowthRange
  readonly maxManaPointsGrowth: GrowthRange
  // 初階職業的起始 HP、SP；高階職業為 null
  readonly startingHealthPoints: number | null
  readonly startingManaPoints: number | null
  readonly bonuses: readonly JobBonus[]
  readonly skills: readonly JobSkill[]

  private constructor(params: JobVoParams) {
    this.id = params.id
    this.name = params.name
    this.tier = params.tier
    this.parentId = params.parentId
    this.unlockLevel = params.unlockLevel
    this.proficiencyRequired = params.proficiencyRequired
    this.proficiencyRequirements = params.proficiencyRequirements
    this.statRequirements = params.statRequirements
    this.mainStat = params.mainStat
    this.growth = params.growth
    this.maxHealthPointsGrowth = params.maxHealthPointsGrowth
    this.maxManaPointsGrowth = params.maxManaPointsGrowth
    this.startingHealthPoints = params.startingHealthPoints
    this.startingManaPoints = params.startingManaPoints
    this.bonuses = params.bonuses
    this.skills = params.skills
  }

  static create(params: JobVoParams): JobVo {
    return new JobVo(params)
  }
}

export type JobGrowthSource = Pick<
  JobVo,
  "mainStat" | "growth" | "maxHealthPointsGrowth" | "maxManaPointsGrowth"
>

export type GrowthCell = { readonly label: string; readonly text: string; readonly main: boolean }

// 「+a<dash>b」，兩端相同時只寫「+a」
export const growthRangeText = ({ minimum, maximum }: GrowthRange, dash: string) =>
  minimum === maximum ? `+${minimum}` : `+${minimum}${dash}${maximum}`

// 每升一級的成長六格：HP、SP、力量、智力、敏捷、精神；只有主能力那格強調，HP、SP 永遠不強調
export const growthCells = (job: JobGrowthSource, dash: string): GrowthCell[] => [
  { label: "HP", text: growthRangeText(job.maxHealthPointsGrowth, dash), main: false },
  { label: "SP", text: growthRangeText(job.maxManaPointsGrowth, dash), main: false },
  ...baseStatLabels.map(({ key, label }) => ({
    label,
    text: growthRangeText(job.growth[key], dash),
    main: key === job.mainStat,
  })),
]
