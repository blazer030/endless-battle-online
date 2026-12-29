import { formatNumber } from "./format"
import type { ItemCategory } from "./inventory"
import { placeLine, sourceLines, type SourceEntry, type SourceLine } from "./itemSources"
import type { ItemTag } from "./itemTags"
import {
  actionLabel,
  dailyNotes,
  displayTitle,
  MaxActiveMissions,
  pageCounts,
  progressRatio,
  regularNotes,
  resetHours,
  type BoardPage,
  type EggPlace,
  type Mission,
  type MissionBoardVo,
  type MissionDeliver,
  type MissionDeliverPet,
  type MissionKill,
  type MissionRequiredSkill,
  type MissionRequirements,
  type MissionReward,
} from "./missions"

// 任務板的頁面層次、莉瑟說的話與各區塊的資料（規格 missions-screen）；「\n」是對話框裡的換行

// 清單上面的層次，一層疊一層，最後一個是正在看的；空的就是清單。返回一次退一層
export type MissionPlace =
  { readonly kind: "completed" } | { readonly kind: "mission"; readonly missionId: string }

export const missionBackLabel = (places: readonly MissionPlace[]) => {
  if (places.length === 0) return "公會前"
  return places.at(-2)?.kind === "completed" ? "已完成" : "任務板"
}

// close 是說完往下走
export type MissionAction = "close" | "retry" | "leave"

type MissionOption = {
  readonly action: MissionAction
  readonly label: string
  readonly kind?: "primary" | "danger"
}

// 沒有選項時點哪裡都往下
export type MissionTalk = {
  readonly line: string
  readonly result?: { readonly kind: "success" | "failure"; readonly text: string }
  readonly options: readonly MissionOption[]
}

const greetingLine = (board: MissionBoardVo | null) => {
  if (board === null) return "歡迎來到任務板！"
  if (board.active.some(({ ready }) => ready)) return "辛苦了！\n有委託可以回報了喔。"
  if (board.available.length === 0) return "佈告欄現在是空的呢……\n有新的委託會貼在這裡喔。"
  return "歡迎來到任務板！\n今天也有不少委託喔。"
}

// board 還沒讀到是 null
export const greetingTalk = (board: MissionBoardVo | null): MissionTalk => ({
  line: greetingLine(board),
  options: [],
})

// 內容圖的類別與鍵；道具多帶分類，缺圖時用那一類的佔位圖
export type MissionPicture =
  | { readonly kind: "monsters" | "skills"; readonly id: string }
  | { readonly kind: "items"; readonly id: string; readonly category: ItemCategory }

const times = (count: number) => `×${formatNumber(count)}`

type Tone = "plain" | "good" | "bad"

type Objective = {
  readonly picture: MissionPicture
  // 做什麼，例如「擊敗 沼原惡狼」
  readonly text: string
  // 清單上的一行，例如「擊敗 沼原惡狼 ×6」
  readonly summary: string
  // 還沒接時的數量
  readonly count: string
  // 接了之後的進度
  readonly progress: string
  // 手邊小卡上的一行
  readonly short: { readonly text: string; readonly progress: string }
  readonly met: boolean
  // 去哪裡拿；沒有地方可列是 null
  readonly sourceLines: ((expanded: boolean) => readonly SourceLine[]) | null
}

const amounts = (owned: number, needed: number) => {
  const [have, need] = [formatNumber(Math.min(owned, needed)), formatNumber(needed)]
  return {
    count: times(needed),
    progress: `${have} / ${need}`,
    shortProgress: `${have}/${need}`,
    met: owned >= needed,
  }
}

const placeEntry = ({ placeId, placeName }: EggPlace): SourceEntry => ({
  text: placeName,
  // 0 是各地都遇得到，沒有哪一張地圖可以開
  target: placeId === 0 ? null : { kind: "place", placeId, subPlace: null },
})

const killObjective = (kill: MissionKill): Objective => {
  const { shortProgress, ...amount } = amounts(kill.progress, kill.count)
  return {
    picture: { kind: "monsters", id: kill.monsterId },
    text: `擊敗 ${kill.monsterName}`,
    summary: `擊敗 ${kill.monsterName} ${amount.count}`,
    ...amount,
    short: { text: kill.monsterName, progress: shortProgress },
    sourceLines: () => [{ label: "出沒", entries: [placeEntry(kill)] }],
  }
}

const deliverObjective = ({
  itemId,
  name,
  quantity,
  owned,
  category,
  sources,
}: MissionDeliver): Objective => {
  const { shortProgress, ...amount } = amounts(owned, quantity)
  return {
    picture: { kind: "items", id: itemId, category },
    text: `交付 ${name}`,
    summary: `交付 ${name} ${amount.count}`,
    ...amount,
    short: { text: name, progress: shortProgress },
    sourceLines: (expanded) => sourceLines(itemId, sources, expanded),
  }
}

const petObjective = ({ monsterId, name, carried, eggPlaces }: MissionDeliverPet): Objective => {
  const text = `交付寵物 ${name}`
  const progress = carried ? "攜帶中" : "未攜帶"
  return {
    picture: { kind: "monsters", id: monsterId },
    text,
    summary: text,
    count: "寵物",
    progress,
    short: { text: "寵物", progress },
    met: carried,
    sourceLines:
      eggPlaces.length === 0
        ? null
        : (expanded) => [placeLine("寵物蛋", eggPlaces.map(placeEntry), expanded)],
  }
}

const skillLevel = ({ name, level }: { name: string; level: number }) => `${name} Lv${level}`

const learnedText = ({ learnedLevel }: MissionRequiredSkill) =>
  learnedLevel === null ? "未學會" : `目前 Lv${learnedLevel}`

// 目標裡圖、數量與來源都有的三種；順序是擊敗、道具、寵物
const itemObjectives = ({ kills, deliver, deliverPet }: Mission): Objective[] => [
  ...kills.map(killObjective),
  ...deliver.map(deliverObjective),
  ...(deliverPet === null ? [] : [petObjective(deliverPet)]),
]

type Summary = Pick<Objective, "picture" | "summary" | "short" | "met">

const skillSummary = (skill: MissionRequiredSkill): Summary => ({
  picture: { kind: "skills", id: skill.skillId },
  summary: `技能 ${skillLevel(skill)}`,
  short: {
    text: skill.name,
    progress: skill.learnedLevel === null ? "未學會" : `Lv${skill.learnedLevel}/${skill.level}`,
  },
  met: skill.met,
})

// 清單列與手邊小卡用的：技能等級也是一項，排在最後
const summariesOf = (mission: Mission): Summary[] => [
  ...itemObjectives(mission),
  ...(mission.requiredSkill === null ? [] : [skillSummary(mission.requiredSkill)]),
]

const pictureOf = (mission: Mission) => summariesOf(mission)[0]?.picture ?? null

const rewardTag = (name: string, value: string): ItemTag => ({
  kind: "stat",
  name,
  value,
  negative: false,
})

const rewardTags = ({ experience, money, items, skill, pet }: MissionReward): ItemTag[] => [
  rewardTag("經驗", formatNumber(experience)),
  ...(money > 0 ? [rewardTag("金錢", formatNumber(money))] : []),
  ...items.map(({ name, quantity }) => rewardTag(name, times(quantity))),
  ...(skill === null ? [] : [rewardTag("技能", skillLevel(skill))]),
  ...(pet === null ? [] : [rewardTag(pet.name, `寵物 Lv ${pet.level}`)]),
]

export type MissionRow = {
  readonly id: string
  // 內容沒有任何目標時是 null
  readonly picture: MissionPicture | null
  readonly title: string
  readonly level: number
  readonly objective: string
  readonly more: string | null
  readonly rewards: readonly ItemTag[]
  // 今天完成的每日委託
  readonly done: boolean
}

const missionRow = (mission: Mission, done: boolean): MissionRow => {
  const [first, ...rest] = summariesOf(mission)
  return {
    id: mission.id,
    picture: first?.picture ?? null,
    title: displayTitle(mission),
    level: mission.level,
    objective: first?.summary ?? "",
    more: rest.length > 0 ? `＋${rest.length} 項` : null,
    rewards: rewardTags(mission.rewards),
    done,
  }
}

export const missionRows = (board: MissionBoardVo | null, tab: BoardPage): MissionRow[] => {
  if (board === null) return []
  return tab === "daily"
    ? dailyNotes(board).map(({ mission, done }) => missionRow(mission, done))
    : regularNotes(board).map((mission) => missionRow(mission, false))
}

const tabLabels = [
  { id: "daily", label: "每日" },
  { id: "regular", label: "一般" },
] as const

// count 是可接的張數，沒有就不寫
export const missionTabs = (board: MissionBoardVo | null) =>
  tabLabels.map((tab) => ({
    ...tab,
    count: (board === null ? 0 : pageCounts(board)[tab.id]) || null,
  }))

export const dailyEmptyText = ({ firstDailyLevel }: MissionBoardVo, level: number) =>
  firstDailyLevel !== null && level < firstDailyLevel
    ? `Lv ${firstDailyLevel} 開放`
    : "今天沒有每日委託"

export const RegularEmptyText = "沒有可以接的委託"

export const resetText = ({ nextDailyReset }: MissionBoardVo, now: Date) =>
  `${resetHours(nextDailyReset, now)} 小時後重置`

const readyText = (mission: Mission): "可交付" | "達成" =>
  actionLabel(mission) === "交付" ? "可交付" : "達成"

export type HandCard = {
  readonly id: string
  readonly picture: MissionPicture | null
  readonly title: string
  readonly daily: boolean
  readonly ready: boolean
  // 第一個還沒達成的目標與它的進度；全部達成時只有「可交付」或「達成」
  readonly text: string
  readonly progress: string | null
  readonly ratio: number
}

const handCard = (mission: Mission): HandCard => {
  const { ready } = mission
  const next = summariesOf(mission).find(({ met }) => !met)
  return {
    id: mission.id,
    picture: pictureOf(mission),
    title: displayTitle(mission),
    daily: mission.daily,
    ready,
    text: ready ? readyText(mission) : (next?.short.text ?? ""),
    progress: ready ? null : (next?.short.progress ?? null),
    ratio: progressRatio(mission),
  }
}

// 手邊的每一格，空格是 null；還沒讀到時全部是空的
export const handCards = (board: MissionBoardVo | null): (HandCard | null)[] => {
  const cards = board?.active.map(handCard) ?? []
  const empty = Math.max(0, (board?.activeLimit ?? MaxActiveMissions) - cards.length)
  return [...cards, ...Array.from({ length: empty }, () => null)]
}

export type MissionTag = "每日" | "可交付" | "達成" | "完成"

export type RewardValue = { readonly name: string; readonly value: string }
export type RewardGoods = {
  readonly picture: MissionPicture
  readonly name: string
  readonly amount: string
}

const rewardValues = ({ experience, money, skill }: MissionReward): RewardValue[] => [
  { name: "經驗", value: formatNumber(experience) },
  ...(money > 0 ? [{ name: "金錢", value: formatNumber(money) }] : []),
  ...(skill === null ? [] : [{ name: "技能", value: skillLevel(skill) }]),
]

const rewardGoods = ({ items, pet }: Pick<MissionReward, "items" | "pet">): RewardGoods[] => [
  ...items.map(({ itemId, name, quantity, category }): RewardGoods => ({
    picture: { kind: "items", id: itemId, category },
    name,
    amount: times(quantity),
  })),
  ...(pet === null
    ? []
    : [
        {
          picture: { kind: "monsters", id: pet.monsterId } as const,
          name: pet.name,
          amount: `寵物 Lv ${pet.level}`,
        },
      ]),
]

// 等級寫在名稱旁邊，不在這裡
const conditionsOf = ({
  jobName,
  sexName,
  birthName,
  prerequisiteId,
  prerequisiteTitle,
}: MissionRequirements) => [
  ...(jobName === null ? [] : [`限${jobName}`]),
  ...(sexName === null ? [] : [`限${sexName}性`]),
  ...(birthName === null ? [] : [`限${birthName}出身`]),
  ...(prerequisiteId === null ? [] : [`先完成「${prerequisiteTitle ?? prerequisiteId}」`]),
]

export type MissionPageObjective = Pick<Objective, "picture" | "text" | "sourceLines"> & {
  readonly amount: string
  readonly tone: Tone
}

// 底下那一列：可接的、手邊的
export type MissionActions =
  | { readonly kind: "accept"; readonly text: string; readonly full: boolean }
  | { readonly kind: "active"; readonly complete: "交付" | "完成"; readonly ready: boolean }

export type MissionPageView = {
  readonly picture: MissionPicture | null
  readonly title: string
  readonly level: number
  readonly giver: string
  readonly tags: readonly MissionTag[]
  readonly reset: string | null
  readonly conditions: readonly string[]
  // 委託內容；完成的是委託者的話，沒有話就是 null
  readonly story: { readonly title: string; readonly text: string } | null
  readonly objectives: readonly MissionPageObjective[]
  readonly skill: { readonly name: string; readonly amount: string; readonly tone: Tone } | null
  readonly rewards: {
    readonly values: readonly RewardValue[]
    readonly goods: readonly RewardGoods[]
  }
  readonly actions: MissionActions | null
}

type MissionState = "available" | "active" | "completed"

const toneOf = (met: boolean): Tone => (met ? "good" : "bad")

const acceptActions = ({ active, activeLimit }: MissionBoardVo): MissionActions => {
  const full = active.length >= activeLimit
  return {
    kind: "accept",
    text: full ? `手邊已有 ${activeLimit} 張` : `手邊 ${active.length} / ${activeLimit}`,
    full,
  }
}

const actionsOf = (board: MissionBoardVo, mission: Mission, state: MissionState) => {
  switch (state) {
    case "available":
      return acceptActions(board)
    case "active":
      return { kind: "active", complete: actionLabel(mission), ready: mission.ready } as const
    case "completed":
      return null
  }
}

const storyOf = ({ description, completionMessage }: Mission, state: MissionState) => {
  if (state !== "completed") return { title: "委託內容", text: description }
  return completionMessage ? { title: "委託者的話", text: completionMessage } : null
}

const tagsOf = (mission: Mission, state: MissionState): MissionTag[] => [
  ...(mission.daily ? ["每日" as const] : []),
  ...(state === "active" && mission.ready ? [readyText(mission)] : []),
  ...(state === "completed" ? ["完成" as const] : []),
]

const pageObjectives = (mission: Mission, state: MissionState): MissionPageObjective[] => {
  if (state === "completed") return []
  const accepted = state === "active"
  return itemObjectives(mission).map(({ picture, text, sourceLines, count, progress, met }) => ({
    picture,
    text,
    sourceLines,
    amount: accepted ? progress : count,
    tone: accepted ? toneOf(met) : "plain",
  }))
}

export const findMission = (board: MissionBoardVo, missionId: string) => {
  for (const state of ["available", "active", "completed"] as const) {
    const mission = board[state].find(({ id }) => id === missionId)
    if (mission !== undefined) return { mission, state }
  }
  return null
}

// 一張委託的頁面；任務板上已經沒有這張時是 null
export const missionPage = (
  board: MissionBoardVo,
  missionId: string,
  now: Date,
): MissionPageView | null => {
  const found = findMission(board, missionId)
  if (found === null) return null
  const { mission, state } = found
  const { requiredSkill: skill, rewards } = mission
  return {
    picture: pictureOf(mission),
    title: displayTitle(mission),
    level: mission.level,
    giver: `委託者\u3000${mission.giver}`,
    tags: tagsOf(mission, state),
    reset: mission.daily ? resetText(board, now) : null,
    conditions: state === "available" ? conditionsOf(mission.requirements) : [],
    story: storyOf(mission, state),
    objectives: pageObjectives(mission, state),
    skill:
      skill === null || state === "completed"
        ? null
        : { name: skillLevel(skill), amount: learnedText(skill), tone: toneOf(skill.met) },
    rewards: { values: rewardValues(rewards), goods: rewardGoods(rewards) },
    actions: actionsOf(board, mission, state),
  }
}
