import { knownErrorText } from "./errorText"
import { skillInformation, type SkillInformation } from "./skillInformation"
import { statLabel } from "./stats"
import type { LearnableSkill, SkillOverviewVo, SkillSlotCommand, SkillType } from "./skillOverview"

// 與後端 SkillLoadout 相同：1～3 主動欄、4～5 被動欄；兩種欄位都不限職業，規則相同、只差欄位
export type SlotNumber = 1 | 2 | 3 | 4 | 5
export type SlotDraft = { slot: SlotNumber; skillId: string | null }

const ActiveSlots: readonly SlotNumber[] = [1, 2, 3]
const PassiveSlots: readonly SlotNumber[] = [4, 5]
const allSlots: readonly SlotNumber[] = [...ActiveSlots, ...PassiveSlots]

export const isActiveSlot = (slot: number) => ActiveSlots.some((active) => active === slot)
const isPassiveSlot = (slot: number) => PassiveSlots.some((passive) => passive === slot)

export const draftsFrom = (overview: SkillOverviewVo): SlotDraft[] =>
  allSlots.map((slot) => ({
    slot,
    skillId: overview.slots.find((entry) => entry.slot === slot)?.skillId ?? null,
  }))

const updateSlot = (
  drafts: SlotDraft[],
  slot: SlotNumber,
  update: (draft: SlotDraft) => SlotDraft,
) => drafts.map((draft) => (draft.slot === slot ? update(draft) : draft))

export const setSlot = (drafts: SlotDraft[], slot: SlotNumber, skillId: string) =>
  updateSlot(drafts, slot, (draft) => ({ ...draft, skillId }))

export const clearSlot = (drafts: SlotDraft[], slot: SlotNumber) =>
  updateSlot(drafts, slot, (draft) => ({ ...draft, skillId: null }))

// 空欄不送，後端把未列出的欄位視為清空
export const toSlotCommands = (drafts: SlotDraft[]): SkillSlotCommand[] =>
  drafts.flatMap(({ slot, skillId }) => (skillId === null ? [] : [{ slot, skillId }]))

// 能放進欄位的技能：總覽的技能清單，加上 jobs 裡已會的奧義（奧義只列在所屬職業底下）
// 技能圖示的鍵：技能有指定圖示就用它，否則用技能編號
const iconKeyOf = (skill: { id: string; icon: string | null }) => skill.icon ?? skill.id

// 總覽裡的一招，等級不拘（紀錄裡提到的技能）；不是主角的技能時 undefined
export const skillMark = (
  overview: SkillOverviewVo,
  skillId: string,
): { name: string; iconKey: string } | undefined => {
  const skill =
    overview.skills.find(({ id }) => id === skillId) ??
    overview.jobs.flatMap((job) => job.skills).find(({ id }) => id === skillId)
  return skill && { name: skill.name, iconKey: iconKeyOf(skill) }
}

type SlottableSkill = {
  readonly name: string
  readonly iconKey: string
  readonly slotType: SkillType
  readonly level: number
  readonly information: SkillInformation
  readonly mastery: boolean
}

const slottableSkill = (
  overview: SkillOverviewVo,
  skillId: string | null,
): SlottableSkill | undefined => {
  const inJobs = overview.jobs
    .flatMap((job) => job.skills)
    .find((candidate) => candidate.id === skillId)
  const skill = overview.skills.find((candidate) => candidate.id === skillId)
  if (skill !== undefined)
    return {
      name: skill.name,
      iconKey: iconKeyOf(skill),
      slotType: skill.slotType,
      level: skill.level,
      // 沒有職業教的技能不在 jobs 裡，沒有數值列：把摘要當成一條效果
      information: skillInformation(
        inJobs?.rows ?? [{ kind: "Effect", text: skill.summary ?? "" }],
      ),
      mastery: false,
    }
  if (inJobs === undefined || !inJobs.mastery) return undefined
  return {
    name: inJobs.name,
    iconKey: iconKeyOf(inJobs),
    slotType: inJobs.slotType,
    level: inJobs.level,
    information: skillInformation(inJobs.rows ?? []),
    mastery: true,
  }
}

// 鏡射後端 SkillLoadout.Validate：代碼與順序相同，送出前就能顯示原因
export const validateLoadout = (drafts: SlotDraft[], overview: SkillOverviewVo): string[] => {
  const reasons: string[] = []
  const seenSlots = new Set<number>()
  const seenSkills = new Set<string>()

  for (const { slot, skillId } of drafts) {
    if (skillId === null) continue
    const isActive = isActiveSlot(slot)
    if (!isActive && !isPassiveSlot(slot)) reasons.push("SLOT_OUT_OF_RANGE")
    if (seenSlots.has(slot)) reasons.push("DUPLICATE_SLOT")
    seenSlots.add(slot)

    const skill = slottableSkill(overview, skillId)
    if (skill === undefined || skill.level === 0) {
      reasons.push("NOT_LEARNED")
      continue
    }
    if (seenSkills.has(skillId)) reasons.push("DUPLICATE_SKILL")
    seenSkills.add(skillId)

    if (isActive && skill.slotType === "Passive") reasons.push("PASSIVE_IN_ACTIVE_SLOT")
    else if (isPassiveSlot(slot) && skill.slotType === "Active")
      reasons.push("ACTIVE_IN_PASSIVE_SLOT")
  }
  return [...new Set(reasons)]
}

const translate = (texts: Record<string, string>) => (code: string) => texts[code] ?? code

// 條件未達成的文字：錯誤代碼對照與卡片提示共用
const JobConditionText = {
  sameJob: "已是目前職業",
} as const

const statTooLowText = (stat: string) => `${statLabel(stat)}不足`

// 角色頁學技能的條件文字
export const LearnConditionText = {
  wrongShownJob: "不是這個職業的技能",
  notEnoughMoney: "金錢不足",
  maxLevel: "已達最高等級",
} as const

export const prerequisiteText = (name: string, level: number) => `前置技能：${name} Lv ${level}`

const fixedJobReasonText = translate({
  SAME_JOB: JobConditionText.sameJob,
})

const StatTooLowPrefix = "STAT_TOO_LOW:"

export const jobReasonText = (code: string) =>
  code.startsWith(StatTooLowPrefix)
    ? statTooLowText(code.slice(StatTooLowPrefix.length))
    : fixedJobReasonText(code)

const slotReasonTexts: Record<string, string> = {
  SLOT_OUT_OF_RANGE: "欄位編號不正確",
  DUPLICATE_SLOT: "欄位重複",
  NOT_LEARNED: "尚未學會這個技能",
  DUPLICATE_SKILL: "同一技能不能裝在兩個欄位",
  ACTIVE_IN_PASSIVE_SLOT: "被動欄只能放被動技能",
  PASSIVE_IN_ACTIVE_SLOT: "主動欄只能放主動技能",
}

// 失敗彈窗的字：reasons 為 null 表示沒連到伺服器；取第一個認得的原因，都不認得也算連線失敗
export const slotFailureText = (reasons: readonly string[] | null) =>
  reasons
    ?.map((code) => slotReasonTexts[code] ?? knownErrorText(code))
    .find((text) => text !== undefined) ?? "連線失敗"

// 技能列的一格：label 是技能名、空欄「空」，技能總覽讀不到時空白；iconKey 是技能圖示的鍵（空欄 null）；
// 提示泡泡寫名稱、等級（奧義寫「奧義」）與學到那一級的技能資訊（空欄沒有提示）；mastery 的印章用奧義框
export type RailSeal = {
  slot: SlotNumber
  skillId: string | null
  label: string
  iconKey: string | null
  mastery: boolean
  tooltip: { name: string; level: string; information: SkillInformation } | null
}

export const MasteryMark = "奧義"

export const skillRail = (overview: SkillOverviewVo | null): RailSeal[] =>
  allSlots.map((slot) => {
    if (overview === null)
      return { slot, skillId: null, label: "", iconKey: null, mastery: false, tooltip: null }
    const skillId = overview.slots.find((entry) => entry.slot === slot)?.skillId ?? null
    const skill = slottableSkill(overview, skillId)
    if (skill === undefined)
      return { slot, skillId, label: "空", iconKey: null, mastery: false, tooltip: null }
    return {
      slot,
      skillId,
      label: skill.name,
      iconKey: skill.iconKey,
      mastery: skill.mastery,
      tooltip: {
        name: skill.name,
        level: skill.mastery ? MasteryMark : `Lv ${skill.level}`,
        information: skill.information,
      },
    }
  })

export type SlotCard = {
  skillId: string
  iconKey: string
  name: string
  level: string
  // 攻擊／輔助；被動是 null
  role: string | null
  information: SkillInformation
  where: string | null
  // 奧義：level 寫「奧義」、圖示用奧義框
  mastery: boolean
}

export type SlotSheet = {
  title: string
  current: SlotCard | null
  groups: { jobName: string; cards: SlotCard[] }[]
  emptyText: string | null
}

const slotCard = (skill: LearnableSkill, overview: SkillOverviewVo): SlotCard => {
  const placed = overview.slots.find((entry) => entry.skillId === skill.id)
  return {
    skillId: skill.id,
    iconKey: iconKeyOf(skill),
    name: skill.name,
    level: skill.mastery ? MasteryMark : `Lv ${skill.level}/${skill.maxLevel}`,
    role:
      skill.slotType === "Active"
        ? (skill.rows?.find((row) => row.kind === "Role")?.text ?? null)
        : null,
    information: skillInformation(skill.rows ?? []),
    where: placed === undefined ? null : `欄位 ${placed.slot}`,
    mastery: skill.mastery,
  }
}

// 候選＝各職業已學（Lv 1 以上）、類型與欄位相符、不是這一格的技能，依職業分組
export const slotSheet = (overview: SkillOverviewVo, slot: SlotNumber): SlotSheet => {
  const slotType: SkillType = isActiveSlot(slot) ? "Active" : "Passive"
  const typeText = slotType === "Active" ? "主動" : "被動"
  const currentId = overview.slots.find((entry) => entry.slot === slot)?.skillId ?? null
  const learned = (skill: LearnableSkill) => skill.level >= 1 && skill.slotType === slotType
  const currentSkill = overview.jobs
    .flatMap((job) => job.skills)
    .find((skill) => skill.id === currentId)
  const groups = overview.jobs
    .map((job) => ({
      jobName: job.jobName,
      cards: job.skills
        .filter((skill) => learned(skill) && skill.id !== currentId)
        .map((skill) => slotCard(skill, overview)),
    }))
    .filter((group) => group.cards.length > 0)
  return {
    title: `欄位 ${slot}・${typeText}`,
    current: currentSkill === undefined ? null : slotCard(currentSkill, overview),
    groups,
    emptyText:
      groups.length > 0
        ? null
        : currentId === null
          ? `還沒有學過${typeText}技能`
          : `沒有其他學過的${typeText}技能`,
  }
}

// 裝上：原本在別格的那一格清空
export const equipSkill = (drafts: SlotDraft[], slot: SlotNumber, skillId: string) =>
  setSlot(
    drafts.map((draft) => (draft.skillId === skillId ? { ...draft, skillId: null } : draft)),
    slot,
    skillId,
  )

// 送出前先用 validateLoadout 檢查，後端會拒絕的就不送
export const slotSave = (
  drafts: SlotDraft[],
  overview: SkillOverviewVo,
): { ok: true; commands: SkillSlotCommand[] } | { ok: false; reasons: string[] } => {
  const reasons = validateLoadout(drafts, overview)
  return reasons.length > 0
    ? { ok: false, reasons }
    : { ok: true, commands: toSlotCommands(drafts) }
}
