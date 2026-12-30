import type { LevelUpReport } from "./battleEvents"
import type { CharacterVo } from "./character"
import type { ItemSources } from "./forge"
import type { ItemCategory } from "./inventory"
import { facilitySignCenter } from "./town"

// 任務板與任務完成的資料（來自 /api/missions），由 api/missionData.ts 轉換
export type MissionKill = {
  readonly monsterId: string
  readonly monsterName: string
  readonly placeId: number
  readonly placeName: string
  readonly count: number
  readonly progress: number
}

// owned 是背包裡可交付的數量；sources 是去哪裡拿
export type MissionDeliver = {
  readonly itemId: string
  readonly name: string
  readonly quantity: number
  readonly owned: number
  readonly category: ItemCategory
  readonly sources: ItemSources
}

// 各條件為 null 表示不限；jobName、sexName、birthName 是條件的顯示名稱
export type MissionRequirements = {
  readonly jobId: string | null
  readonly sex: number | null
  readonly birth: number | null
  readonly prerequisiteId: string | null
  readonly prerequisiteTitle: string | null
  readonly jobName: string | null
  readonly sexName: string | null
  readonly birthName: string | null
}

export type MissionRewardItem = {
  readonly itemId: string
  readonly name: string
  readonly quantity: number
  readonly category: ItemCategory
}
export type MissionRewardSkill = {
  readonly skillId: string
  readonly name: string
  readonly level: number
}
export type MissionRewardPet = {
  readonly monsterId: string
  readonly name: string
  readonly level: number
}

export type MissionReward = {
  readonly experience: number
  readonly money: number
  readonly items: readonly MissionRewardItem[]
  readonly skill: MissionRewardSkill | null
  readonly pet: MissionRewardPet | null
}

// carried 表示指定的寵物正跟在身邊
export type MissionPet = {
  readonly monsterId: string
  readonly name: string
  readonly carried: boolean
  readonly locked: boolean
}

export type EggPlace = { readonly placeId: number; readonly placeName: string }

// eggPlaces 是哪些地點的寵物蛋孵得出這一種
export type MissionDeliverPet = MissionPet & { readonly eggPlaces: readonly EggPlace[] }

// learnedLevel 是目前已學等級，沒學過為 null
export type MissionRequiredSkill = {
  readonly skillId: string
  readonly name: string
  readonly level: number
  readonly met: boolean
  readonly learnedLevel: number | null
}

// expiresAt 是每日任務的期限，一般任務為 null；completionMessage 只有已完成且內容有寫時有值
export type Mission = {
  readonly id: string
  readonly giver: string
  readonly title: string
  readonly description: string
  readonly level: number
  readonly placeId: number | null
  readonly placeName: string | null
  readonly daily: boolean
  readonly kills: readonly MissionKill[]
  readonly deliver: readonly MissionDeliver[]
  readonly requirements: MissionRequirements
  readonly rewards: MissionReward
  readonly ready: boolean
  readonly expiresAt: Date | null
  readonly deliverPet: MissionDeliverPet | null
  readonly requiredSkill: MissionRequiredSkill | null
  readonly completionMessage: string | null
}

// 算進度、寫目標與蓋章要用的部分；任務板的委託與冒險結算帶的手邊委託都能傳
export type MissionObjectives = {
  readonly kills: readonly Pick<MissionKill, "monsterName" | "count" | "progress">[]
  readonly deliver: readonly Pick<MissionDeliver, "name" | "quantity" | "owned">[]
  readonly deliverPet: Pick<MissionPet, "name" | "carried" | "locked"> | null
  readonly requiredSkill: Pick<MissionRequiredSkill, "name" | "level" | "met"> | null
  readonly ready: boolean
}

// 冒險結算帶的手邊委託；expiresAt 是每日任務的期限
export type ActiveMission = {
  readonly id: string
  readonly title: string
  readonly daily: boolean
  readonly kills: readonly Pick<MissionKill, "monsterId" | "monsterName" | "count" | "progress">[]
  readonly deliver: readonly Pick<MissionDeliver, "itemId" | "name" | "quantity" | "owned">[]
  readonly deliverPet: MissionPet | null
  readonly requiredSkill: Omit<MissionRequiredSkill, "learnedLevel"> | null
  readonly ready: boolean
  readonly expiresAt: Date | null
}

// firstDailyLevel 是內容裡每日任務的最低等級，沒有每日任務為 null
type MissionBoardVoParams = {
  available: readonly Mission[]
  active: readonly Mission[]
  completed: readonly Mission[]
  activeLimit: number
  nextDailyReset: Date
  firstDailyLevel: number | null
}

export class MissionBoardVo {
  readonly available: readonly Mission[]
  readonly active: readonly Mission[]
  readonly completed: readonly Mission[]
  readonly activeLimit: number
  readonly nextDailyReset: Date
  readonly firstDailyLevel: number | null

  private constructor(params: MissionBoardVoParams) {
    this.available = params.available
    this.active = params.active
    this.completed = params.completed
    this.activeLimit = params.activeLimit
    this.nextDailyReset = params.nextDailyReset
    this.firstDailyLevel = params.firstDailyLevel
  }

  static create(params: MissionBoardVoParams): MissionBoardVo {
    return new MissionBoardVo(params)
  }
}

// experience、money、items、skill、pet 是這次的報酬；skillGranted 為 false 表示沒有技能獎勵或已會該技能；character 已含獎勵
type MissionCompletionVoParams = {
  board: MissionBoardVo
  character: CharacterVo
  completionMessage: string
  experience: number
  money: number
  items: readonly MissionRewardItem[]
  skill: MissionRewardSkill | null
  skillGranted: boolean
  levelsGained: number
  pet: MissionRewardPet | null
  levelUp: LevelUpReport | null
}

export class MissionCompletionVo {
  readonly board: MissionBoardVo
  readonly character: CharacterVo
  readonly completionMessage: string
  readonly experience: number
  readonly money: number
  readonly items: readonly MissionRewardItem[]
  readonly skill: MissionRewardSkill | null
  readonly skillGranted: boolean
  readonly levelsGained: number
  readonly pet: MissionRewardPet | null
  // 獎勵沒有升級時為 null
  readonly levelUp: LevelUpReport | null

  private constructor(params: MissionCompletionVoParams) {
    this.board = params.board
    this.character = params.character
    this.completionMessage = params.completionMessage
    this.experience = params.experience
    this.money = params.money
    this.items = params.items
    this.skill = params.skill
    this.skillGranted = params.skillGranted
    this.levelsGained = params.levelsGained
    this.pet = params.pet
    this.levelUp = params.levelUp
  }

  static create(params: MissionCompletionVoParams): MissionCompletionVo {
    return new MissionCompletionVo(params)
  }
}

// 手邊上限以伺服器回傳的 activeLimit 為準；這個只在任務板讀到之前畫空位用
export const MaxActiveMissions = 3

// 城鎮任務板名牌的紅點：有可交付的進行中委託，或手上未滿時有每日委託可接
export const needsAttention = (board: MissionBoardVo) =>
  board.active.some((mission) => mission.ready) ||
  (board.active.length < board.activeLimit && board.available.some((mission) => mission.daily))

const clampRatio = (value: number) => Math.min(Math.max(value, 0), 1)

export const canDeliverPet = (pet: Pick<MissionPet, "carried" | "locked">) =>
  pet.carried && !pet.locked

// 擊殺、交付、寵物與技能合計，全部都滿才會相等（同後端的 Ready）
export const progressCounts = (mission: MissionObjectives) => {
  const conditions = [
    ...(mission.deliverPet === null ? [] : [canDeliverPet(mission.deliverPet)]),
    ...(mission.requiredSkill === null ? [] : [mission.requiredSkill.met]),
  ]
  return {
    done:
      mission.kills.reduce((sum, kill) => sum + Math.min(kill.progress, kill.count), 0) +
      mission.deliver.reduce((sum, item) => sum + Math.min(item.owned, item.quantity), 0) +
      conditions.filter(Boolean).length,
    total:
      mission.kills.reduce((sum, kill) => sum + kill.count, 0) +
      mission.deliver.reduce((sum, item) => sum + item.quantity, 0) +
      conditions.length,
  }
}

export const progressRatio = (mission: MissionObjectives): number => {
  const { done, total } = progressCounts(mission)
  if (total === 0) return mission.ready ? 1 : 0
  return clampRatio(done / total)
}

export const actionLabel = (
  mission: Pick<MissionObjectives, "deliver" | "deliverPet">,
): "交付" | "完成" => (mission.deliver.length > 0 || mission.deliverPet !== null ? "交付" : "完成")

// ── 任務板 ──

// 名稱開頭的「[每日]」在畫面上拿掉（標籤已經寫了每日）
export const displayTitle = (mission: Pick<Mission, "title">) =>
  mission.title.replace(/^\[每日\]/, "")

// mission-N 的 N 就是內容順序；不是這種 id 的照原本順序
const contentOrder = (id: string) => {
  const match = /^mission-(\d+)$/.exec(id)
  return match === null ? Number.MAX_SAFE_INTEGER : Number(match[1])
}

export type BoardNote = { readonly mission: Mission; readonly done: boolean }

// 每日頁：可接的與今天完成的每日委託，依等級、再依內容順序（完成的留在原位）
export const dailyNotes = (board: MissionBoardVo): BoardNote[] =>
  [
    ...board.available
      .filter((mission) => mission.daily)
      .map((mission) => ({ mission, done: false })),
    ...board.completed
      .filter((mission) => mission.daily)
      .map((mission) => ({ mission, done: true })),
  ]
    .map((note, index) => ({ note, index }))
    .sort(
      (left, right) =>
        left.note.mission.level - right.note.mission.level ||
        contentOrder(left.note.mission.id) - contentOrder(right.note.mission.id) ||
        left.index - right.index,
    )
    .map(({ note }) => note)

export const regularNotes = (board: MissionBoardVo) =>
  board.available.filter((mission) => !mission.daily)

// 完成過的一般委託（API 已是新到舊）
export const completedRegular = (board: MissionBoardVo) =>
  board.completed.filter((mission) => !mission.daily)

export type BoardPage = "daily" | "regular"

// 每日頁有單子（可接或今天完成）就停每日頁，否則停一般頁
export const openingPage = (board: MissionBoardVo): BoardPage =>
  dailyNotes(board).length > 0 ? "daily" : "regular"

// 標在分頁上的張數：可接的委託
export const pageCounts = (board: MissionBoardVo): Record<BoardPage, number> => ({
  daily: board.available.filter((mission) => mission.daily).length,
  regular: regularNotes(board).length,
})

const MillisecondsPerHour = 60 * 60 * 1000

// 「N 小時後重置」：無條件進位到小時，最少 1
export const resetHours = (nextReset: Date, now: Date) =>
  Math.max(1, Math.ceil((nextReset.getTime() - now.getTime()) / MillisecondsPerHour))

const killText = (kill: MissionObjectives["kills"][number]) => `擊敗 ${kill.monsterName}`
const deliverText = (item: MissionObjectives["deliver"][number]) => `交付 ${item.name}`
const petText = (pet: NonNullable<MissionObjectives["deliverPet"]>) => `交付寵物 ${pet.name}`
const skillText = (skill: NonNullable<MissionObjectives["requiredSkill"]>) =>
  `技能 ${skill.name} Lv${skill.level}`

// 各項目標的文字
export const objectiveTexts = (mission: MissionObjectives): string[] => [
  ...mission.kills.map(killText),
  ...mission.deliver.map(deliverText),
  ...(mission.deliverPet === null ? [] : [petText(mission.deliverPet)]),
  ...(mission.requiredSkill === null ? [] : [skillText(mission.requiredSkill)]),
]

export type MissionStamp = "可交" | "達成"

// 可以回報才蓋章，要交付的蓋「可交」
export const missionStamp = (
  mission: Pick<MissionObjectives, "deliver" | "deliverPet" | "ready">,
): MissionStamp | null =>
  mission.ready ? (actionLabel(mission) === "交付" ? "可交" : "達成") : null

// 展開圓心＝公會前「任務板」名牌中心
export const missionsRevealOrigin = (stageHeight: number) => {
  const center = facilitySignCenter("missions", stageHeight)
  return { x: Math.round(center.x), y: Math.round(center.y) }
}
