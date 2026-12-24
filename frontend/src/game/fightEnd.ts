import { AdventureActionMilliseconds } from "../motion/timings"
import type { BattleEvent } from "./battleEvents"

// 一場戰鬥在舞台上演到什麼時候：actionEndsAt 是最後播出的動作演完的時刻；endsAt 是收場的時刻，null 表示還在打
export type FightEnd = { readonly actionEndsAt: number; readonly endsAt: number | null }

export const fighting: FightEnd = { actionEndsAt: 0, endsAt: null }

// 播出一筆事件。打完、逃跑、膠著或住宿就收場；致命一擊跟戰敗同時播出，等那個動作演完
export const playOnFightEnd = (end: FightEnd, event: BattleEvent, now: number): FightEnd => {
  switch (event.type) {
    case "encounter":
      return fighting
    case "attack":
    case "skill":
    case "potion":
      return { ...end, actionEndsAt: now + AdventureActionMilliseconds }
    case "defeat":
    case "escape":
    case "timeout":
    case "rest":
      return { ...end, endsAt: end.endsAt ?? Math.max(now, end.actionEndsAt) }
    default:
      return end
  }
}

// 此刻還沒收場：在場的寵物、打倒主角的怪物還看得到
export const fightShown = ({ endsAt }: FightEnd, now: number) => endsAt === null || now < endsAt
