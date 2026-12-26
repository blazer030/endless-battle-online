// 角色頁的職業列表、職業詳細、轉職彈窗的純資料；條件有沒有達成只看 API 給的旗標，不在前端重算
import type { CharacterVo } from "./character"
import { formatNumber } from "./format"
import {
  growthCells,
  growthStatKeys,
  type GrowthCell,
  type GrowthStatKey,
  type JobProficiencyRequirement,
} from "./jobBook"
import { jobBonusCells, jobBonusLabels, jobBonusText, type JobBonusCell } from "./jobBonus"
import { jobTexts } from "./jobTexts"
import { portraitKey } from "./portrait"
import { portraitOffset } from "./characterScreen"
import { proficiencyGauge, proficiencyLevelText, type ProficiencyGauge } from "./proficiency"
import {
  milestoneLevels,
  skillInformation,
  skillInformationWithAdditions,
  type SkillInformation,
} from "./skillInformation"
import type { JobChoiceSkill, JobChoiceVo, JobLevelBonus, JobMasterySkill } from "./skillOverview"
import { jobReasonText, prerequisiteText } from "./skills"
import { statLabel } from "./stats"

const Romans = ["I", "II", "III", "IV", "V"] as const
const Ranks = ["見習", "正式", "精英", "大師", "傳奇"] as const

const romanOf = (tier: number) => Romans[tier - 1] ?? String(tier)
const rankOf = (tier: number) => Ranks[tier - 1] ?? ""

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
  readonly met: boolean
}

// 調整後的能力（角色回應的 stats），和伺服器判斷轉職條件用的值相同
const adjustedStatOf = (character: CharacterVo, stat: string) => {
  const key = growthStatKeys.find((candidate) => candidate === stat)
  return key === undefined ? 0 : character.stats[key]
}

// 轉職條件，照內容順序：先是各職業的熟練度等級（右邊寫角色目前的等級），再來是各項能力；沒有角色等級
const conditionsOf = (job: JobChoiceVo, character: CharacterVo): JobCondition[] => [
  ...job.proficiencyRequirements.map((requirement) => ({
    label: `${requirement.name}熟練度 Lv ${requirement.level}`,
    value: `目前 ${proficiencyLevelText(requirement.currentLevel)}`,
    met: requirement.met,
  })),
  ...job.statRequirements.map((requirement) => ({
    label: statLabel(requirement.stat),
    value: `${formatNumber(adjustedStatOf(character, requirement.stat))} / ${formatNumber(requirement.minimum)}`,
    met: requirement.met,
  })),
]

const isLocked = (job: JobChoiceVo) => !job.current && !job.eligible

// 列表大頭的頭中心：頭髮（戴帽子的算帽子）左右的中點離人物框左緣多遠，以人物高為 1；量圖得到，換立繪要重量；[男, 女]，沒有的職業位移 0
const headCenters: Record<string, readonly [number, number]> = {
  "job-6": [0.315, 0.207],
  "job-7": [0.251, 0.296],
  "job-8": [0.166, 0.315],
  "job-9": [0.287, 0.183],
  "job-10": [0.376, 0.423],
  "job-11": [0.285, 0.396],
  "job-12": [0.292, 0.26],
  "job-13": [0.313, 0.282],
  "job-14": [0.198, 0.315],
  "job-15": [0.214, 0.293],
  "job-16": [0.245, 0.243],
  "job-17": [0.199, 0.204],
  "job-18": [0.482, 0.247],
  "job-19": [0.327, 0.311],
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
  // 每列只有 Lv 與這一級的進度條，不寫數字
  readonly proficiency: ProficiencyGauge
  readonly tag: JobTag | null
  readonly chips: readonly JobChip[]
  readonly current: boolean
  readonly locked: boolean
}

const tagOf = (job: JobChoiceVo): JobTag | null => {
  if (job.current) return { text: "現職", kind: "current" }
  if (!isLocked(job)) return null
  return { text: "條件未達", kind: "locked" }
}

// 鎖住的列的小籤：先是沒達成的熟練度條件（寫需要的等級，不寫目前的），再來是能力需求的能力名稱；最多兩張
const unmetChipsOf = (job: JobChoiceVo): JobChip[] =>
  [
    ...job.proficiencyRequirements
      .filter((requirement) => !requirement.met)
      .map((requirement) => `${requirement.name} Lv ${requirement.level}`),
    ...job.statRequirements
      .filter((requirement) => !requirement.met)
      .map((requirement) => statLabel(requirement.stat)),
  ]
    .slice(0, 2)
    .map((text) => ({ text, unmet: true }))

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

const statChipsOf = (job: JobChoiceVo, jobs: readonly JobChoiceVo[]): JobChip[] =>
  chipStatsOf(job, jobs).map((stat) => ({ text: statLabel(stat), unmet: false }))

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
    proficiency: proficiencyGauge(job),
    tag: tagOf(job),
    chips: locked ? unmetChipsOf(job) : statChipsOf(job, jobs),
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
  // 等級條上標出來的等級
  readonly milestones: readonly number[]
}

export type JobButton = {
  readonly text: string
  readonly disabled: boolean
  // 鎖住的職業：沒達成的條件，列在鈕下面
  readonly unmet: readonly JobCondition[]
}

export type JobPath =
  | { readonly kind: "advance"; readonly title: string; readonly rows: readonly JobRow[] }
  | {
      readonly kind: "conditions"
      readonly title: string
      readonly conditions: readonly JobCondition[]
      readonly previous: readonly JobRow[]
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
  readonly proficiency: ProficiencyGauge
  readonly growth: readonly GrowthCell[]
  readonly bonuses: readonly JobBonusCell[]
  readonly button: JobButton
  readonly proficiencyRewards: readonly ProficiencyRewardCell[]
  readonly mastery: MasteryCard | null
  readonly skills: readonly JobSkillCard[]
  readonly path: JobPath
}

// 職業詳細的立繪（高 470）left；[男, 女]，沒有的職業 0。一階照設計板逐張對好；
// 二階與 2026-12-22 換過的 job-9 男照同樣的對法算：115 − 470 × 頭中心（headCenters），頭都在 x 115 附近
const detailPortraitLefts: Record<string, readonly [number, number]> = {
  "job-6": [-34, 18],
  "job-7": [-3, -24],
  "job-8": [37, -34],
  "job-9": [-20, 18],
  "job-10": [-62, -84],
  "job-11": [-19, -71],
  "job-12": [-22, -7],
  "job-13": [-32, -18],
  "job-14": [22, -33],
  "job-15": [14, -23],
  "job-16": [0, 1],
  "job-17": [21, 19],
  "job-18": [-112, -1],
  "job-19": [-39, -31],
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
  startLevel: Math.max(1, Math.min(skill.level, skill.levels.length)),
  levels: skill.levels.map(({ rows }, index) =>
    index === 0
      ? skillInformation(rows)
      : skillInformationWithAdditions(rows, skill.levels[index - 1].rows),
  ),
  milestones: milestoneLevels(skill.levels),
})

// 名稱超過四個字時四字後折行（異常狀態／抵抗）
const nameLinesOf = (name: string) => (name.length > 4 ? [name.slice(0, 4), name.slice(4)] : [name])

const proficiencyRewardOf = (bonus: JobLevelBonus): ProficiencyReward => ({
  nameLines: nameLinesOf(jobBonusLabels[bonus.target]),
  value: jobBonusText(bonus),
  positive: bonus.value > 0,
})

const proficiencyRewardCells = (bonuses: readonly JobLevelBonus[]): ProficiencyRewardCell[] =>
  [...new Set(bonuses.map(({ level }) => level))].map((level) => {
    const ofLevel = bonuses.filter((bonus) => bonus.level === level)
    return {
      level: `Lv ${level}`,
      reached: ofLevel.every(({ reached }) => reached),
      bonuses: ofLevel.map(proficiencyRewardOf),
    }
  })

const masteryCardOf = (skill: JobMasterySkill): MasteryCard => ({
  id: skill.id,
  name: skill.name,
  icon: skill.icon,
  slotType: skill.slotType,
  typeLabel: skill.slotType === "Active" ? "主動" : "被動",
  statusText: skill.mastered ? "已習得" : "未習得・熟練度 Lv Max",
  mastered: skill.mastered,
  description: skill.description,
  information: skillInformation(skill.rows),
})

const buttonOf = (job: JobChoiceVo, conditions: readonly JobCondition[]): JobButton => {
  if (job.current) return { text: "目前職業", disabled: true, unmet: [] }
  if (isLocked(job))
    return { text: "轉職", disabled: true, unmet: conditions.filter(({ met }) => !met) }
  return { text: "轉職", disabled: false, unmet: [] }
}

// 前一階職業：父職業第一，再來是熟練度條件裡的其他職業（照內容順序）；每個職業一次，找不到的略過
const previousJobsOf = (job: JobChoiceVo, jobs: readonly JobChoiceVo[]) =>
  [...new Set([job.parentId, ...job.proficiencyRequirements.map(({ jobId }) => jobId)])].flatMap(
    (id) => jobs.find((candidate) => candidate.id === id) ?? [],
  )

export const jobDetail = (
  job: JobChoiceVo,
  jobs: readonly JobChoiceVo[],
  character: CharacterVo,
): JobDetail => {
  const conditions = conditionsOf(job, character)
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
    proficiency: proficiencyGauge(job),
    growth: growthCells(job, "–"),
    bonuses: jobBonusCells(job.bonuses),
    button: buttonOf(job, conditions),
    proficiencyRewards: proficiencyRewardCells(job.proficiencyLevelBonuses),
    mastery: job.masterySkill === null ? null : masteryCardOf(job.masterySkill),
    skills: job.skills.map(skillCardOf),
    path:
      job.parentId === null
        ? {
            kind: "advance",
            title: "進階路線",
            // 前一階是它，或熟練度條件裡有它（例如元素劍士也在術士這邊）；照職業清單的順序，每個職業一次
            rows: jobs
              .filter(
                (candidate) =>
                  candidate.parentId === job.id ||
                  candidate.proficiencyRequirements.some(
                    (requirement) => requirement.jobId === job.id,
                  ),
              )
              .map((candidate) => jobRow(candidate, jobs, character)),
          }
        : {
            kind: "conditions",
            title: "轉職條件",
            conditions,
            previous: previousJobsOf(job, jobs).map((candidate) =>
              jobRow(candidate, jobs, character),
            ),
          },
  }
}

export type JobChangedPopup = {
  readonly name: string
  readonly english: string
  readonly tierText: string
  readonly sceneKey: string
  readonly portraitKey: string
  readonly feetOffset: number
}

export const jobChangedPopup = (job: JobChoiceVo, sex: number): JobChangedPopup => ({
  name: job.name,
  english: jobTexts[job.id]?.english ?? "",
  tierText: `Class ${romanOf(job.tier)}・${rankOf(job.tier)}`,
  sceneKey: job.id,
  portraitKey: portraitKey(job.id, sex),
  feetOffset: portraitOffset(job.id, sex),
})

const conditionsMet = (job: JobChoiceVo) =>
  job.proficiencyRequirements.every(({ met }) => met) &&
  job.statRequirements.every(({ met }) => met)

// 轉職成功但職業清單沒能重讀時，在本地改標目前職業；其他條件沿用上次的判定
export const markCurrentJob = (jobs: readonly JobChoiceVo[], currentJobId: string): JobChoiceVo[] =>
  jobs.map((job) => {
    const current = job.id === currentJobId
    return { ...job, current, eligible: !current && conditionsMet(job) }
  })

const ConnectionFailedText = "連線失敗"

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

// reasons 為 null 表示沒連到伺服器；取第一個認得的原因，都不認得也算連線失敗
export const jobChangeFailureText = (
  reasons: readonly string[] | null,
  requirements: readonly JobProficiencyRequirement[],
) =>
  (reasons ?? []).map((reason) => reasonText(reason, requirements)).find((text) => text !== null) ??
  ConnectionFailedText
