import {
  BedAfterDefeatMilliseconds,
  EscapeMarchStartMilliseconds,
  StandOffSealMilliseconds,
} from "../motion/timings"
import type { BattleEvent } from "./battleEvents"

// 住宿時取代主角的床：shownFrom 是從什麼時候起顯示，null 表示沒有要顯示；
// heroBusyUntil 是主角倒下、逃跑或膠著演到什麼時候，住宿早一點播出也等它演完
export type RestBed = {
  readonly heroBusyUntil: number
  readonly shownFrom: number | null
  readonly fadesIn: boolean
}

export const noBed: RestBed = { heroBusyUntil: 0, shownFrom: null, fadesIn: true }

// 換地點、進頁面、回到前景時已經在住宿：立刻是床，不淡入
export const bedAtOnce = (now: number): RestBed => ({ ...noBed, shownFrom: now, fadesIn: false })

// 播出一筆事件
export const playOnBed = (bed: RestBed, event: BattleEvent, now: number): RestBed => {
  switch (event.type) {
    case "encounter":
    case "npc":
      return noBed
    case "defeat":
      return event.loser === "Player"
        ? { ...noBed, heroBusyUntil: now + BedAfterDefeatMilliseconds }
        : bed
    case "escape":
      return { ...noBed, heroBusyUntil: now + EscapeMarchStartMilliseconds }
    case "timeout":
      return { ...noBed, heroBusyUntil: now + StandOffSealMilliseconds }
    case "rest":
      return { ...bed, shownFrom: Math.max(now, bed.heroBusyUntil) }
    default:
      return bed
  }
}

// 此刻主角的位置是不是床
export const bedShown = ({ shownFrom }: RestBed, now: number) =>
  shownFrom !== null && now >= shownFrom
