import type { BaseStats } from "./character"
import { formatNumber } from "./format"
import { growthCells, type GrowthCell, type JobSkill, type JobVo } from "./jobBook"
import { jobBonusCells, type JobBonusCell } from "./jobBonus"
import { jobTexts } from "./jobTexts"
import { portraitKey } from "./portrait"
import type { SkillType } from "./skillOverview"
import { baseStatLabels } from "./stats"

// 建立角色時的職業介紹

// 初階職業的定位；內容檔只有數值，文字在這裡維護
const jobRoles: Record<string, string> = {
  "job-6": "近身前排，攻守兼備",
  "job-7": "遠距施法，魔法傷害見長",
  "job-8": "身手敏捷，先發制人",
  "job-9": "樂聲支援，攻守靈活",
}

// 與後端 CharacterFactory 相同：四項各 10，職業的主能力 +5
const StartingStatValue = 10
const MainStatBonus = 5

const startingStat = (job: JobVo, stat: keyof BaseStats) =>
  stat === job.mainStat ? StartingStatValue + MainStatBonus : StartingStatValue

// 剛建好時的六項：HP、SP、力量、智力、敏捷、精神
export const startingCells = (job: JobVo): GrowthCell[] => [
  { label: "HP", text: formatNumber(job.startingHealthPoints ?? 0), main: false },
  { label: "SP", text: formatNumber(job.startingManaPoints ?? 0), main: false },
  ...baseStatLabels.map(({ key, label }) => ({
    label,
    text: formatNumber(startingStat(job, key)),
    main: key === job.mainStat,
  })),
]

export type IntroducedSkill = {
  readonly id: string
  readonly name: string
  readonly slotType: SkillType
  readonly typeLabel: string
  readonly description: string
  // 沒有前置技能是 null
  readonly prerequisite: string | null
}

export type JobIntroduction = {
  readonly id: string
  readonly name: string
  readonly role: string
  readonly description: string
  readonly portraitKey: string
  readonly starting: readonly GrowthCell[]
  readonly growth: readonly GrowthCell[]
  readonly bonuses: readonly JobBonusCell[]
  readonly skills: readonly IntroducedSkill[]
}

const skillOf = ({ id, name, slotType, description, prerequisite }: JobSkill): IntroducedSkill => ({
  id,
  name,
  slotType,
  typeLabel: slotType === "Active" ? "主動" : "被動",
  description,
  prerequisite: prerequisite === null ? null : `需要 ${prerequisite.name} Lv${prerequisite.level}`,
})

export const jobIntroduction = (job: JobVo, sex: number | null): JobIntroduction => ({
  id: job.id,
  name: job.name,
  role: jobRoles[job.id] ?? "",
  description: jobTexts[job.id]?.description ?? "",
  portraitKey: portraitKey(job.id, sex),
  starting: startingCells(job),
  growth: growthCells(job, "～"),
  bonuses: jobBonusCells(job.bonuses),
  skills: job.skills.map(skillOf),
})
