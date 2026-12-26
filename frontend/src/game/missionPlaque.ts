import type { MissionProgressEvent } from "./battleEvents"
import { formatNumber } from "./format"
import {
  displayTitle,
  missionStamp,
  objectiveTexts,
  progressCounts,
  progressRatio,
  type ActiveMission,
  type MissionStamp,
} from "./missions"

// 冒險頁右上的任務掛牌：現在顯示的手邊委託。
// advances 每推進一次加一（彈一下、飄 +1）；flashes 每次有委託變成可回報加一（閃金框），flashed 是那次的委託
export type MissionPlaque = {
  readonly missions: readonly ActiveMission[]
  readonly advances: number
  readonly flashes: number
  readonly flashed: readonly string[]
}

export const emptyPlaque: MissionPlaque = { missions: [], advances: 0, flashes: 0, flashed: [] }

// 每日任務到期就不算在掛牌上
const isCurrent = ({ expiresAt }: ActiveMission, now: Date) =>
  expiresAt === null || now.getTime() < expiresAt.getTime()

// 換上新的委託現況；原本就在牌上、從不可回報變成可回報的才閃
export const replaceMissions = (
  plaque: MissionPlaque,
  missions: readonly ActiveMission[],
  now: Date,
): MissionPlaque => {
  const waiting = new Set(
    plaque.missions
      .filter((mission) => isCurrent(mission, now) && !mission.ready)
      .map(({ id }) => id),
  )
  const flashed = missions.filter(({ id, ready }) => ready && waiting.has(id)).map(({ id }) => id)
  return flashed.length === 0
    ? { ...plaque, missions }
    : { ...plaque, missions, flashes: plaque.flashes + 1, flashed }
}

// 還有其他目標、要交付或技能等級不足的任務，擊殺滿了不算達成
const missionAchieved = (event: MissionProgressEvent) =>
  event.completed && !event.requiresDelivery && !event.skillTooLow

// 播到任務進度：設成事件的絕對值、只增不減（顯示的委託可能已經含這次擊殺）。
// 解放任務與不在牌上的任務不變
export const playOnPlaque = (
  plaque: MissionPlaque,
  event: MissionProgressEvent,
  now: Date,
): MissionPlaque => {
  if (!plaque.missions.some((mission) => mission.id === event.missionId && isCurrent(mission, now)))
    return plaque
  const missions = plaque.missions.map((mission) =>
    mission.id !== event.missionId
      ? mission
      : {
          ...mission,
          kills: mission.kills.map((kill) =>
            kill.monsterId === event.monsterId
              ? { ...kill, progress: Math.max(kill.progress, event.progress) }
              : kill,
          ),
          ready: mission.ready || missionAchieved(event),
        },
  )
  return { ...replaceMissions(plaque, missions, now), advances: plaque.advances + 1 }
}

// 同一刻播到的事件，與播完要換上的現況（還沒輪到是 null）：一起變成可回報的只閃一次、全部都算
export const playTogether = (
  plaque: MissionPlaque,
  events: readonly MissionProgressEvent[],
  settled: readonly ActiveMission[] | null,
  now: Date,
): MissionPlaque => {
  const flashed: string[] = []
  let current = plaque
  const change = (next: MissionPlaque) => {
    if (next.flashes !== current.flashes) flashed.push(...next.flashed)
    current = next
  }
  for (const event of events) change(playOnPlaque(current, event, now))
  if (settled !== null) change(replaceMissions(current, settled, now))
  return flashed.length === 0 ? current : { ...current, flashes: plaque.flashes + 1, flashed }
}

// 牌上最早到期的時刻；沒有還沒到期的每日任務是 null
export const nextExpiry = (plaque: MissionPlaque, now: Date): Date | null => {
  const times = plaque.missions
    .filter((mission) => isCurrent(mission, now))
    .flatMap(({ expiresAt }) => (expiresAt === null ? [] : [expiresAt.getTime()]))
  return times.length === 0 ? null : new Date(Math.min(...times))
}

// 牌上的一條細條與清單的一列；amount 是比例的分子與分母，more 是第一項以外還有幾項目標
export type PlaqueRow = {
  readonly id: string
  readonly title: string
  readonly daily: boolean
  readonly ready: boolean
  readonly ratio: number
  readonly amount: string
  readonly objective: string | null
  readonly more: number
  readonly stamp: MissionStamp | null
}

export const plaqueRows = (plaque: MissionPlaque, now: Date): PlaqueRow[] =>
  plaque.missions
    .filter((mission) => isCurrent(mission, now))
    .map((mission) => {
      const { done, total } = progressCounts(mission)
      const objectives = objectiveTexts(mission)
      return {
        id: mission.id,
        title: displayTitle(mission),
        daily: mission.daily,
        ready: mission.ready,
        ratio: progressRatio(mission),
        amount: `${formatNumber(done)} / ${formatNumber(total)}`,
        objective: objectives[0] ?? null,
        more: Math.max(0, objectives.length - 1),
        stamp: missionStamp(mission),
      }
    })
