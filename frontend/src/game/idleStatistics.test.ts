import { expect, test } from "vitest"
import { attack, encounter, heroSkill, reward } from "../ui/adventure/testing"
import type { BattleEvent, IntervalEvent, RestEvent } from "./battleEvents"
import { IdleStatistics } from "./idleStatistics"
import { applyToStage, initialStageState } from "./stageModel"

const interval = (atSeconds: number): IntervalEvent => ({
  type: "interval",
  atSeconds,
  waitSeconds: 5,
})
const rest = (atSeconds: number): RestEvent => ({
  type: "rest",
  atSeconds,
  waitSeconds: 10,
  cost: 50,
  experiencePenalty: false,
  defeated: false,
})

const play = (statistics: IdleStatistics, ...events: BattleEvent[]) => {
  let stage = initialStageState
  for (const event of events) {
    statistics.record(event, stage.monsterHp)
    stage = applyToStage(stage, event)
  }
}

const win: BattleEvent[] = [
  encounter(),
  attack({ damage: 200, targetHealthPointsAfter: 0 }),
  { type: "defeat", atSeconds: 4, loser: "Monster" },
  reward({ atSeconds: 4, experience: 20, money: 10 }),
  interval(5),
]

// spectra-scenario: idle-statistics / Complete an encounter
// spectra-scenario: idle-statistics / Complete an encounter / Overkill and interval
test("只用實際扣血與完整週期換算四項指標", () => {
  const statistics = new IdleStatistics()
  play(statistics, ...win.slice(0, -1))
  expect(statistics.rates).toBeNull()
  play(statistics, interval(5))
  expect(statistics.rates).toEqual({
    damagePerSecond: 24,
    experiencePerHour: 7200,
    moneyPerHour: 3600,
    winRate: 1,
  })
})

test("寵物、持續傷害與反射算有效傷害，怪物自耗、打主角和溢傷不算", () => {
  const statistics = new IdleStatistics()
  play(
    statistics,
    encounter(),
    attack({ attacker: "Pet", target: "Monster", damage: 20, targetHealthPointsAfter: 100 }),
    heroSkill({ caster: "Monster", healthPointsCost: 10 }),
    attack({ attacker: "Monster", damage: 100, targetHealthPointsAfter: 217 }),
    heroSkill({ lasting: true, damage: 60, opponent: "Monster", opponentHealthPointsAfter: 30 }),
    heroSkill({ caster: "Monster", heal: 10 }),
    heroSkill({
      triggered: true,
      triggerKind: "Reflected",
      damage: 80,
      opponent: "Monster",
      opponentHealthPointsAfter: 0,
    }),
    attack({ damage: 100, targetHealthPointsAfter: 0 }),
    { type: "defeat", atSeconds: 4, loser: "Monster" },
    interval(5),
  )
  expect(statistics.rates?.damagePerSecond).toBe(24)
})

// spectra-scenario: idle-statistics / Non-combat waits and partial rewards
// spectra-scenario: idle-statistics / Non-combat waits and partial rewards / Wait and timeout
test("遇到 NPC 與單獨住宿只算等待，膠著計入經驗但不算勝場", () => {
  const statistics = new IdleStatistics()
  play(
    statistics,
    { type: "npc", atSeconds: 0, monsterId: "visitor", name: "旅人", message: null },
    interval(0),
    rest(0),
  )
  expect(statistics.rates).toBeNull()
  play(
    statistics,
    encounter(),
    attack({ damage: 40, targetHealthPointsAfter: 80 }),
    { type: "timeout", atSeconds: 10, rounds: 100, damageDealt: 40 },
    reward({ atSeconds: 10, experience: 5 }),
    interval(10),
  )
  expect(statistics.rates).toEqual({
    damagePerSecond: 4,
    experiencePerHour: 600,
    moneyPerHour: 0,
    winRate: 0,
  })
})

test("不同長度的勝敗與逃跑加權計算，戰後住宿只計一次且不扣獎勵", () => {
  const statistics = new IdleStatistics()
  play(
    statistics,
    ...win,
    encounter(),
    { type: "defeat", atSeconds: 2, loser: "Player" },
    rest(2),
    encounter(),
    { type: "escape", atSeconds: 3 },
    interval(3),
  )
  expect(statistics.rates).toEqual({
    damagePerSecond: 12,
    experiencePerHour: 2400,
    moneyPerHour: 1200,
    winRate: 1 / 3,
  })
})

test("換圖捨棄未播完的一場，保留已完成的樣本", () => {
  const statistics = new IdleStatistics()
  play(statistics, ...win, encounter(), attack({ damage: 30, targetHealthPointsAfter: 90 }))
  statistics.discardEncounter()
  play(statistics, rest(0))
  expect(statistics.rates).toEqual({
    damagePerSecond: 24,
    experiencePerHour: 3600,
    moneyPerHour: 1800,
    winRate: 1,
  })
})

test("沒有可用秒數時不產生非有限數字", () => {
  const statistics = new IdleStatistics()
  play(
    statistics,
    encounter(),
    { type: "escape", atSeconds: 0 },
    { type: "interval", atSeconds: 0, waitSeconds: 0 },
  )
  expect(statistics.rates).toEqual({
    damagePerSecond: 0,
    experiencePerHour: 0,
    moneyPerHour: 0,
    winRate: 0,
  })
})
