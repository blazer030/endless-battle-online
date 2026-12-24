import { describe, expect, it } from "vitest"
import { attack, encounter } from "../ui/adventure/testing"
import type { BattleEvent } from "./battleEvents"
import { petOnStage, petStaying, playOnPetStay } from "./petStay"

const defeat: BattleEvent = { type: "defeat", atSeconds: 1, loser: "Monster" }
const rest: BattleEvent = {
  type: "rest",
  atSeconds: 1,
  cost: 0,
  experiencePenalty: false,
  waitSeconds: 10,
  defeated: false,
}
// 依序在各個時刻（毫秒）播事件
const played = (...events: readonly (readonly [number, BattleEvent])[]) =>
  events.reduce((stay, [now, event]) => playOnPetStay(stay, event, now), petStaying)

// 規格 adventure-screen Battle presentation「The fight ends」
describe("戰鬥結束收掉寵物", () => {
  const endings: [string, BattleEvent][] = [
    ["打倒怪物", defeat],
    ["主角倒下", { type: "defeat", atSeconds: 1, loser: "Player" }],
    ["逃跑", { type: "escape", atSeconds: 1 }],
    ["膠著", { type: "timeout", atSeconds: 1, rounds: 20, damageDealt: 90 }],
    ["住宿", rest],
  ]

  it.each(endings)("%s跟最後一擊同時播出：那一擊演完 500 毫秒才收", (_, ending) => {
    const ended = played([1000, attack({ attacker: "Pet", target: "Monster" })], [1000, ending])

    expect(petOnStage(ended, 1000)).toBe(true)
    expect(petOnStage(ended, 1499)).toBe(true)
    expect(petOnStage(ended, 1500)).toBe(false)
  })

  it.each(endings)("%s時沒有動作在演：立刻收", (_, ending) => {
    const ended = played([1000, attack()], [1600, ending])

    expect(petOnStage(ended, 1599)).toBe(true)
    expect(petOnStage(ended, 1600)).toBe(false)
  })

  it("收掉的時刻不因接著的住宿延後，下一場遭遇重新算", () => {
    const rested = played([1000, attack()], [1000, defeat], [2000, rest])

    expect(petOnStage(rested, 1500)).toBe(false)
    expect(petOnStage(playOnPetStay(rested, encounter(), 12_000), 12_000)).toBe(true)
  })
})
