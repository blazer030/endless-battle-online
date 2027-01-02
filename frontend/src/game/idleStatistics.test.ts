import { expect, test } from "vitest"
import { attack, encounter, heroSkill, reward } from "../ui/adventure/testing"
import type { BattleEvent, IntervalEvent, RestEvent } from "./battleEvents"
import { IdleStatistics } from "./idleStatistics"

const round = (number: number): BattleEvent => ({
  type: "round",
  atSeconds: 0,
  round: number,
  skillCooldowns: [],
})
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
  for (const event of events) statistics.record(event)
}

// 怪物 120 HP：第 1 回合打 80，第 2 回合 200 打倒
const win: BattleEvent[] = [
  encounter(),
  round(1),
  attack({ damage: 80, targetHealthPointsAfter: 40 }),
  round(2),
  attack({ damage: 200, targetHealthPointsAfter: 0 }),
  { type: "defeat", atSeconds: 4, loser: "Monster" },
  reward({ atSeconds: 4, experience: 20, money: 10 }),
  interval(5),
]

// spectra-scenario: idle-statistics / Complete an encounter
// spectra-scenario: idle-statistics / Complete an encounter / Overkill and interval
test("含溢出的傷害除以回合數，收益用完整週期換算", () => {
  const statistics = new IdleStatistics()
  play(statistics, ...win.slice(0, -1))
  expect(statistics.rates).toBeNull()
  play(statistics, interval(5))
  expect(statistics.rates).toEqual({
    damagePerRound: 140,
    experiencePerHour: 7200,
    moneyPerHour: 3600,
    winRate: 1,
  })
})

// spectra-scenario: idle-statistics / Complete an encounter / Hits after the monster has fallen
test("怪物倒下後同一招剩下的幾下照算", () => {
  const statistics = new IdleStatistics()
  const hit = attack({ skillId: "skill-1", damage: 200, targetHealthPointsAfter: 0 })
  play(
    statistics,
    encounter(),
    round(1),
    hit,
    hit,
    hit,
    { type: "defeat", atSeconds: 1, loser: "Monster" },
    interval(1),
  )
  expect(statistics.rates?.damagePerRound).toBe(600)
})

// spectra-scenario: idle-statistics / Complete an encounter / Fights of different lengths
test("長短不同的場次先合計再除", () => {
  const statistics = new IdleStatistics()
  play(
    statistics,
    encounter(),
    round(1),
    attack({ damage: 300, targetHealthPointsAfter: 0 }),
    { type: "defeat", atSeconds: 1, loser: "Monster" },
    interval(1),
    encounter(),
    ...[1, 2, 3].flatMap((number) => [round(number), attack({ damage: 100 })]),
    { type: "defeat", atSeconds: 3, loser: "Monster" },
    interval(3),
  )
  expect(statistics.rates?.damagePerRound).toBe(150)
})

// 第 2 回合一開始就逃跑，還沒打出傷害
test("沒打出傷害的回合也算一回合", () => {
  const statistics = new IdleStatistics()
  play(
    statistics,
    encounter(),
    round(1),
    attack({ damage: 80, targetHealthPointsAfter: 40 }),
    round(2),
    { type: "escape", atSeconds: 2 },
    interval(2),
  )
  expect(statistics.rates?.damagePerRound).toBe(40)
})

test("寵物、持續傷害與反射都算傷害，怪物自耗和打主角、寵物的不算", () => {
  const statistics = new IdleStatistics()
  play(
    statistics,
    encounter(),
    round(1),
    attack({ attacker: "Pet", target: "Monster", damage: 20, targetHealthPointsAfter: 100 }),
    heroSkill({ caster: "Monster", healthPointsCost: 10 }),
    attack({ attacker: "Monster", damage: 100, targetHealthPointsAfter: 217 }),
    attack({ attacker: "Monster", target: "Pet", damage: 100 }),
    heroSkill({
      caster: "Monster",
      damage: 70,
      opponent: "Player",
      opponentHealthPointsAfter: 147,
    }),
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
  expect(statistics.rates?.damagePerRound).toBe(260)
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
    round(1),
    attack({ damage: 40, targetHealthPointsAfter: 80 }),
    ...Array.from({ length: 39 }, (_, index) => round(index + 2)),
    { type: "timeout", atSeconds: 10, rounds: 40, damageDealt: 40 },
    reward({ atSeconds: 10, experience: 5 }),
    interval(10),
  )
  expect(statistics.rates).toEqual({
    damagePerRound: 1,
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
    round(1),
    attack({ damage: 40, targetHealthPointsAfter: 80 }),
    { type: "defeat", atSeconds: 2, loser: "Player" },
    rest(2),
    encounter(),
    round(1),
    attack({ damage: 80, targetHealthPointsAfter: 40 }),
    { type: "escape", atSeconds: 3 },
    interval(3),
  )
  expect(statistics.rates).toEqual({
    damagePerRound: 100,
    experiencePerHour: 2400,
    moneyPerHour: 1200,
    winRate: 1 / 3,
  })
})

test("換圖捨棄未播完的一場，保留已完成的樣本", () => {
  const statistics = new IdleStatistics()
  play(statistics, ...win, encounter(), round(1), attack({ damage: 30 }))
  statistics.discardEncounter()
  play(statistics, rest(0))
  expect(statistics.rates).toEqual({
    damagePerRound: 140,
    experiencePerHour: 3600,
    moneyPerHour: 1800,
    winRate: 1,
  })
})

test("沒有回合與可用秒數時不產生非有限數字", () => {
  const statistics = new IdleStatistics()
  play(
    statistics,
    encounter(),
    attack(),
    { type: "escape", atSeconds: 0 },
    { type: "interval", atSeconds: 0, waitSeconds: 0 },
  )
  expect(statistics.rates).toEqual({
    damagePerRound: 0,
    experiencePerHour: 0,
    moneyPerHour: 0,
    winRate: 0,
  })
})
