import { act, renderHook } from "@testing-library/react"
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest"
import type { BattleEvent } from "../../game/battleEvents"
import { simulationRows } from "../../game/simulationLog"
import { SimulationActionMilliseconds } from "../../motion/timings"
import { makeSimulation } from "../../test/simulation"
import { attack, heroSkill } from "../adventure/testing"
import { useSimulationPlayback } from "./useSimulationPlayback"

beforeEach(() => {
  vi.useFakeTimers()
})

afterEach(() => {
  vi.useRealTimers()
})

const wait = (milliseconds: number) =>
  act(async () => {
    await vi.advanceTimersByTimeAsync(milliseconds)
  })

const thorns = (atSeconds: number) =>
  heroSkill({
    atSeconds,
    caster: "Monster",
    opponent: "Player",
    skillId: "skill-60",
    skillName: "荊棘",
    triggered: true,
    triggerKind: "Reflected",
    damage: 9,
  })

// 遭遇、技能、三下（第一、三下之後各被反射一次）、怪物出手；最後一下在技能之後 1 秒
const steps = [
  heroSkill({ skillId: "skill-1", atSeconds: 1 }),
  attack({ skillId: "skill-1", atSeconds: 1.5 }),
  thorns(1.5),
  attack({ skillId: "skill-1", atSeconds: 1.75 }),
  attack({ skillId: "skill-1", atSeconds: 2 }),
  thorns(2),
  attack({ attacker: "Monster", atSeconds: 2.5 }),
]

const play = () => {
  const { events, ...rest } = makeSimulation(steps)
  const rows = simulationRows({ events, ...rest }, (skillId) => skillId)
  const shown: number[] = []
  const jumps: number[] = []
  const marks = {
    show: (batch: readonly BattleEvent[]) =>
      shown.push(...batch.map((event) => events.indexOf(event))),
    jumpTo: (past: readonly BattleEvent[]) => jumps.push(past.length),
  }
  const { result } = renderHook(() => useSimulationPlayback(events, rows, marks))
  return { result, shown, jumps }
}

describe("useSimulationPlayback", () => {
  // 每個事件照順序各播一次：插在連打中間的反射跟著連打播，之後不再另外播
  test("plays every event once and in order", async () => {
    const { result, shown } = play()

    await wait(SimulationActionMilliseconds + 999)
    expect(result.current.current).toBe(1)
    await wait(1)
    expect(shown).toEqual([0, 1, 2, 3, 4, 5])

    for (let step = 0; step < 4; step += 1) await wait(SimulationActionMilliseconds)
    expect(shown).toEqual([0, 1, 2, 3, 4, 5, 6, 7])
    expect(result.current.playing).toBe(false)
  })

  // 跳到插進來的那一列：從它前一個事件的樣子開始，只播它自己
  test("jumps to an interleaved row at its own moment", () => {
    const { result, shown, jumps } = play()
    shown.length = 0

    act(() => result.current.goTo(2))

    expect(jumps.at(-1)).toBe(3)
    expect(shown).toEqual([3])
  })
})
