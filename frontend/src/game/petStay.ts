import { AdventureActionMilliseconds } from "../motion/timings"
import type { BattleEvent } from "./battleEvents"

// 寵物在場上待到什麼時候：actionEndsAt 是最後播出的動作演完的時刻；leavesAt 是收掉的時刻，null 表示還在打
export type PetStay = { readonly actionEndsAt: number; readonly leavesAt: number | null }

export const petStaying: PetStay = { actionEndsAt: 0, leavesAt: null }

// 播出一筆事件。打完、逃跑、膠著或住宿就收掉；致命一擊跟戰敗同時播出，等那個動作演完
export const playOnPetStay = (stay: PetStay, event: BattleEvent, now: number): PetStay => {
  switch (event.type) {
    case "encounter":
      return petStaying
    case "attack":
    case "skill":
    case "potion":
      return { ...stay, actionEndsAt: now + AdventureActionMilliseconds }
    case "defeat":
    case "escape":
    case "timeout":
    case "rest":
      return { ...stay, leavesAt: stay.leavesAt ?? Math.max(now, stay.actionEndsAt) }
    default:
      return stay
  }
}

// 此刻寵物還沒收掉；有沒有登場、倒下看 StageState
export const petOnStage = ({ leavesAt }: PetStay, now: number) =>
  leavesAt === null || now < leavesAt
