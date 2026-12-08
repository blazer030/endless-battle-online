// 技能頁的技能與轉職資料（來自 /api/skills、/api/jobs），由 api/skillData.ts 轉換
import type { JobBonus } from "./jobBonus"
import type {
  GrowthRange,
  GrowthStatKey,
  JobProficiencyRequirement,
  SkillPrerequisite,
  StatRequirement,
} from "./jobBook"

// 轉職頁的能力需求：裸點有沒有達到 minimum
export type JobStatCheck = StatRequirement & { readonly met: boolean }

// 轉職條件與角色目前在那個職業的熟練度等級
export type JobProficiencyRequirementCheck = JobProficiencyRequirement & {
  readonly currentLevel: number
  readonly met: boolean
}

// 技能卡的前置技能：已學等級有沒有達到 level
export type SkillPrerequisiteCheck = SkillPrerequisite & { readonly met: boolean }

export const skillTypes = ["Active", "Passive"] as const
export type SkillType = (typeof skillTypes)[number]

export const skillTimings = ["BeforeAttack", "AfterHit", "RoundEnd"] as const
export type SkillTiming = (typeof skillTimings)[number]

export type SkillNextLevel = {
  readonly level: number
  readonly money: number
  readonly proficiency: number
  readonly summary: string
  readonly canLearn: boolean
  readonly enoughMoney: boolean
  readonly enoughProficiency: boolean
}

// level 0 表示尚未學習；summary 是目前等級的效果文字（未學為 null）；next 在已滿級時為 null；
// taughtByCurrentJob、prerequisite.met、next 的 enoughMoney／enoughProficiency 是各學習條件有沒有達成
export type Skill = {
  readonly id: string
  readonly name: string
  readonly slotType: SkillType
  readonly timing: SkillTiming
  readonly description: string
  readonly icon: string | null
  readonly level: number
  readonly maxLevel: number
  readonly summary: string | null
  readonly taughtByCurrentJob: boolean
  readonly prerequisite: SkillPrerequisiteCheck | null
  readonly next: SkillNextLevel | null
}

// 角色頁技能卡的一列數值：發動、消耗、效果、冷卻（列名由畫面決定）
export const skillDetailKinds = ["Trigger", "Cost", "Effect", "Cooldown"] as const
export type SkillDetailKind = (typeof skillDetailKinds)[number]
export type SkillDetailRow = { readonly kind: SkillDetailKind; readonly text: string }

export type LearnableSkillNextLevel = {
  readonly level: number
  readonly money: number
  readonly skillPoints: number
  readonly rows: readonly SkillDetailRow[]
  readonly canLearn: boolean
  readonly enoughMoney: boolean
  readonly enoughSkillPoints: boolean
}

// 角色頁技能頁的一個技能：rows 是目前等級的數值列（未學為 null），next 在滿級時為 null，都用所屬職業的技能點判斷
export type LearnableSkill = {
  readonly id: string
  readonly name: string
  readonly slotType: SkillType
  readonly timing: SkillTiming
  readonly description: string
  readonly icon: string | null
  readonly level: number
  readonly maxLevel: number
  readonly rows: readonly SkillDetailRow[] | null
  readonly prerequisite: SkillPrerequisiteCheck | null
  readonly next: LearnableSkillNextLevel | null
  // 已練滿職業的奧義（Lv 1／1，排在該職業最後一筆）
  readonly mastery: boolean
}

// 目前職業（列全部技能）或以前當過的職業（只列已學的）；skillPoints 是這個職業的技能點
export type SkillJob = {
  readonly jobId: string
  readonly jobName: string
  readonly tier: number
  readonly current: boolean
  readonly skillPoints: number
  readonly skills: readonly LearnableSkill[]
}

export type SkillSlot = { readonly slot: number; readonly skillId: string }

// 設定技能欄時送出的一欄；空欄不送
export type SkillSlotCommand = { readonly slot: number; readonly skillId: string }

type SkillOverviewVoParams = {
  jobId: string
  skillPoints: number
  skills: Skill[]
  slots: SkillSlot[]
  jobs: SkillJob[]
}

export class SkillOverviewVo {
  readonly jobId: string
  readonly skillPoints: number
  readonly skills: readonly Skill[]
  readonly slots: readonly SkillSlot[]
  readonly jobs: readonly SkillJob[]

  private constructor(params: SkillOverviewVoParams) {
    this.jobId = params.jobId
    this.skillPoints = params.skillPoints
    this.skills = params.skills
    this.slots = params.slots
    this.jobs = params.jobs
  }

  static create(params: SkillOverviewVoParams): SkillOverviewVo {
    return new SkillOverviewVo(params)
  }
}

// 職業詳細的一個職業技能：level 0 表示尚未學習，levels 是每一級的數值列
export type JobChoiceSkillLevel = {
  readonly level: number
  readonly rows: readonly SkillDetailRow[]
}
export type JobChoiceSkill = {
  readonly id: string
  readonly name: string
  readonly description: string
  readonly slotType: SkillType
  readonly icon: string | null
  readonly maxLevel: number
  readonly level: number
  readonly prerequisite: SkillPrerequisite | null
  readonly levels: readonly JobChoiceSkillLevel[]
}

// 熟練度 Lv 1～5 的等級獎勵；reached 是角色在這個職業已達到這一級
export type JobLevelBonus = JobBonus & { readonly level: number; readonly reached: boolean }

// 職業的奧義：rows 是唯一一級的數值列，mastered 是這個職業已練滿
export type JobMasterySkill = {
  readonly id: string
  readonly name: string
  readonly slotType: SkillType
  readonly timing: SkillTiming
  readonly description: string
  readonly icon: string | null
  readonly rows: readonly SkillDetailRow[]
  readonly mastered: boolean
}

type JobChoiceVoParams = {
  id: string
  name: string
  tier: number
  parentId: string | null
  parentName: string | null
  statRequirements: JobStatCheck[]
  mainStat: GrowthStatKey
  growth: Record<GrowthStatKey, GrowthRange>
  maxHealthPointsGrowth: GrowthRange
  maxManaPointsGrowth: GrowthRange
  current: boolean
  eligible: boolean
  proficiency: number
  proficiencyLevel: number
  proficiencyInLevel: number
  proficiencyForNextLevel: number | null
  proficiencyRequirements: readonly JobProficiencyRequirementCheck[]
  skills: readonly JobChoiceSkill[]
  bonuses: readonly JobBonus[]
  proficiencyLevelBonuses: readonly JobLevelBonus[]
  masterySkill: JobMasterySkill | null
}

// 轉職頁的一個職業：目前職業、熟練度、每個轉職條件有沒有達成
export class JobChoiceVo {
  readonly id: string
  readonly name: string
  readonly tier: number
  readonly parentId: string | null
  readonly parentName: string | null
  readonly statRequirements: readonly JobStatCheck[]
  readonly mainStat: GrowthStatKey
  readonly growth: Readonly<Record<GrowthStatKey, GrowthRange>>
  readonly maxHealthPointsGrowth: GrowthRange
  readonly maxManaPointsGrowth: GrowthRange
  readonly current: boolean
  readonly eligible: boolean
  // 封頂後的累積點數；等級 0～5、這一級已累積的點數、升下一級要的點數（Lv 5 時 null）
  readonly proficiency: number
  readonly proficiencyLevel: number
  readonly proficiencyInLevel: number
  readonly proficiencyForNextLevel: number | null
  // 轉職條件，照內容順序
  readonly proficiencyRequirements: readonly JobProficiencyRequirementCheck[]
  readonly skills: readonly JobChoiceSkill[]
  // 職業補正，依內容檔的順序
  readonly bonuses: readonly JobBonus[]
  // 熟練度獎勵，照等級
  readonly proficiencyLevelBonuses: readonly JobLevelBonus[]
  // 沒有奧義時為 null
  readonly masterySkill: JobMasterySkill | null

  private constructor(params: JobChoiceVoParams) {
    this.id = params.id
    this.name = params.name
    this.tier = params.tier
    this.parentId = params.parentId
    this.parentName = params.parentName
    this.statRequirements = params.statRequirements
    this.mainStat = params.mainStat
    this.growth = params.growth
    this.maxHealthPointsGrowth = params.maxHealthPointsGrowth
    this.maxManaPointsGrowth = params.maxManaPointsGrowth
    this.current = params.current
    this.eligible = params.eligible
    this.proficiency = params.proficiency
    this.proficiencyLevel = params.proficiencyLevel
    this.proficiencyInLevel = params.proficiencyInLevel
    this.proficiencyForNextLevel = params.proficiencyForNextLevel
    this.proficiencyRequirements = params.proficiencyRequirements
    this.skills = params.skills
    this.bonuses = params.bonuses
    this.proficiencyLevelBonuses = params.proficiencyLevelBonuses
    this.masterySkill = params.masterySkill
  }

  static create(params: JobChoiceVoParams): JobChoiceVo {
    return new JobChoiceVo(params)
  }
}
