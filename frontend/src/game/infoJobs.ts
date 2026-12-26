// 資訊頁職業分頁的職業資料（來自 /api/public/info/jobs），由 api/infoData.ts 轉換
import type { CombatWeights, JobDamage } from "./inventory"
import type { JobBonus } from "./jobBonus"
import type {
  GrowthRange,
  GrowthStatKey,
  JobProficiencyRequirement,
  StatRequirement,
} from "./jobBook"
import type { SkillDetailRow, SkillType } from "./skillOverview"

export const normalAttacks = ["Physical", "Magic", "Both"] as const
export type NormalAttack = (typeof normalAttacks)[number]

// stability 是傷害下限佔上限的百分比
export type InfoJobDamage = JobDamage & {
  readonly stability: number
  readonly normalAttack: NormalAttack
}

// money 是學到這一級的費用
export type InfoSkillLevel = {
  readonly level: number
  readonly money: number
  readonly rows: readonly SkillDetailRow[]
}

// levels 從 1 到 maxLevel；mastery 是奧義
export type InfoSkill = {
  readonly id: string
  readonly name: string
  readonly slotType: SkillType
  readonly description: string
  readonly icon: string | null
  readonly maxLevel: number
  readonly mastery: boolean
  readonly levels: readonly InfoSkillLevel[]
}

type InfoJobVoParams = {
  id: string
  name: string
  tier: number
  statRequirements: readonly StatRequirement[]
  proficiencyRequirements: readonly JobProficiencyRequirement[]
  mainStat: GrowthStatKey
  growth: Record<GrowthStatKey, GrowthRange>
  maxHealthPointsGrowth: GrowthRange
  maxManaPointsGrowth: GrowthRange
  startingHealthPoints: number | null
  startingManaPoints: number | null
  bonuses: readonly JobBonus[]
  damage: InfoJobDamage
  combatWeights: CombatWeights
  criticalDamage: { readonly physical: number; readonly magic: number }
  proficiencyLevelCosts: readonly number[]
  proficiencyLevelBonuses: readonly (JobBonus & { readonly level: number })[]
  skills: readonly InfoSkill[]
}

export class InfoJobVo {
  readonly id: string
  readonly name: string
  readonly tier: number
  readonly statRequirements: readonly StatRequirement[]
  readonly proficiencyRequirements: readonly JobProficiencyRequirement[]
  readonly mainStat: GrowthStatKey
  readonly growth: Readonly<Record<GrowthStatKey, GrowthRange>>
  readonly maxHealthPointsGrowth: GrowthRange
  readonly maxManaPointsGrowth: GrowthRange
  // 一階職業的起始 HP、SP；其他職業為 null
  readonly startingHealthPoints: number | null
  readonly startingManaPoints: number | null
  readonly bonuses: readonly JobBonus[]
  readonly damage: InfoJobDamage
  readonly combatWeights: CombatWeights
  // 百分比
  readonly criticalDamage: { readonly physical: number; readonly magic: number }
  // 升到 Lv 1～5 各要的熟練度
  readonly proficiencyLevelCosts: readonly number[]
  readonly proficiencyLevelBonuses: readonly (JobBonus & { readonly level: number })[]
  // 職業教的技能，奧義排最後
  readonly skills: readonly InfoSkill[]

  private constructor(params: InfoJobVoParams) {
    this.id = params.id
    this.name = params.name
    this.tier = params.tier
    this.statRequirements = params.statRequirements
    this.proficiencyRequirements = params.proficiencyRequirements
    this.mainStat = params.mainStat
    this.growth = params.growth
    this.maxHealthPointsGrowth = params.maxHealthPointsGrowth
    this.maxManaPointsGrowth = params.maxManaPointsGrowth
    this.startingHealthPoints = params.startingHealthPoints
    this.startingManaPoints = params.startingManaPoints
    this.bonuses = params.bonuses
    this.damage = params.damage
    this.combatWeights = params.combatWeights
    this.criticalDamage = params.criticalDamage
    this.proficiencyLevelCosts = params.proficiencyLevelCosts
    this.proficiencyLevelBonuses = params.proficiencyLevelBonuses
    this.skills = params.skills
  }

  static create(params: InfoJobVoParams): InfoJobVo {
    return new InfoJobVo(params)
  }
}
