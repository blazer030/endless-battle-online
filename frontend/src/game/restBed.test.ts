import { describe, expect, it } from "vitest"
import { encounter } from "../ui/adventure/testing"
import type { BattleEvent } from "./battleEvents"
import { bedAtOnce, bedShown, noBed, playOnBed, type RestBed } from "./restBed"

const rest = (defeated: boolean): BattleEvent => ({
  type: "rest",
  atSeconds: 1.5,
  cost: 0,
  experiencePenalty: false,
  waitSeconds: 15,
  defeated,
})

// 依序在各個時刻（毫秒）播事件
const played = (...events: readonly (readonly [number, BattleEvent])[]) =>
  events.reduce<RestBed>((bed, [now, event]) => playOnBed(bed, event, now), noBed)

describe("住宿的床", () => {
  // 規格 adventure-screen「A rest after a won fight」
  it("打贏後住宿：從住宿播出起就是床", () => {
    const bed = played([0, { type: "defeat", atSeconds: 1, loser: "Monster" }], [500, rest(false)])

    expect(bedShown(bed, 499)).toBe(false)
    expect(bedShown(bed, 500)).toBe(true)
    expect(bedShown(bed, 9000)).toBe(true)
  })

  // 規格 adventure-screen「A rest after a defeat」
  it("倒下後住宿：倒下 1825 毫秒後才換成床", () => {
    const bed = played([0, { type: "defeat", atSeconds: 1, loser: "Player" }], [500, rest(true)])

    expect(bedShown(bed, 1000)).toBe(false)
    expect(bedShown(bed, 1824)).toBe(false)
    expect(bedShown(bed, 1825)).toBe(true)
  })

  // 規格 adventure-screen「A rest after an escape waits for the hero to come back」
  it("逃跑後住宿：等主角跑回來轉身，逃跑 2600 毫秒後才換成床", () => {
    const bed = played([0, { type: "escape", atSeconds: 1 }], [500, rest(false)])

    expect(bedShown(bed, 2599)).toBe(false)
    expect(bedShown(bed, 2600)).toBe(true)
    expect(bedShown(played([0, { type: "escape", atSeconds: 1 }], [4000, rest(false)]), 4000)).toBe(
      true,
    )
  })

  // 規格 adventure-screen「A resting hero is shown as a bed」膠著的墨章還在時播出住宿
  it("膠著後住宿：墨章收掉（1400 毫秒）後才換成床，晚播出就從播出起", () => {
    const timeout: BattleEvent = { type: "timeout", atSeconds: 16, rounds: 20, damageDealt: 90 }
    const bed = played([0, timeout], [500, rest(false)])

    expect(bedShown(bed, 1399)).toBe(false)
    expect(bedShown(bed, 1400)).toBe(true)
    expect(played([0, timeout], [3000, rest(false)]).shownFrom).toBe(3000)
  })

  // 規格 adventure-screen「The rest ends」；NPC 也一樣
  it.each<[string, BattleEvent]>([
    ["遭遇", encounter()],
    ["NPC", { type: "npc", atSeconds: 20, monsterId: "npc-1", name: "探險者", message: null }],
  ])("%s播出就收掉床", (_, event) => {
    const bed = playOnBed(played([0, rest(false)]), event, 15_000)

    expect(bedShown(bed, 15_000)).toBe(false)
    expect(bedShown(playOnBed(bed, rest(false), 16_000), 16_000)).toBe(true)
  })

  // 規格 adventure-screen「Resuming into a rest」：立刻是床，不淡入
  it("接回住宿中的舞台：立刻是床", () => {
    const bed = bedAtOnce(8000)

    expect(bedShown(bed, 8000)).toBe(true)
    expect(bed.fadesIn).toBe(false)
    expect(played([0, rest(false)]).fadesIn).toBe(true)
  })
})
