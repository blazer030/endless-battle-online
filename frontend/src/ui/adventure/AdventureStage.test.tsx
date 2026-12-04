import { act, render, screen, within } from "@testing-library/react"
import { useEffect, useState } from "react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import type { BattleEvent } from "../../game/battleEvents"
import { applyToStage, initialStageState } from "../../game/stageModel"
import { AdventureStage } from "./AdventureStage"
import {
  AdventureRoundMilliseconds,
  DropFloatIntervalMilliseconds,
  LevelUpMilliseconds,
} from "../../motion/timings"
import { useStageMarks } from "./useStageMarks"
import { attack, encounter, heroSkill, levelUp, reward } from "./testing"

const stage: { play: (events: readonly BattleEvent[]) => void } = { play: () => {} }
const play = (events: readonly BattleEvent[]) => stage.play(events)

// 照冒險頁的接法：事件改舞台狀態，再排出一次性的提示
const Harness = ({ passExpired = false }: { passExpired?: boolean }) => {
  const [state, setState] = useState(initialStageState)
  const { marks, show } = useStageMarks()
  useEffect(() => {
    stage.play = (events) => {
      setState((current) => events.reduce(applyToStage, current))
      show(events)
    }
  })
  return <AdventureStage state={state} marks={marks} passExpired={passExpired} />
}

const renderStage = () => render(<Harness />)

// 舞台上只剩主角：沒有怪物圖也沒有名牌
const monsterShown = () =>
  screen.queryByRole("group") !== null || screen.queryAllByRole("img").length > 1

const damageNumbers = (container: HTMLElement) => container.querySelectorAll(".adventure-damage")

describe("AdventureStage", () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })
  afterEach(() => {
    vi.useRealTimers()
  })

  it("AdventureStage_ShowsTheMonsterNameLevelAndFullHealth_OnEncounter", () => {
    renderStage()

    act(() => play([encounter({ monsterHealthPoints: 40, monsterMaxHealthPoints: 40 })]))

    const plate = screen.getByRole("group", { name: "史萊姆" })
    expect(within(plate).getByText("史萊姆")).toBeInTheDocument()
    expect(within(plate).getByText("Lv 2")).toBeInTheDocument()
    const health = within(plate).getByRole("meter", { name: "史萊姆 HP" })
    expect(health).toHaveAttribute("aria-valuenow", "40")
    expect(health).toHaveAttribute("aria-valuemax", "40")
  })

  // 舞台不看職業與怪物編號：法師遇飛兔、戰士遇史萊姆都是同兩張圖
  it("AdventureStage_UsesTheSamePictures_ForEveryJobAndMonster", () => {
    renderStage()

    act(() => play([encounter({ monsterId: "monster-9", monsterName: "飛兔" })]))
    const firstHero = screen.getByRole("img", { name: "主角" }).getAttribute("src")
    const firstMonster = screen.getByRole("img", { name: "飛兔" }).getAttribute("src")
    act(() => play([encounter({ monsterId: "monster-1", monsterName: "史萊姆" })]))

    expect(firstHero).toBeTruthy()
    expect(firstMonster).toBeTruthy()
    expect(screen.getByRole("img", { name: "主角" })).toHaveAttribute("src", firstHero)
    expect(screen.getByRole("img", { name: "史萊姆" })).toHaveAttribute("src", firstMonster)
  })

  it("AdventureStage_DropsTheHealthBarAndFloatsTheDamage_WhenTheHeroHits", () => {
    renderStage()
    act(() => play([encounter()]))

    act(() => play([attack({ damage: 74, targetHealthPointsAfter: 46 })]))

    expect(screen.getByRole("meter", { name: "史萊姆 HP" })).toHaveAttribute("aria-valuenow", "46")
    expect(screen.getByText("74")).toBeInTheDocument()
    act(() => vi.advanceTimersByTime(AdventureRoundMilliseconds))
    expect(screen.queryByText("74")).not.toBeInTheDocument()
  })

  it("AdventureStage_FloatsTheDamageOverTheHero_WhenTheMonsterHits", () => {
    renderStage()
    act(() => play([encounter()]))

    act(() => play([attack({ attacker: "Monster", damage: 12, targetHealthPointsAfter: 305 })]))

    expect(screen.getByText("12")).toHaveClass("adventure-damage--hero")
  })

  it("AdventureStage_ShowsNoDamageNumber_WhenAnAttackMisses", () => {
    const { container } = renderStage()
    act(() => play([encounter()]))

    act(() => play([attack({ hit: false, damage: 0, targetHealthPointsAfter: 120 })]))
    act(() => play([attack({ attacker: "Monster", hit: false, damage: 0 })]))

    expect(damageNumbers(container)).toHaveLength(0)
  })

  it("AdventureStage_ShowsTheSkillName_WhenTheHeroCastsASkill", () => {
    renderStage()
    act(() => play([encounter()]))

    act(() => play([heroSkill({ skillName: "爆氣" })]))

    expect(screen.getByText("爆氣")).toBeInTheDocument()
  })

  it("AdventureStage_FloatsTheDropsOneAfterAnother", () => {
    renderStage()
    act(() => play([encounter()]))
    const drop = (itemId: string, name: string) => ({ itemId, name, quantity: 1, discarded: false })

    act(() => play([reward({ drops: [drop("item-1", "鐵礦石"), drop("item-2", "毒蜂的針")] })]))

    expect(screen.getByText("鐵礦石")).toBeInTheDocument()
    expect(screen.queryByText("毒蜂的針")).not.toBeInTheDocument()
    act(() => vi.advanceTimersByTime(DropFloatIntervalMilliseconds))
    expect(screen.getByText("毒蜂的針")).toBeInTheDocument()
  })

  it("AdventureStage_ShowsLevelUpOverTheHero_ForAWhile", () => {
    renderStage()
    act(() => play([encounter()]))

    act(() => play([levelUp()]))

    expect(screen.getByText("升級！")).toBeInTheDocument()
    act(() => vi.advanceTimersByTime(LevelUpMilliseconds))
    expect(screen.queryByText("升級！")).not.toBeInTheDocument()
  })

  it("AdventureStage_ShowsNoMonster_BeforeTheFirstEncounter", () => {
    renderStage()

    expect(screen.getByRole("img", { name: "主角" })).toBeInTheDocument()
    expect(monsterShown()).toBe(false)
  })

  it("AdventureStage_ShowsNoMonster_WhenTheAreaPassHasExpired", () => {
    const { rerender } = renderStage()
    act(() => play([encounter()]))

    rerender(<Harness passExpired />)

    expect(monsterShown()).toBe(false)
  })
})
