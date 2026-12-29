import { describe, expect, test } from "vitest"
import { makeMission, makeMissionBoard, noSources } from "../test/fixtures"
import {
  handCards,
  missionPage,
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

const skill = (learnedLevel: number | null, level = 3) => ({
  skillId: "skill-1",
  name: "爆氣",
  level,
  met: learnedLevel !== null && learnedLevel >= level,
  learnedLevel,
})
const ready = { ready: true }

// 規格 missions-screen「Missions in hand cards」
describe("cards", () => {
  const cardOf = (overrides: Partial<Mission>) =>
    handCards(makeMissionBoard({ active: [regular("a", { kills: [], ...overrides })] }))[0]!

  test.each<[string, Partial<Mission>, [string, string | null], boolean]>([
    [
      "the first unmet kill",
      { kills: [kill("泥蟾", 10, 4)], deliver: [deliver("月光花", 1)] },
      ["泥蟾", "4/10"],
      false,
    ],
    [
      "the delivery once the kills are full",
      { kills: [kill("泥蟾", 10, 10)], deliver: [deliver("月光花", 1)] },
      ["月光花", "0/1"],
      false,
    ],
    [
      "ready with a delivery",
      { kills: [kill("泥蟾", 10, 10)], deliver: [deliver("月光花", 1, 1)], ...ready },
      ["可交付", null],
      true,
    ],
    ["ready", { kills: [kill("泥蟾", 10, 10)], ...ready }, ["達成", null], true],
    ["ready with a pet", { deliverPet: pet(true), ...ready }, ["可交付", null], true],
    ["a pet not carried", { deliverPet: pet() }, ["寵物", "未攜帶"], false],
    [
      "only the skill is missing",
      { kills: [kill("泥蟾", 10, 10)], requiredSkill: skill(2) },
      ["爆氣", "Lv2/3"],
      false,
    ],
    ["a skill not learned", { requiredSkill: skill(null) }, ["爆氣", "未學會"], false],
  ])("%s", (_, mission, [text, progress], isReady) => {
    expect(cardOf(mission)).toMatchObject({ text, progress, ready: isReady })
  })

  test("the title has no prefix, and the bar counts every objective", () => {
    const card = cardOf({
      title: "[每日]巡邏",
      daily: true,
      kills: [kill("泥蟾", 7, 9)],
      deliver: [deliver("月光花", 1)],
      deliverPet: pet(true),
      requiredSkill: skill(2),
    })

    expect(card).toMatchObject({ title: "巡邏", daily: true, ratio: 0.8 })
  })

  test("the rest of the limit is empty, three while the board has not arrived", () => {
    const board = makeMissionBoard({ active: [regular("a"), regular("b")], activeLimit: 3 })

    expect(handCards(board).map((card) => card?.title ?? null)).toEqual(["a", "b", null])
    expect(handCards(null)).toEqual([null, null, null])
  })
})

// 規格 missions-screen「Mission page」
describe("page", () => {
  const now = new Date("2026-10-22T19:50:00Z")
  const nextDailyReset = new Date("2026-10-23T01:00:00Z")
  const pageOf = (mission: Mission, others: Parameters<typeof makeMissionBoard>[0]) =>
    missionPage(makeMissionBoard({ nextDailyReset, ...others }), mission.id, now)!

  test("an available mission lists its conditions and what it asks for", () => {
    const mission = regular("a", {
      giver: "退役的老戰士",
      level: 30,
      kills: [kill("白沙蟹", 5)],
      deliver: [deliver("木材", 3, 3)],
      deliverPet: pet(true),
      requiredSkill: skill(null),
      requirements: {
        jobId: "job-6",
        sex: 1,
        birth: 1,
        prerequisiteId: "b",
        prerequisiteTitle: "收集木材",
        jobName: "戰士",
        sexName: "男",
        birthName: "中央大陸",
      },
    })
    const page = pageOf(mission, { available: [mission], active: [regular("x"), regular("y")] })

    expect(page).toMatchObject({
      title: "a",
      level: 30,
      giver: "委託者　退役的老戰士",
      tags: [],
      reset: null,
      conditions: ["限戰士", "限男性", "限中央大陸出身", "先完成「收集木材」"],
      skill: { name: "爆氣 Lv3", amount: "未學會", tone: "bad" },
      actions: { kind: "accept", text: "手邊 2 / 3", full: false },
    })
    expect(page.objectives.map(({ text, amount, tone }) => [text, amount, tone])).toEqual([
      ["擊敗 白沙蟹", "×5", "plain"],
      ["交付 木材", "×3", "plain"],
      ["交付寵物 草原飛兔", "寵物", "plain"],
    ])
  })

  test("a full hand cannot take another one", () => {
    const mission = regular("a")
    const active = [regular("x"), regular("y"), regular("z")]

    expect(pageOf(mission, { available: [mission], active }).actions).toEqual({
      kind: "accept",
      text: "手邊已有 3 張",
      full: true,
    })
  })

  test("an active mission shows its progress and no condition", () => {
    const mission = regular("a", {
      kills: [kill("泥蟾", 10, 4)],
      deliver: [deliver("月光花", 1, 5)],
      deliverPet: pet(),
      requiredSkill: skill(3),
      requirements: { ...makeMission().requirements, jobName: "戰士" },
    })
    const page = pageOf(mission, { active: [mission] })

    expect(page.objectives.map(({ amount, tone }) => [amount, tone])).toEqual([
      ["4 / 10", "bad"],
      ["1 / 1", "good"],
      ["未攜帶", "bad"],
    ])
    expect(page).toMatchObject({
      conditions: [],
      skill: { amount: "目前 Lv3", tone: "good" },
      actions: { kind: "active", complete: "交付", ready: false },
    })
  })

  test("a ready daily mission carries both tags and its reset", () => {
    const mission = daily("a", { kills: [kill("泥蟾", 1, 1)], ready: true })
    const page = pageOf(mission, { active: [mission] })

    expect(page.tags).toEqual(["每日", "達成"])
    expect(page.reset).toBe("6 小時後重置")
    expect(page.actions).toEqual({ kind: "active", complete: "完成", ready: true })
  })

  test("the completed view has the words of the giver and the rewards only", () => {
    const mission = daily("a", {
      completionMessage: "做得很好！",
      requiredSkill: skill(2),
      rewards: {
        experience: 5700,
        money: 500,
        items: [{ itemId: "ore", name: "鐵礦石", quantity: 2, category: "Material" }],
        skill: { skillId: "s", name: "連擊", level: 1 },
        pet: { monsterId: "m", name: "綠風蜂", level: 1 },
      },
    })
    const page = pageOf(mission, { completed: [mission] })

    expect(page).toMatchObject({
      tags: ["每日", "完成"],
      reset: "6 小時後重置",
      story: { title: "委託者的話", text: "做得很好！" },
      objectives: [],
      skill: null,
      actions: null,
      rewards: {
        values: [
          { name: "經驗", value: "5,700" },
          { name: "金錢", value: "500" },
          { name: "技能", value: "連擊 Lv1" },
        ],
        goods: [
          { picture: { kind: "items", id: "ore" }, name: "鐵礦石", amount: "×2" },
          { picture: { kind: "monsters", id: "m" }, name: "綠風蜂", amount: "寵物 Lv 1" },
        ],
      },
    })
  })

  test("a completed mission without words of the giver has no such part", () => {
    const mission = regular("a")

    expect(pageOf(mission, { completed: [mission] }).story).toBeNull()
    expect(pageOf(mission, { available: [mission] }).story).toEqual({
      title: "委託內容",
      text: mission.description,
    })
  })

  test("a mission that is no longer on the board has no page", () => {
    expect(missionPage(makeMissionBoard(), "gone", now)).toBeNull()
  })
})

// 規格 missions-screen「Where objectives come from」
describe("where objectives come from", () => {
  const linesOf = (overrides: Partial<Mission>, expanded = false) => {
    const mission = regular("a", { kills: [], ...overrides })
    const page = missionPage(makeMissionBoard({ available: [mission] }), "a", new Date())!
    return page.objectives[0].sourceLines?.(expanded) ?? null
  }
  const place = (placeId: number) => ({ placeId, placeName: `地點${placeId}` })
  const target = (placeId: number) => ({ kind: "place", placeId, subPlace: null })

  test("a kill target leads to its place", () => {
    expect(linesOf({ kills: [kill("泥蟾", 1)] })).toEqual([
      { label: "出沒", entries: [{ text: "中央平原", target: target(1) }] },
    ])
  })

  test("a monster met everywhere has no place to open", () => {
    const anywhere = { ...kill("泥蟾", 1), placeId: 0, placeName: "各地" }

    expect(linesOf({ kills: [anywhere] })).toEqual([
      { label: "出沒", entries: [{ text: "各地", target: null }] },
    ])
  })

  test("a delivery item lists the same sources as the forge", () => {
    const sources = {
      ...noSources,
      drops: [{ ...place(3), areaId: "central", subPlace: 2, recommendedMinimum: 20 }],
      shop: { level: 2, price: 1200 },
    }

    expect(linesOf({ deliver: [{ ...deliver("止血草", 1), sources }] })).toEqual([
      {
        label: "掉落",
        entries: [{ text: "地點3", level: "Lv 20", target: { ...target(3), subPlace: 2 } }],
      },
      {
        label: "商店",
        entries: [
          {
            text: "Lv 2",
            after: "1,200 金錢",
            target: { kind: "shop", level: 2, itemId: "item-止血草" },
          },
        ],
      },
    ])
    expect(linesOf({ deliver: [deliver("古書", 1)] })).toEqual([])
  })

  test("a pet leads to the places of its eggs, folded after four", () => {
    const eggPlaces = [1, 2, 3, 4, 5].map(place)
    const textsOf = (expanded: boolean) =>
      linesOf({ deliverPet: { ...pet(), eggPlaces } }, expanded)?.map(({ label, entries }) => [
        label,
        ...entries.map(({ text }) => text),
      ])

    expect(textsOf(false)).toEqual([["寵物蛋", "地點1", "地點2", "地點3", "其他 2 處"]])
    expect(textsOf(true)).toEqual([["寵物蛋", "地點1", "地點2", "地點3", "地點4", "地點5"]])
    expect(linesOf({ deliverPet: pet() })).toBeNull()
  })
})
