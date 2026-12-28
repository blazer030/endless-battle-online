// 選技能頁的純資料（規格 adventure-screen「Skill slot sheet」）：這一格的技能、篩選、候選、職業清單
import type { SkillFrame } from "./characterSkills"
import { tierTabs, type TierTab } from "./jobTiers"
import { skillInformation, type SkillInformation } from "./skillInformation"
import type { LearnableSkill, SkillOverviewVo } from "./skillOverview"
import { isActiveSlot, MasteryMark, type SlotDraft, type SlotNumber } from "./skills"

export const skillFilterTypes = ["全部", "攻擊", "輔助"] as const
export type SkillFilterType = (typeof skillFilterTypes)[number]

// jobId 是 null 時看全部職業
export type SkillFilter = { readonly type: SkillFilterType; readonly jobId: string | null }

export type SkillPageState = { readonly slot: SlotNumber; readonly filter: SkillFilter }

// 從技能列進來：篩選重設
export const openSkillPage = (slot: SlotNumber): SkillPageState => ({
  slot,
  filter: { type: "全部", jobId: null },
})

// 在頁內換格：篩選留著
export const showSkillSlot = (state: SkillPageState, slot: SlotNumber): SkillPageState => ({
  ...state,
  slot,
})

export const changeSkillFilter = (
  state: SkillPageState,
  change: Partial<SkillFilter>,
): SkillPageState => ({ ...state, filter: { ...state.filter, ...change } })

// 按下候選：它在別格時兩格互換（這一格是空的就是搬過來），不在別格時換上
export const placeSkill = (
  drafts: readonly SlotDraft[],
  slot: SlotNumber,
  skillId: string,
): SlotDraft[] => {
  const replaced = drafts.find((draft) => draft.slot === slot)?.skillId ?? null
  return drafts.map((draft) => {
    if (draft.slot === slot) return { ...draft, skillId }
    return draft.skillId === skillId ? { ...draft, skillId: replaced } : draft
  })
}

export const changedSlots = (
  before: readonly SlotDraft[],
  after: readonly SlotDraft[],
): SlotNumber[] =>
  after
    .filter(({ slot, skillId }) => before.find((draft) => draft.slot === slot)?.skillId !== skillId)
    .map(({ slot }) => slot)

export type SkillPageCard = {
  readonly skillId: string
  readonly iconKey: string
  readonly frame: SkillFrame
  readonly name: string
  // 攻擊、輔助、被動
  readonly role: string
  readonly level: string
  readonly information: SkillInformation
  // 裝在別格時是哪一格
  readonly where: string | null
}

export type SkillPageView = {
  readonly current: SkillPageCard | null
  // 主動格才有類型可選
  readonly typed: boolean
  readonly type: SkillFilterType
  readonly jobName: string | null
  // 只看一個職業時不寫職業標題
  readonly groups: readonly {
    readonly jobId: string
    readonly heading: string | null
    readonly cards: readonly SkillPageCard[]
  }[]
  readonly emptyText: string | null
}

const roleOf = ({ slotType, rows }: Pick<LearnableSkill, "slotType" | "rows">) =>
  slotType === "Passive" ? "被動" : (rows?.find((row) => row.kind === "Role")?.text ?? "主動")

const cardOf = (skill: LearnableSkill, where: string | null): SkillPageCard => ({
  skillId: skill.id,
  iconKey: skill.icon ?? skill.id,
  frame: skill.mastery ? "mastery" : skill.slotType,
  name: skill.name,
  role: roleOf(skill),
  level: skill.mastery ? MasteryMark : `Lv ${skill.level} / ${skill.maxLevel}`,
  information: skillInformation(skill.rows ?? []),
  where,
})

const skillIdIn = (overview: SkillOverviewVo, slot: SlotNumber) =>
  overview.slots.find((entry) => entry.slot === slot)?.skillId ?? null

const currentCard = (overview: SkillOverviewVo, slot: SlotNumber): SkillPageCard | null => {
  const skillId = skillIdIn(overview, slot)
  const listed = overview.jobs.flatMap((job) => job.skills).find((skill) => skill.id === skillId)
  if (listed !== undefined) return cardOf(listed, null)
  // 沒有職業教的技能沒有數值列：把摘要當成一條效果
  const unlisted = overview.skills.find((skill) => skill.id === skillId)
  if (unlisted === undefined) return null
  return cardOf(
    {
      ...unlisted,
      rows: [{ kind: "Effect", text: unlisted.summary ?? "" }],
      next: null,
      mastery: false,
    },
    null,
  )
}

// 各職業已學、類型跟這一格相同、不是這一格的技能；篩選另外算
const candidatesOf = (overview: SkillOverviewVo, slot: SlotNumber) => {
  const slotType = isActiveSlot(slot) ? "Active" : "Passive"
  const currentId = skillIdIn(overview, slot)
  return overview.jobs
    .map((job) => ({
      job,
      skills: job.skills.filter(
        (skill) => skill.level >= 1 && skill.slotType === slotType && skill.id !== currentId,
      ),
    }))
    .filter(({ skills }) => skills.length > 0)
}

const emptyTextOf = (slot: SlotNumber, hasCandidates: boolean, hasCurrent: boolean) => {
  if (hasCandidates) return "沒有符合的技能"
  const typeText = isActiveSlot(slot) ? "主動" : "被動"
  return hasCurrent ? `沒有其他學過的${typeText}技能` : `還沒有學過${typeText}技能`
}

export const skillPageView = (
  overview: SkillOverviewVo,
  { slot, filter }: SkillPageState,
): SkillPageView => {
  const typed = isActiveSlot(slot)
  const current = currentCard(overview, slot)
  const candidates = candidatesOf(overview, slot)
  const whereOf = (skillId: string) => {
    const placed = overview.slots.find((entry) => entry.skillId === skillId)
    return placed === undefined ? null : `欄位 ${placed.slot}`
  }
  const groups = candidates
    .filter(({ job }) => filter.jobId === null || job.jobId === filter.jobId)
    .map(({ job, skills }) => ({
      jobId: job.jobId,
      heading: filter.jobId === null ? job.jobName : null,
      cards: skills
        .filter((skill) => !typed || filter.type === "全部" || roleOf(skill) === filter.type)
        .map((skill) => cardOf(skill, whereOf(skill.id))),
    }))
    .filter(({ cards }) => cards.length > 0)
  return {
    current,
    typed,
    type: filter.type,
    jobName: overview.jobs.find((job) => job.jobId === filter.jobId)?.jobName ?? null,
    groups,
    emptyText:
      groups.length > 0 ? null : emptyTextOf(slot, candidates.length > 0, current !== null),
  }
}

export type SkillJobRowView = {
  readonly jobId: string
  readonly name: string
  // 這個職業可以選的技能名
  readonly caption: string
  readonly selected: boolean
}

export type SkillJobListView = {
  readonly tier: number
  readonly tabs: readonly TierTab[]
  readonly rows: readonly SkillJobRowView[]
}

// 沒選過分頁（null）時停在選中的職業那一階，沒有就是最低一個有候選的階
export const skillJobList = (
  overview: SkillOverviewVo,
  { slot, filter }: SkillPageState,
  chosenTier: number | null,
): SkillJobListView => {
  const candidates = candidatesOf(overview, slot)
  const hasTier = (tier: number) => candidates.some(({ job }) => job.tier === tier)
  const lowest = Math.min(...candidates.map(({ job }) => job.tier))
  const tier =
    chosenTier ??
    candidates.find(({ job }) => job.jobId === filter.jobId)?.job.tier ??
    (candidates.length === 0 ? 1 : lowest)
  return {
    tier,
    tabs: tierTabs(hasTier),
    rows: candidates
      .filter(({ job }) => job.tier === tier)
      .map(({ job, skills }) => ({
        jobId: job.jobId,
        name: job.jobName,
        caption: skills.map(({ name }) => name).join("、"),
        selected: job.jobId === filter.jobId,
      })),
  }
}
