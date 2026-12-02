// 角色頁的職業列表、職業詳細、轉職彈窗的純資料；條件有沒有達成只看 API 給的旗標，不在前端重算
import type { CharacterVo } from "./character"
import { formatNumber } from "./format"
import { growthStatKeys } from "./jobBook"
import { jobTexts } from "./jobTexts"
import { portraitKey } from "./portrait"
import { portraitOffset } from "./characterScreen"
import type { JobChoiceSkill, JobChoiceVo } from "./skillOverview"
import { FullProficiency, jobReasonText, prerequisiteText, proficiencyPercent } from "./skills"
import { statLabel } from "./stats"

const Romans = ["I", "II", "III", "IV", "V"] as const
const Ranks = ["見習", "正式", "精英", "大師", "傳奇"] as const

const romanOf = (tier: number) => Romans[tier - 1] ?? String(tier)
const rankOf = (tier: number) => Ranks[tier - 1] ?? ""

const ratioOf = (value: number) => Math.min(1, Math.max(0, value / FullProficiency))
const proficiencyTextOf = (value: number) =>
  `${formatNumber(value)} / ${formatNumber(FullProficiency)}`

export type JobTierTab = {
  readonly tier: number
  readonly roman: string
  readonly label: string
  readonly open: boolean
  readonly selected: boolean
}

export type JobTiers = {
  readonly tabs: readonly JobTierTab[]
  readonly heading: string
  readonly comingSoon: boolean
  readonly jobs: readonly JobChoiceVo[]
}

// I～V 五個籤；內容裡最高的 tier 以上都是「敬請期待」
export const jobTiers = (jobs: readonly JobChoiceVo[], tier: number): JobTiers => {
  const highest = Math.max(1, ...jobs.map((job) => job.tier))
  return {
    tabs: Romans.map((roman, index) => {
      const open = index + 1 <= highest
      return {
        tier: index + 1,
        roman,
        label: `Class ${roman}${open ? "" : "（敬請期待）"}`,
        open,
        selected: index + 1 === tier,
      }
    }),
    heading: `CLASS ${romanOf(tier)}・${rankOf(tier)}`,
    comingSoon: tier > highest,
    jobs: tier > highest ? [] : jobs.filter((job) => job.tier === tier),
  }
}

export type JobCondition = {
  readonly label: string
  readonly value: string
  readonly short: string
  readonly met: boolean
}

const proficiencyOf = (jobs: readonly JobChoiceVo[], jobId: string | null) =>
  jobs.find((job) => job.id === jobId)?.proficiency ?? 0

const baseStatOf = (character: CharacterVo, stat: string) => {
  const key = growthStatKeys.find((candidate) => candidate === stat)
  return key === undefined ? 0 : character.baseStats[key]
}

// 轉職條件：角色等級、前一階職業熟練度、各項能力；一階職業沒有條件
const conditionsOf = (
  job: JobChoiceVo,
  jobs: readonly JobChoiceVo[],
  character: CharacterVo,
): JobCondition[] => {
  if (job.parentId === null) return []
  const parentName = job.parentName ?? ""
  const parentProficiency = proficiencyOf(jobs, job.parentId)
  return [
    {
      label: "角色等級",
      value: `${formatNumber(character.level)} / ${formatNumber(job.unlockLevel)}`,
      short: `Lv ${formatNumber(job.unlockLevel)}`,
      met: job.levelMet,
    },
    {
      label: `${parentName}熟練度`,
      value: `${formatNumber(parentProficiency)} / ${formatNumber(job.proficiencyRequired)}`,
      short: `${parentName}熟練 ${formatNumber(parentProficiency)}/${formatNumber(job.proficiencyRequired)}`,
      met: job.parentProficiencyMet,
    },
    ...job.statRequirements.map((requirement) => ({
      label: statLabel(requirement.stat),
      value: `${formatNumber(baseStatOf(character, requirement.stat))} / ${formatNumber(requirement.minimum)}`,
      short: statLabel(requirement.stat),
      met: requirement.met,
    })),
  ]
}

const isLocked = (job: JobChoiceVo) => !job.current && !job.eligible

// 成長最高的兩項；同分照力量、智力、生命、體質、敏捷、魅力、信仰
const topGrowth = (job: JobChoiceVo) =>
  [...growthStatKeys]
    .sort((left, right) => job.growth[right].maximum - job.growth[left].maximum)
    .slice(0, 2)

// 列表大頭的頭中心（以圖寬為 1）；[男, 女]，沒有的職業位移 0
const headCenters: Record<string, readonly [number, number]> = {
  "job-6": [0.315, 0.207],
  "job-7": [0.251, 0.296],
  "job-8": [0.166, 0.315],
  "job-9": [0.231, 0.183],
}

export const bustOffset = (jobId: string, sex: number) => {
  const center = headCenters[jobId]?.[sex === 2 ? 1 : 0]
  return center === undefined ? 0 : 60 - 330 * center
}

export type JobChip = { readonly text: string; readonly unmet: boolean }
export type JobTag = { readonly text: string; readonly kind: "current" | "locked" }

export type JobRow = {
  readonly id: string
  readonly name: string
  readonly english: string
  readonly portraitKey: string
  readonly bustOffset: number
  readonly proficiencyText: string
  readonly proficiencyRatio: number
  readonly tag: JobTag | null
  readonly chips: readonly JobChip[]
  readonly current: boolean
  readonly locked: boolean
}

const tagOf = (job: JobChoiceVo): JobTag | null => {
  if (job.current) return { text: "現職", kind: "current" }
  if (!isLocked(job)) return null
  return {
    text: job.levelMet ? "條件未達" : `Lv ${formatNumber(job.unlockLevel)} 解鎖`,
    kind: "locked",
  }
}

export const jobRow = (
  job: JobChoiceVo,
  jobs: readonly JobChoiceVo[],
  character: CharacterVo,
): JobRow => {
  const locked = isLocked(job)
  return {
    id: job.id,
    name: job.name,
    english: jobTexts[job.id]?.english ?? "",
    portraitKey: portraitKey(job.id, character.sex),
    bustOffset: bustOffset(job.id, character.sex),
    proficiencyText: proficiencyTextOf(job.proficiency),
    proficiencyRatio: ratioOf(job.proficiency),
    tag: tagOf(job),
    chips: locked
      ? conditionsOf(job, jobs, character)
          .filter((condition) => !condition.met)
          .slice(0, 2)
          .map((condition) => ({ text: condition.short, unmet: true }))
      : topGrowth(job).map((key) => ({ text: statLabel(key), unmet: false })),
    current: job.current,
    locked,
  }
}

// 一階職業用自己的章；二階以上沿 parentId 往上找到一階，找不到前一階時停在最後找到的
export const jobSealKey = (job: JobChoiceVo, jobs: readonly JobChoiceVo[]) => {
  let ancestor = job
  for (let step = 0; step < jobs.length && ancestor.parentId !== null; step++) {
    const parent = jobs.find((candidate) => candidate.id === ancestor.parentId)
    if (parent === undefined) break
    ancestor = parent
  }
  return ancestor.id
}

export type JobGrowthCell = {
  readonly label: string
  readonly text: string
  readonly highest: boolean
}
export type JobSkillLine = {
  readonly level: number
  readonly text: string
  readonly current: boolean
}

export type JobSkillCard = {
  readonly id: string
  readonly name: string
  readonly icon: string | null
  readonly slotType: JobChoiceSkill["slotType"]
  readonly typeLabel: string
  readonly levelText: string
  readonly description: string
  readonly prerequisite: string | null
  readonly lines: readonly JobSkillLine[]
}

export type JobButton = {
  readonly text: string
  readonly disabled: boolean
  readonly reason: string | null
}

export type JobPath =
  | { readonly kind: "advance"; readonly title: string; readonly rows: readonly JobRow[] }
  | {
      readonly kind: "conditions"
      readonly title: string
      readonly conditions: readonly JobCondition[]
      readonly parent: JobRow | null
    }

export type JobDetail = {
  readonly id: string
  readonly name: string
  readonly english: string
  readonly description: string
  readonly tierText: string
  readonly portraitKey: string
  readonly portraitLeft: number
  readonly backgroundKey: string
  readonly sealKey: string
  readonly locked: boolean
  readonly proficiencyPercent: string
  readonly proficiencyText: string
  readonly proficiencyRatio: number
  readonly growth: readonly JobGrowthCell[]
  readonly button: JobButton
  readonly skills: readonly JobSkillCard[]
  readonly path: JobPath
}

// 職業詳細的立繪（高 470）left，照設計板逐張對好；[男, 女]，沒有的職業 0
const detailPortraitLefts: Record<string, readonly [number, number]> = {
  "job-6": [-34, 18],
  "job-7": [-3, -24],
  "job-8": [37, -34],
  "job-9": [4, 18],
}

const skillCardOf = (skill: JobChoiceSkill): JobSkillCard => ({
  id: skill.id,
  name: skill.name,
  icon: skill.icon,
  slotType: skill.slotType,
  typeLabel: skill.slotType === "Active" ? "主動" : "被動",
  levelText:
    skill.level > 0 ? `Lv ${skill.level} / ${skill.maxLevel}` : `未學・最高 Lv ${skill.maxLevel}`,
  description: skill.description === "" ? "（說明待補）" : skill.description,
  prerequisite:
    skill.prerequisite === null
      ? null
      : prerequisiteText(skill.prerequisite.name, skill.prerequisite.level),
  lines: skill.levels.map((level) => ({
    level: level.level,
    text: level.rows.map((row) => row.text).join("｜"),
    current: level.level === skill.level,
  })),
})

const buttonOf = (job: JobChoiceVo, unmet: number): JobButton => {
  if (job.current) return { text: "目前職業", disabled: true, reason: null }
  if (isLocked(job)) return { text: "轉職", disabled: true, reason: `還有 ${unmet} 項條件未達成` }
  return { text: "轉職", disabled: false, reason: null }
}

export const jobDetail = (
  job: JobChoiceVo,
  jobs: readonly JobChoiceVo[],
  character: CharacterVo,
): JobDetail => {
  const conditions = conditionsOf(job, jobs, character)
  const highest = Math.max(...growthStatKeys.map((key) => job.growth[key].maximum))
  const parent = jobs.find((candidate) => candidate.id === job.parentId)
  return {
    id: job.id,
    name: job.name,
    english: jobTexts[job.id]?.english ?? "",
    description: jobTexts[job.id]?.description ?? "",
    tierText: `Class ${romanOf(job.tier)} ${rankOf(job.tier)}`,
    portraitKey: portraitKey(job.id, character.sex),
    portraitLeft: detailPortraitLefts[job.id]?.[character.sex === 2 ? 1 : 0] ?? 0,
    backgroundKey: job.id,
    sealKey: jobSealKey(job, jobs),
    locked: isLocked(job),
    proficiencyPercent: `${proficiencyPercent(job.proficiency)}%`,
    proficiencyText: proficiencyTextOf(job.proficiency),
    proficiencyRatio: ratioOf(job.proficiency),
    growth: growthStatKeys.map((key) => ({
      label: statLabel(key),
      text: `+${job.growth[key].minimum}–${job.growth[key].maximum}`,
      highest: job.growth[key].maximum === highest,
    })),
    button: buttonOf(job, conditions.filter((condition) => !condition.met).length),
    skills: job.skills.map(skillCardOf),
    path:
      job.parentId === null
        ? {
            kind: "advance",
            title: "進階路線",
            rows: jobs
              .filter((candidate) => candidate.parentId === job.id)
              .map((candidate) => jobRow(candidate, jobs, character)),
          }
        : {
            kind: "conditions",
            title: "轉職條件",
            conditions,
            parent: parent === undefined ? null : jobRow(parent, jobs, character),
          },
  }
}

export type JobChangedPopup = {
  readonly name: string
  readonly english: string
  readonly tierText: string
  readonly iconKey: string
  readonly sceneKey: string
  readonly portraitKey: string
  readonly feetOffset: number
}

export const jobChangedPopup = (job: JobChoiceVo, sex: number): JobChangedPopup => ({
  name: job.name,
  english: jobTexts[job.id]?.english ?? "",
  tierText: `Class ${romanOf(job.tier)}・${rankOf(job.tier)}`,
  iconKey: job.id,
  sceneKey: job.id,
  portraitKey: portraitKey(job.id, sex),
  feetOffset: portraitOffset(job.id, sex),
})

const conditionsMet = (job: JobChoiceVo) =>
  job.levelMet && job.parentProficiencyMet && job.statRequirements.every(({ met }) => met)

// 轉職成功但職業清單沒能重讀時，在本地改標目前職業；其他條件沿用上次的判定
export const markCurrentJob = (jobs: readonly JobChoiceVo[], currentJobId: string): JobChoiceVo[] =>
  jobs.map((job) => {
    const current = job.id === currentJobId
    return { ...job, current, eligible: !current && conditionsMet(job) }
  })

const ConnectionFailedText = "連線失敗"

// reasons 為 null 表示沒連到伺服器；取第一個認得的原因，都不認得也算連線失敗
export const jobChangeFailureText = (reasons: readonly string[] | null) => {
  const known = (reasons ?? []).find((reason) => jobReasonText(reason) !== reason)
  return known === undefined ? ConnectionFailedText : jobReasonText(known)
}
