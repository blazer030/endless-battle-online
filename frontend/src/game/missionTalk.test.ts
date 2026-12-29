import { describe, expect, test } from "vitest"
import { makeMission, makeMissionBoard, noSources } from "../test/fixtures"
import {
  dailyEmptyText,
  greetingTalk,
  missionBackLabel,
  missionRows,
  missionTabs,
  type MissionPlace,
} from "./missionTalk"
import type { Mission, MissionDeliver } from "./missions"

const kill = (monsterName: string, count: number, progress = 0) => ({
  monsterId: `monster-${monsterName}`,
  monsterName,
  placeId: 1,
  placeName: "中央平原",
  count,
  progress,
})
const deliver = (name: string, quantity: number, owned = 0): MissionDeliver => ({
  itemId: `item-${name}`,
  name,
  quantity,
  owned,
  category: "Material",
  sources: noSources,
})
const pet = (carried = false) => ({
  monsterId: "monster-pet",
  name: "草原飛兔",
  carried,
  eggPlaces: [],
})
const daily = (id: string, overrides: Partial<Mission> = {}) =>
  makeMission({ id, title: `[每日]${id}`, daily: true, level: 50, ...overrides })
const regular = (id: string, overrides: Partial<Mission> = {}) =>
  makeMission({ id, title: id, ...overrides })

// 規格 missions-screen「Clerk greeting and layers」
describe("greeting", () => {
  const usual = "歡迎來到任務板！\n今天也有不少委託喔。"
  const ready = "辛苦了！\n有委託可以回報了喔。"
  const empty = "佈告欄現在是空的呢……\n有新的委託會貼在這裡喔。"

  test.each([
    [
      "one ready, one not",
      {
        active: [regular("a", { ready: true }), regular("b")],
        available: [regular("c"), regular("d"), daily("e")],
      },
      ready,
    ],
    ["one not ready", { active: [regular("a")] }, empty],
    ["none, one daily completed today", { completed: [daily("a")] }, empty],
    ["one available", { available: [regular("a")] }, usual],
  ])("%s", (_, board, line) => {
    expect(greetingTalk(makeMissionBoard(board))).toEqual({ line, options: [] })
  })

  test("before the board arrives only the first line is spoken", () => {
    expect(greetingTalk(null).line).toBe("歡迎來到任務板！")
  })
})

test.each<[MissionPlace[], string]>([
  [[], "公會前"],
  [[{ kind: "mission", missionId: "a" }], "任務板"],
  [[{ kind: "completed" }], "任務板"],
  [[{ kind: "completed" }, { kind: "mission", missionId: "a" }], "已完成"],
])("the back control says where it leads: %j", (places, label) => {
  expect(missionBackLabel(places)).toBe(label)
})

// 規格 missions-screen「Mission panel」
describe("panel", () => {
  test("a daily mission completed today stays in its place and is not counted", () => {
    const board = makeMissionBoard({
      available: [daily("mission-1"), daily("mission-3", { level: 60 })],
      completed: [daily("mission-2"), regular("mission-9")],
    })

    expect(missionTabs(board)).toEqual([
      { id: "daily", label: "每日", count: 2 },
      { id: "regular", label: "一般", count: null },
    ])
    expect(missionRows(board, "daily").map(({ title, done }) => [title, done])).toEqual([
      ["mission-1", false],
      ["mission-2", true],
      ["mission-3", false],
    ])
  })

  test("before the board arrives the tabs have no count and no rows", () => {
    expect(missionTabs(null).map(({ count }) => count)).toEqual([null, null])
    expect(missionRows(null, "daily")).toEqual([])
  })

  test.each([
    ["kill", { kills: [kill("沼原惡狼", 6)] }, "擊敗 沼原惡狼 ×6", null],
    [
      "kills come before deliveries",
      { kills: [kill("泥蟾", 10)], deliver: [deliver("月光花", 1)] },
      "擊敗 泥蟾 ×10",
      "＋1 項",
    ],
    ["delivery", { kills: [], deliver: [deliver("木材", 1200)] }, "交付 木材 ×1,200", null],
    ["pet", { kills: [], deliverPet: pet() }, "交付寵物 草原飛兔", null],
    [
      "skill",
      {
        kills: [],
        requiredSkill: { skillId: "s", name: "爆氣", level: 3, met: false, learnedLevel: null },
      },
      "技能 爆氣 Lv3",
      null,
    ],
  ])("the first objective and the rest: %s", (_, mission, objective, more) => {
    const [row] = missionRows(makeMissionBoard({ available: [regular("a", mission)] }), "regular")

    expect(row).toMatchObject({ objective, more })
  })

  test("the picture is the one of the first objective", () => {
    const pictures = [
      { kills: [kill("泥蟾", 1)], deliver: [deliver("木材", 1)] },
      { kills: [], deliver: [deliver("木材", 1)] },
      { kills: [], deliverPet: pet() },
    ].map((mission) => {
      const board = makeMissionBoard({ available: [regular("a", mission)] })
      return missionRows(board, "regular")[0].picture
    })

    expect(pictures).toEqual([
      { kind: "monsters", id: "monster-泥蟾" },
      { kind: "items", id: "item-木材", category: "Material" },
      { kind: "monsters", id: "monster-pet" },
    ])
  })

  test("the rewards are tags", () => {
    const rewards = {
      experience: 9500,
      money: 8000,
      items: [{ itemId: "ore", name: "鐵礦石", quantity: 2, category: "Material" as const }],
      skill: { skillId: "s", name: "連擊", level: 1 },
      pet: { monsterId: "m", name: "綠風蜂", level: 5 },
    }
    const tagsOf = (overrides: Partial<Mission>) =>
      missionRows(
        makeMissionBoard({ available: [regular("a", overrides)] }),
        "regular",
      )[0].rewards.map((tag) => (tag.kind === "stat" ? `${tag.name} ${tag.value}` : tag.text))

    expect(tagsOf({ rewards })).toEqual([
      "經驗 9,500",
      "金錢 8,000",
      "鐵礦石 ×2",
      "技能 連擊 Lv1",
      "綠風蜂 寵物 Lv 5",
    ])
    expect(
      tagsOf({ rewards: { ...rewards, money: 0, items: [], skill: null, pet: null } }),
    ).toEqual(["經驗 9,500"])
  })

  test("an empty daily tab says when it opens, or that there is none today", () => {
    expect(dailyEmptyText(makeMissionBoard({ firstDailyLevel: 50 }), 20)).toBe("Lv 50 開放")
    expect(dailyEmptyText(makeMissionBoard({ firstDailyLevel: 50 }), 50)).toBe("今天沒有每日委託")
    expect(dailyEmptyText(makeMissionBoard({ firstDailyLevel: null }), 1)).toBe("今天沒有每日委託")
  })
})
