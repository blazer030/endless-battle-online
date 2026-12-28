// 職業的能力標籤、技能、熟練度獎勵、奧義、路線與轉職被拒原因的純資料；神殿與資訊頁共用
import type { GrowthStatKey, JobProficiencyRequirement } from "./jobBook"
import { jobBonusLabels, jobBonusText } from "./jobBonus"
import {
  skillInformation,
  skillInformationWithAdditions,
  type SkillInformation,
} from "./skillInformation"
import type { JobChoiceSkill, JobChoiceVo, JobLevelBonus, JobMasterySkill } from "./skillOverview"
import { jobReasonText, prerequisiteText } from "./skills"

// 算能力標籤要用的職業資料；轉職頁與資訊頁的職業都有
type StatChipSource = {
  readonly id: string
  readonly mainStat: GrowthStatKey
  readonly proficiencyRequirements: readonly JobProficiencyRequirement[]
}

// 自己的主能力，再來是熟練度條件裡各職業的能力（照內容順序往下找）；看過的職業不再找，條件互相指向也會停
const statsOf = (
  job: StatChipSource,
  jobs: readonly StatChipSource[],
  seen: Set<string>,
): GrowthStatKey[] => {
  seen.add(job.id)
  return [
    job.mainStat,
    ...job.proficiencyRequirements.flatMap(({ jobId }) => {
      const required = seen.has(jobId) ? undefined : jobs.find(({ id }) => id === jobId)
      return required === undefined ? [] : statsOf(required, jobs, seen)
    }),
  ]
}

// 職業的能力標籤：不重複，最多兩項
export const chipStatsOf = (
  job: StatChipSource,
  jobs: readonly StatChipSource[],
): GrowthStatKey[] => [...new Set(statsOf(job, jobs, new Set()))].slice(0, 2)

export type JobSkillCard = {
  readonly id: string
  readonly name: string
  readonly icon: string | null
  readonly slotType: JobChoiceSkill["slotType"]
  readonly typeLabel: string
  readonly levelText: string
  readonly description: string
  readonly prerequisite: string | null
  // 等級條一開始停的等級：目前等級（不超過級數），沒學過是 1
  readonly startLevel: number
  // 第 N 級在 N - 1，只標比前一級多出來的
  readonly levels: readonly SkillInformation[]
}

export type ProficiencyReward = {
  readonly nameLines: readonly string[]
  readonly value: string
  readonly positive: boolean
}

// 一級一格，那一級有幾筆獎勵就列幾筆
export type ProficiencyRewardCell = {
  readonly level: string
  readonly reached: boolean
  readonly bonuses: readonly ProficiencyReward[]
}

export type MasteryCard = {
  readonly id: string
  readonly name: string
  readonly icon: string | null
  readonly slotType: JobMasterySkill["slotType"]
  readonly typeLabel: string
  readonly statusText: string
  readonly mastered: boolean
  readonly description: string
  readonly information: SkillInformation
}

export const skillCardOf = (skill: JobChoiceSkill): JobSkillCard => ({
  id: skill.id,
  name: skill.name,
  icon: skill.icon,
  slotType: skill.slotType,
  typeLabel: skill.slotType === "Active" ? "主動" : "被動",
  levelText: skill.level > 0 ? `Lv ${skill.level} / ${skill.maxLevel}` : "未習得",
  description: skill.description === "" ? "（說明待補）" : skill.description,
  prerequisite:
    skill.prerequisite === null
      ? null
      : prerequisiteText(skill.prerequisite.name, skill.prerequisite.level),
  startLevel: Math.max(1, Math.min(skill.level, skill.levels.length)),
  levels: skill.levels.map(({ rows }, index) =>
    index === 0
      ? skillInformation(rows)
      : skillInformationWithAdditions(rows, skill.levels[index - 1].rows),
  ),
})

// 名稱超過四個字時四字後折行（異常狀態／抵抗）
const nameLinesOf = (name: string) => (name.length > 4 ? [name.slice(0, 4), name.slice(4)] : [name])

const proficiencyRewardOf = (bonus: JobLevelBonus): ProficiencyReward => ({
  nameLines: nameLinesOf(jobBonusLabels[bonus.target]),
  value: jobBonusText(bonus),
  positive: bonus.value > 0,
})

export const proficiencyRewardCells = (
  bonuses: readonly JobLevelBonus[],
): ProficiencyRewardCell[] =>
  [...new Set(bonuses.map(({ level }) => level))].map((level) => {
    const ofLevel = bonuses.filter((bonus) => bonus.level === level)
    return {
      level: `Lv ${level}`,
      reached: ofLevel.every(({ reached }) => reached),
      bonuses: ofLevel.map(proficiencyRewardOf),
    }
  })

export const masteryCardOf = (skill: JobMasterySkill): MasteryCard => ({
  id: skill.id,
  name: skill.name,
  icon: skill.icon,
  slotType: skill.slotType,
  typeLabel: skill.slotType === "Active" ? "主動" : "被動",
  statusText: skill.mastered ? "已習得" : "未習得",
  mastered: skill.mastered,
  description: skill.description,
  information: skillInformation(skill.rows),
})

// 前一階職業：父職業第一，再來是熟練度條件裡的其他職業（照內容順序）；每個職業一次，找不到的略過
export const previousJobsOf = (job: JobChoiceVo, jobs: readonly JobChoiceVo[]) =>
  [...new Set([job.parentId, ...job.proficiencyRequirements.map(({ jobId }) => jobId)])].flatMap(
    (id) => jobs.find((candidate) => candidate.id === id) ?? [],
  )

// 進階路線：前一階是它，或熟練度條件裡有它（例如元素劍士也在術士這邊）；照職業清單的順序，每個職業一次
export const advancedJobsOf = (job: JobChoiceVo, jobs: readonly JobChoiceVo[]) =>
  jobs.filter(
    (candidate) =>
      candidate.parentId === job.id ||
      candidate.proficiencyRequirements.some((requirement) => requirement.jobId === job.id),
  )

const conditionsMet = (job: JobChoiceVo) =>
  job.proficiencyRequirements.every(({ met }) => met) &&
  job.statRequirements.every(({ met }) => met)

// 轉職成功但職業清單沒能重讀時，在本地改標目前職業；其他條件沿用上次的判定
export const markCurrentJob = (jobs: readonly JobChoiceVo[], currentJobId: string): JobChoiceVo[] =>
  jobs.map((job) => {
    const current = job.id === currentJobId
    return { ...job, current, eligible: !current && conditionsMet(job) }
  })

const ProficiencyLevelTooLowPrefix = "PROFICIENCY_LEVEL_TOO_LOW:"

// 熟練度不足的原因帶職業編號，名稱與等級從目標職業的轉職條件找；找不到就當作不認得
const reasonText = (reason: string, requirements: readonly JobProficiencyRequirement[]) => {
  if (!reason.startsWith(ProficiencyLevelTooLowPrefix)) {
    const text = jobReasonText(reason)
    return text === reason ? null : text
  }
  const jobId = reason.slice(ProficiencyLevelTooLowPrefix.length)
  const requirement = requirements.find((entry) => entry.jobId === jobId)
  return requirement === undefined ? null : `${requirement.name}熟練度未達 Lv ${requirement.level}`
}

// reasons 為 null 表示沒連到伺服器；取第一個認得的原因，都不認得是 null
export const jobChangeFailureReason = (
  reasons: readonly string[] | null,
  requirements: readonly JobProficiencyRequirement[],
) =>
  (reasons ?? []).map((reason) => reasonText(reason, requirements)).find((text) => text !== null) ??
  null
