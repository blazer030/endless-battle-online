// 神殿的職業列表與職業詳情（規格 temple-jobs）；條件有沒有達成只看 API 給的旗標，不在前端重算
import type { CharacterVo } from "./character"
import { formatNumber } from "./format"
import { growthCells, growthStatKeys, type GrowthCell } from "./jobBook"
import { jobBonusCells, type JobBonusCell } from "./jobBonus"
import {
  advancedJobsOf,
  masteryCardOf,
  previousJobsOf,
  proficiencyRewardCells,
  skillCardOf,
  type JobSkillCard,
  type MasteryCard,
  type ProficiencyRewardCell,
} from "./jobPages"
import { jobTexts } from "./jobTexts"
import { portraitKey } from "./portrait"
import { proficiencyGauge, proficiencyLevelText, type ProficiencyGauge } from "./proficiency"
import type { JobChoiceSkill, JobChoiceVo } from "./skillOverview"
import { statLabel } from "./stats"

const TierNumbers = ["一", "二", "三", "四", "五"] as const

export type TierId = "1" | "2" | "3" | "4" | "5"
export const tierIdOf = (tier: number) => String(tier) as TierId

export type TierTab = { readonly id: TierId; readonly label: string; readonly empty: boolean }

export type JobCondition = {
  readonly label: string
  readonly value: string
  readonly met: boolean
}

const isLocked = (job: JobChoiceVo) => !job.current && !job.eligible

export type TempleJobRow = {
  readonly id: string
  readonly name: string
  readonly portraitKey: string
  readonly proficiency: ProficiencyGauge
  readonly tags: readonly { readonly text: string; readonly kind: "plain" | "success" }[]
  readonly requirements: readonly {
    readonly name: string
    readonly value: string
    readonly unmet: boolean
  }[]
  readonly dimmed: boolean
}

export type TempleJobList = {
  // 固定在分頁上面、不在清單裡重複；資料還沒到是 null
  readonly current: TempleJobRow | null
  readonly tabs: readonly TierTab[]
  readonly rows: readonly TempleJobRow[]
}

const tagsOf = (job: JobChoiceVo): TempleJobRow["tags"] => {
  if (job.current) return [{ text: "目前", kind: "plain" }]
  return job.eligible ? [{ text: "可轉職", kind: "success" }] : []
}

const rowOf = (job: JobChoiceVo, character: CharacterVo): TempleJobRow => ({
  id: job.id,
  name: job.name,
  portraitKey: portraitKey(job.id, character.sex),
  proficiency: proficiencyGauge(job),
  tags: tagsOf(job),
  requirements: job.current
    ? []
    : [
        ...job.proficiencyRequirements.map(({ name, level, met }) => ({
          name,
          value: `Lv ${level}`,
          unmet: !met,
        })),
        ...job.statRequirements.map(({ stat, minimum, met }) => ({
          name: statLabel(stat),
          value: formatNumber(minimum),
          unmet: !met,
        })),
      ],
  dimmed: isLocked(job),
})

// 列表打開時停的那一階
export const currentTierOf = (jobs: readonly JobChoiceVo[]) =>
  jobs.find(({ current }) => current)?.tier ?? 1

// 沒有職業的階停用
export const templeJobList = (
  jobs: readonly JobChoiceVo[],
  tier: number,
  character: CharacterVo,
): TempleJobList => {
  const current = jobs.find((job) => job.current)
  return {
    current: current === undefined ? null : rowOf(current, character),
    tabs: TierNumbers.map((number, index) => ({
      id: tierIdOf(index + 1),
      label: `${number}階`,
      empty: !jobs.some((job) => job.tier === index + 1),
    })),
    rows: jobs
      .filter((job) => job.tier === tier && !job.current)
      .map((job) => rowOf(job, character)),
  }
}

export type TempleSkillCard = JobSkillCard & {
  // 滑桿上畫大點的等級
  readonly marked: readonly number[]
}

export type TempleJobDetail = {
  readonly id: string
  readonly name: string
  readonly tierText: string
  readonly portraitKey: string
  readonly dimmed: boolean
  readonly proficiency: ProficiencyGauge
  readonly description: string
  // 沒有這一段時是空的：目前職業、沒有條件的職業
  readonly conditions: readonly JobCondition[]
  readonly growth: readonly GrowthCell[]
  readonly bonuses: readonly JobBonusCell[]
  readonly rewards: readonly ProficiencyRewardCell[]
  readonly mastery: MasteryCard | null
  readonly skills: readonly TempleSkillCard[]
  // 一階是進階路線（同列表的列），二階以上是前一階職業（矮的列、沒有條件標籤）
  readonly routes: {
    readonly kind: "advance" | "previous"
    readonly title: string
    readonly rows: readonly TempleJobRow[]
  }
  // 不能轉的原因，可以轉是 null
  readonly blocked: { readonly reason: string; readonly tone: "error" | "plain" } | null
}

// 能力寫調整後的值，和伺服器判斷用的相同
const conditionsOf = (job: JobChoiceVo, character: CharacterVo): JobCondition[] => [
  ...job.proficiencyRequirements.map(({ name, level, currentLevel, met }) => ({
    label: `${name}熟練度 Lv ${level}`,
    value: `目前 ${proficiencyLevelText(currentLevel)}`,
    met,
  })),
  ...job.statRequirements.map(({ stat, minimum, met }) => {
    const key = growthStatKeys.find((candidate) => candidate === stat)
    return {
      label: `${statLabel(stat)} ${formatNumber(minimum)}`,
      value: `目前 ${formatNumber(key === undefined ? 0 : character.stats[key])}`,
      met,
    }
  }),
]

// 每 5 級一個強化點
const MarkedLevelStep = 5

const skillOf = (skill: JobChoiceSkill): TempleSkillCard => ({
  ...skillCardOf(skill),
  marked: skill.levels.map(({ level }) => level).filter((level) => level % MarkedLevelStep === 0),
})

const blockedOf = (job: JobChoiceVo): TempleJobDetail["blocked"] => {
  if (job.current) return { reason: "目前的職業", tone: "plain" }
  return isLocked(job) ? { reason: "條件未達", tone: "error" } : null
}

const routesOf = (
  job: JobChoiceVo,
  jobs: readonly JobChoiceVo[],
  character: CharacterVo,
): TempleJobDetail["routes"] =>
  job.tier === 1
    ? {
        kind: "advance",
        title: "進階路線",
        rows: advancedJobsOf(job, jobs).map((candidate) => rowOf(candidate, character)),
      }
    : {
        kind: "previous",
        title: "前一階職業",
        rows: previousJobsOf(job, jobs).map((candidate) => ({
          ...rowOf(candidate, character),
          requirements: [],
        })),
      }

export const templeJobDetail = (
  job: JobChoiceVo,
  jobs: readonly JobChoiceVo[],
  character: CharacterVo,
): TempleJobDetail => ({
  id: job.id,
  name: job.name,
  tierText: `${TierNumbers[job.tier - 1] ?? job.tier}階職業`,
  portraitKey: portraitKey(job.id, character.sex),
  dimmed: isLocked(job),
  proficiency: proficiencyGauge(job),
  description: jobTexts[job.id]?.description ?? "",
  conditions: job.current ? [] : conditionsOf(job, character),
  growth: growthCells(job, "–"),
  bonuses: jobBonusCells(job.bonuses),
  rewards: proficiencyRewardCells(job.proficiencyLevelBonuses),
  mastery: job.masterySkill === null ? null : masteryCardOf(job.masterySkill),
  skills: job.skills.map(skillOf),
  routes: routesOf(job, jobs, character),
  blocked: blockedOf(job),
})
