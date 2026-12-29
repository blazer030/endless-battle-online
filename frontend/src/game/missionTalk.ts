import { formatNumber } from "./format"
import type { ItemCategory } from "./inventory"
import type { ItemTag } from "./itemTags"
import {
  dailyNotes,
  displayTitle,
  pageCounts,
  regularNotes,
  type BoardPage,
  type Mission,
  type MissionBoardVo,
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

type Objective = {
  readonly picture: MissionPicture
  // 做什麼，例如「擊敗 沼原惡狼」
  readonly text: string
  // 要幾個；寵物與技能沒有
  readonly count: string | null
}

// 各項目標，順序同 missions.ts 的 objectiveTexts
const objectivesOf = ({ kills, deliver, deliverPet, requiredSkill }: Mission): Objective[] => [
  ...kills.map(({ monsterId, monsterName, count }): Objective => ({
    picture: { kind: "monsters", id: monsterId },
    text: `擊敗 ${monsterName}`,
    count: times(count),
  })),
  ...deliver.map(({ itemId, name, quantity, category }): Objective => ({
    picture: { kind: "items", id: itemId, category },
    text: `交付 ${name}`,
    count: times(quantity),
  })),
  ...(deliverPet === null
    ? []
    : [
        {
          picture: { kind: "monsters", id: deliverPet.monsterId },
          text: `交付寵物 ${deliverPet.name}`,
          count: null,
        } as const,
      ]),
  ...(requiredSkill === null
    ? []
    : [
        {
          picture: { kind: "skills", id: requiredSkill.skillId },
          text: `技能 ${requiredSkill.name} Lv${requiredSkill.level}`,
          count: null,
        } as const,
      ]),
]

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
  ...(skill === null ? [] : [rewardTag("技能", `${skill.name} Lv${skill.level}`)]),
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
  const [first, ...rest] = objectivesOf(mission)
  return {
    id: mission.id,
    picture: first?.picture ?? null,
    title: displayTitle(mission),
    level: mission.level,
    objective: [first?.text, first?.count].filter(Boolean).join(" "),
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
