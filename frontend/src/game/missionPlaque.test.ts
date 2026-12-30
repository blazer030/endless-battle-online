import { describe, expect, test } from "vitest"
import type { MissionProgressEvent } from "./battleEvents"
import {
  emptyPlaque,
  nextExpiry,
  plaqueRows,
  playOnPlaque,
  playTogether,
  replaceMissions,
  type MissionPlaque,
} from "./missionPlaque"
import type { ActiveMission } from "./missions"

const now = new Date("2026-12-27T00:30:00Z")

const kill = (progress: number, count: number, monsterName = "史萊姆") => ({
  monsterId: `monster-${monsterName}`,
  monsterName,
  count,
  progress,
})
const web = (owned: number, quantity: number) => ({
  itemId: "item-web",
  name: "蜘蛛絲",
  quantity,
  owned,
})
const pet = (carried: boolean) => ({
  monsterId: "monster-pet",
  name: "小白",
  carried,
  locked: false,
})
const skill = (met: boolean) => ({ skillId: "skill-1", name: "爆氣", level: 3, met })

const mission = (overrides: Partial<ActiveMission> = {}): ActiveMission => ({
  id: "mission-1",
  title: "新人入門1",
  daily: false,
  kills: [kill(3, 5)],
  deliver: [],
  deliverPet: null,
  requiredSkill: null,
  ready: false,
  expiresAt: null,
  ...overrides,
})

const progressed = (overrides: Partial<MissionProgressEvent> = {}): MissionProgressEvent => ({
  type: "mission",
  atSeconds: 1,
  missionId: "mission-1",
  title: "新人入門1",
  monsterId: "monster-史萊姆",
  monsterName: "史萊姆",
  progress: 4,
  required: 5,
  requiresDelivery: false,
  completed: false,
  skillTooLow: false,
  ...overrides,
})

const showing = (...missions: ActiveMission[]): MissionPlaque =>
  replaceMissions(emptyPlaque, missions, now)
const row = (overrides: Partial<ActiveMission> = {}) =>
  plaqueRows(showing(mission(overrides)), now)[0]

describe("bars", () => {
  test("no active mission has no row", () => {
    expect(plaqueRows(emptyPlaque, now)).toEqual([])
    expect(plaqueRows(showing(), now)).toEqual([])
  })

  // 規格 Example: Progress ratio
  test.each([
    ["kill 3 of 5", { kills: [kill(3, 5)] }, 3, 5],
    ["kill 5 of 5, deliver 2 of 10", { kills: [kill(5, 5)], deliver: [web(2, 10)] }, 7, 15],
    ["deliver 14 of 10", { kills: [], deliver: [web(14, 10)] }, 10, 10],
    ["kill 5 of 5, skill not met", { kills: [kill(5, 5)], requiredSkill: skill(false) }, 5, 6],
    ["pet carried", { kills: [], deliverPet: pet(true) }, 1, 1],
  ])("%s fills the bar by numerator over denominator", (_, overrides, done, total) => {
    const shown = row(overrides)
    expect(shown.ratio).toBeCloseTo(done / total)
    expect(shown.amount).toBe(`${done} / ${total}`)
  })

  test("a locked carried pet gives no progress or completion mark", () => {
    const deliverPet = { ...pet(true), locked: true }
    expect(row({ kills: [], deliverPet })).toMatchObject({
      amount: "0 / 1",
      ratio: 0,
      ready: false,
      stamp: null,
    })
    expect(row({ kills: [kill(5, 5)], deliverPet }).ratio).toBeCloseTo(5 / 6)
  })

  test("nothing to count follows ready", () => {
    expect(row({ kills: [], ready: true }).ratio).toBe(1)
    expect(row({ kills: [], ready: false }).ratio).toBe(0)
  })
})

describe("rows", () => {
  test("a row in progress", () => {
    expect(row()).toMatchObject({
      title: "新人入門1",
      daily: false,
      amount: "3 / 5",
      objective: "擊敗 史萊姆",
      more: 0,
      stamp: null,
    })
  })

  test.each([
    ["kills only", {}, true, "達成"],
    ["a delivery item", { deliver: [web(3, 3)] }, true, "可交"],
    ["a delivery pet", { deliverPet: pet(true) }, true, "可交"],
    ["not ready", { deliver: [web(3, 3)] }, false, null],
  ])("stamp: %s", (_, overrides, ready, stamp) => {
    expect(row({ ...overrides, ready }).stamp).toBe(stamp)
  })

  test("a daily mission with several objectives", () => {
    const shown = row({
      title: "[每日]討伐令",
      daily: true,
      kills: [kill(2, 5), kill(0, 5, "毒蜂")],
      deliver: [web(1, 3)],
    })
    expect(shown).toMatchObject({
      title: "討伐令",
      daily: true,
      amount: "3 / 13",
      objective: "擊敗 史萊姆",
      more: 2,
    })
  })

  // 規格：擊殺、道具、寵物、技能的順序；技能也算一項
  test("the first objective of each kind", () => {
    const rest = { deliverPet: pet(false), requiredSkill: skill(false) }
    expect(row({ kills: [], deliver: [web(0, 1)], ...rest })).toMatchObject({
      objective: "交付 蜘蛛絲",
      more: 2,
    })
    expect(row({ kills: [], ...rest })).toMatchObject({ objective: "交付寵物 小白", more: 1 })
    expect(row({ kills: [], requiredSkill: skill(false) })).toMatchObject({
      objective: "技能 爆氣 Lv3",
      more: 0,
    })
  })
})

describe("following the fights", () => {
  test("a kill advances the mission and bounces when it is played", () => {
    const played = playOnPlaque(showing(mission()), progressed(), now)
    expect(plaqueRows(played, now)[0].amount).toBe("4 / 5")
    expect(played.advances).toBe(1)
    expect(played.flashes).toBe(0)

    // 回應播完時取代：內容一樣，不再彈
    const replaced = replaceMissions(played, [mission({ kills: [kill(4, 5)] })], now)
    expect(plaqueRows(replaced, now)[0].amount).toBe("4 / 5")
    expect(replaced.advances).toBe(1)
  })

  test("a kill already counted is never lowered", () => {
    const played = playOnPlaque(showing(mission({ kills: [kill(5, 5)] })), progressed(), now)
    expect(plaqueRows(played, now)[0].amount).toBe("5 / 5")
    expect(played.advances).toBe(1)
  })

  test("only the target of the event advances", () => {
    const shown = showing(mission({ kills: [kill(0, 5, "毒蜂"), kill(3, 5)] }))
    expect(playOnPlaque(shown, progressed(), now).missions[0].kills).toEqual([
      kill(0, 5, "毒蜂"),
      kill(4, 5),
    ])
  })

  test("the last kill makes the mission ready and flashes", () => {
    const shown = showing(mission({ kills: [kill(4, 5)] }), mission({ id: "mission-2" }))
    const played = playOnPlaque(shown, progressed({ progress: 5, completed: true }), now)
    expect(plaqueRows(played, now)[0]).toMatchObject({ ready: true, ratio: 1, stamp: "達成" })
    expect(played.flashes).toBe(1)
    expect(played.flashed).toEqual(["mission-1"])
  })

  test.each([{ requiresDelivery: true }, { skillTooLow: true }])(
    "full kills with something missing are not ready: %o",
    (missing) => {
      const shown = showing(mission({ kills: [kill(4, 5)], deliver: [web(0, 1)] }))
      const event = progressed({ progress: 5, completed: true, ...missing })
      const played = playOnPlaque(shown, event, now)
      expect(plaqueRows(played, now)[0]).toMatchObject({ ready: false, amount: "5 / 6" })
      expect(played.flashes).toBe(0)
    },
  )

  test("a delivery filled by a replacing response flashes", () => {
    const shown = showing(mission({ kills: [], deliver: [web(2, 3)] }))
    const filled = mission({ kills: [], deliver: [web(3, 3)], ready: true })
    const replaced = replaceMissions(shown, [filled], now)
    expect(plaqueRows(replaced, now)[0].stamp).toBe("可交")
    expect(replaced.flashes).toBe(1)
    expect(replaceMissions(replaced, [filled], now).flashes).toBe(1)
  })

  test("missions turning ready together flash once, with every one of them", () => {
    const kills = [kill(4, 5)]
    const shown = showing(mission({ kills }), mission({ id: "mission-2", kills }))
    const last = progressed({ progress: 5, completed: true })
    const played = playTogether(shown, [last, { ...last, missionId: "mission-2" }], null, now)
    expect(played.advances).toBe(2)
    expect(played.flashes).toBe(1)
    expect(played.flashed).toEqual(["mission-1", "mission-2"])
  })

  test("a mission ready when first shown does not flash", () => {
    const shown = showing(mission({ ready: true }))
    expect(shown.flashes).toBe(0)
    const added = replaceMissions(shown, [mission({ id: "mission-2", ready: true })], now)
    expect(added.flashes).toBe(0)
  })

  test("liberation missions and missions not on the plaque change nothing", () => {
    const shown = showing(mission())
    for (const missionId of ["liberation:central", "mission-9"])
      expect(playOnPlaque(shown, progressed({ missionId, completed: true }), now)).toBe(shown)
  })

  test("a daily mission leaves when it expires", () => {
    const expiresAt = new Date("2026-12-27T01:00:00Z")
    const daily = mission({ id: "daily", daily: true, expiresAt })
    const shown = showing(daily, mission())
    expect(nextExpiry(shown, now)).toEqual(expiresAt)
    expect(plaqueRows(shown, new Date(expiresAt.getTime() - 1))).toHaveLength(2)
    expect(plaqueRows(shown, expiresAt).map(({ id }) => id)).toEqual(["mission-1"])
    expect(nextExpiry(shown, expiresAt)).toBeNull()
    expect(plaqueRows(showing(daily), expiresAt)).toEqual([])
    // 失效後才播到的進度不算在掛牌上
    expect(playOnPlaque(shown, progressed({ missionId: "daily" }), expiresAt)).toBe(shown)
  })
})
