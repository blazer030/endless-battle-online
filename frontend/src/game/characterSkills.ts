// 角色頁技能分頁的職業列、職業清單與技能列（規格 character-screen）
import type { CharacterVo } from "./character"
import { tierName, tierTabs, type TierTab } from "./jobTiers"
import { skillTypeLabel } from "./skillInformation"
import type { LearnableSkill, SkillJob, SkillType } from "./skillOverview"

export type CharacterJobRow = {
  readonly jobId: string
  readonly name: string
  readonly current: boolean
  readonly caption: string
  // 正在看的職業
  readonly selected: boolean
}

export type CharacterJobList = {
  // 固定在分頁上面、不在清單裡重複
  readonly current: CharacterJobRow | null
  // 除了現職還有別的職業可看
  readonly hasOthers: boolean
  readonly tier: number
  readonly tabs: readonly TierTab[]
  readonly rows: readonly CharacterJobRow[]
}

const rowOf = (job: SkillJob, shownJobId: string): CharacterJobRow => {
  // 奧義不算招數
  const skills = job.skills.filter(({ mastery }) => !mastery)
  const learned = skills.filter(({ level }) => level > 0).length
  return {
    jobId: job.jobId,
    name: job.jobName,
    current: job.current,
    caption: `${tierName(job.tier)}・已學 ${learned}${job.current ? ` / ${skills.length}` : ""} 招`,
    selected: job.jobId === shownJobId,
  }
}

// 找不到正在看的職業時看第一個
export const shownSkillJob = (jobs: readonly SkillJob[], shownJobId: string) =>
  jobs.find(({ jobId }) => jobId === shownJobId) ?? jobs[0]

export const characterJobRow = (jobs: readonly SkillJob[], shownJobId: string) =>
  rowOf(shownSkillJob(jobs, shownJobId), shownJobId)

// 沒選過分頁（null）時停在正在看的職業那一階；那一階沒有列時停在最低一個有列的階
export const characterJobList = (
  jobs: readonly SkillJob[],
  shownJobId: string,
  chosenTier: number | null,
): CharacterJobList => {
  const current = jobs.find((job) => job.current)
  const others = jobs.filter((job) => !job.current)
  const hasJob = (tier: number) => others.some((job) => job.tier === tier)
  const shownTier = jobs.find(({ jobId }) => jobId === shownJobId)?.tier
  const openingTier =
    shownTier !== undefined && hasJob(shownTier)
      ? shownTier
      : Math.min(...others.map((job) => job.tier))
  const tier = chosenTier ?? (others.length === 0 ? 1 : openingTier)
  return {
    current: current === undefined ? null : rowOf(current, shownJobId),
    hasOthers: others.length > 0,
    tier,
    tabs: tierTabs(hasJob),
    rows: others.filter((job) => job.tier === tier).map((job) => rowOf(job, shownJobId)),
  }
}

export type SkillFrame = SkillType | "mastery"

// 圖示、框的種類、名稱與類型：技能列與技能卡共用
export type SkillIdentity = {
  readonly id: string
  readonly icon: string
  readonly frame: SkillFrame
  readonly name: string
  readonly slotType: SkillType
  readonly typeLabel: string
}

export type SkillPrerequisiteLine = { readonly name: string; readonly value: string }

export type CharacterSkillRow = SkillIdentity & {
  // maximum 含奧義
  readonly status: { readonly kind: "level" | "maximum" | "unlearned"; readonly text: string }
  readonly description: string
  // 前置沒達到才有
  readonly prerequisite: SkillPrerequisiteLine | null
  // 下一級的花費；滿級與奧義沒有
  readonly cost: { readonly amount: number; readonly short: boolean } | null
}

export const skillIdentity = (skill: LearnableSkill): SkillIdentity => ({
  id: skill.id,
  icon: skill.icon ?? skill.id,
  frame: skill.mastery ? "mastery" : skill.slotType,
  name: skill.name,
  slotType: skill.slotType,
  // 沒學過的從第一級的數值列讀用途
  typeLabel: skillTypeLabel(skill.slotType, skill.rows ?? skill.next?.rows ?? []),
})

export const unmetPrerequisite = ({
  prerequisite,
}: LearnableSkill): SkillPrerequisiteLine | null =>
  prerequisite === null || prerequisite.met
    ? null
    : { name: prerequisite.name, value: `Lv ${prerequisite.level}` }

const statusOf = (skill: LearnableSkill): CharacterSkillRow["status"] => {
  if (skill.mastery) return { kind: "maximum", text: "奧義" }
  if (skill.level === 0) return { kind: "unlearned", text: "未習得" }
  return {
    kind: skill.next === null ? "maximum" : "level",
    text: `Lv ${skill.level} / ${skill.maxLevel}`,
  }
}

// 錢比技能總覽新時（被拒之後只重讀角色）照現在的錢再看一次夠不夠
export const withMoney = (skill: LearnableSkill, money: number): LearnableSkill => {
  const { next } = skill
  if (next === null || money >= next.money) return skill
  return { ...skill, next: { ...next, canLearn: false, enoughMoney: false } }
}

// 學成之後角色重讀不到時，用這次的花費算出剩下的錢
export const afterPaying = (character: CharacterVo, { next }: LearnableSkill): CharacterVo => ({
  ...character,
  money: Math.max(0, character.money - (next?.money ?? 0)),
})

export const characterSkillRows = (skills: readonly LearnableSkill[]): CharacterSkillRow[] =>
  skills.map((skill) => ({
    ...skillIdentity(skill),
    status: statusOf(skill),
    description: skill.description === "" ? "（說明待補）" : skill.description,
    prerequisite: unmetPrerequisite(skill),
    cost:
      skill.mastery || skill.next === null
        ? null
        : { amount: skill.next.money, short: !skill.next.enoughMoney },
  }))
