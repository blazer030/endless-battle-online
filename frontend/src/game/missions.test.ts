import { describe, expect, it } from "vitest"
import { makeMission, makeMissionBoard, noSources } from "../test/fixtures"
import {
  actionLabel,
  completedRegular,
  dailyNotes,
  displayTitle,
  needsAttention,
  missionsRevealOrigin,
  missionStamp,
  openingPage,
  pageCounts,
  regularNotes,
  resetHours,
  MaxActiveMissions,
  progressRatio,
} from "./missions"

describe("MaxActiveMissions", () => {
  it("is three", () => {
    expect(MaxActiveMissions).toBe(3)
  })
})

const delivery = makeMission({
  id: "test-delivery",
  kills: [],
  deliver: [
    {
      itemId: "herb",
      name: "藥草",
      quantity: 5,
      owned: 7,
      category: "Material",
      sources: noSources,
    },
    {
      itemId: "fang",
      name: "狼牙",
      quantity: 3,
      owned: 1,
      category: "Material",
      sources: noSources,
    },
  ],
})

const fakes = makeMission({
  kills: [
    {
      monsterId: "monster-111",
      monsterName: "冒牌英雄",
      placeId: 7,
      placeName: "王者之路",
      count: 3,
      progress: 3,
    },
    {
      monsterId: "monster-112",
      monsterName: "冒牌召喚師",
      placeId: 7,
      placeName: "王者之路",
      count: 5,
      progress: 1,
    },
  ],
})

describe("progressRatio", () => {
  it("uses kill progress over the count", () => {
    expect(progressRatio(makeMission())).toBe(3 / 8)
  })

  it("caps kill progress at one", () => {
    const mission = makeMission()
    expect(
      progressRatio({
        ...mission,
        kills: mission.kills.map((kill) => ({ ...kill, progress: 12 })),
      }),
    ).toBe(1)
  })

  it("adds up every kill target", () => {
    // (3 + 1) / (3 + 5)
    expect(progressRatio(fakes)).toBe(4 / 8)
  })

  it("caps each kill target before adding them up", () => {
    const overshoot = {
      ...fakes,
      kills: fakes.kills.map((kill, index) => (index === 0 ? { ...kill, progress: 9 } : kill)),
    }
    // (min(9,3) + 1) / (3 + 5)
    expect(progressRatio(overshoot)).toBe(4 / 8)
  })

  it("counts delivered items without overshooting each line", () => {
    // min(7,5) + min(1,3) = 6，共需 8
    expect(progressRatio(delivery)).toBe(6 / 8)
  })

  it("combines kills and deliveries for a mixed mission", () => {
    // (3 + min(7,5) + min(1,3)) / (8 + 5 + 3)
    expect(progressRatio({ ...makeMission(), deliver: delivery.deliver })).toBe(9 / 16)
  })

  it("caps kill progress before combining it with deliveries", () => {
    const mission = makeMission()
    const mixed = {
      ...mission,
      kills: mission.kills.map((kill) => ({ ...kill, progress: 12 })),
      deliver: delivery.deliver.map((item) => ({ ...item, owned: 0 })),
    }
    // min(12,8) / (8 + 8)，不是 12 / 16
    expect(progressRatio(mixed)).toBe(8 / 16)
  })

  describe("counts a pet and a skill condition as one step each", () => {
    const fullKills = makeMission().kills.map((kill) => ({ ...kill, count: 3, progress: 3 }))
    const pet = { monsterId: "grass-slime", name: "草原史萊姆" }
    const skill = { skillId: "skill-414", name: "無我", level: 2, learnedLevel: null }

    it.each([
      ["skill not met", null, { ...skill, met: false }, 3 / 4],
      ["pet not carried", { ...pet, carried: false, locked: false, eggPlaces: [] }, null, 3 / 4],
      [
        "pet carried and skill met",
        { ...pet, carried: true, locked: false, eggPlaces: [] },
        { ...skill, met: true },
        1,
      ],
    ])("%s", (_name, deliverPet, requiredSkill, expected) => {
      expect(progressRatio(makeMission({ kills: fullKills, deliverPet, requiredSkill }))).toBe(
        expected,
      )
    })

    it("counts a carried pet without kills", () => {
      const carried = { ...pet, carried: true, locked: false, eggPlaces: [] }
      expect(progressRatio(makeMission({ kills: [], deliverPet: carried }))).toBe(1)
      expect(
        progressRatio(
          makeMission({
            kills: [],
            deliverPet: { ...carried, carried: false, locked: false, eggPlaces: [] },
          }),
        ),
      ).toBe(0)
    })
  })

  it("is full for a ready mission without objectives", () => {
    expect(progressRatio(makeMission({ kills: [], ready: true }))).toBe(1)
    expect(progressRatio(makeMission({ kills: [] }))).toBe(0)
  })
})

describe("actionLabel", () => {
  it("delivers when items are required, otherwise completes", () => {
    expect(actionLabel(delivery)).toBe("交付")
    expect(actionLabel(makeMission())).toBe("完成")
  })

  it("delivers when a pet is required", () => {
    expect(
      actionLabel(
        makeMission({
          deliverPet: {
            monsterId: "grass-slime",
            name: "草原史萊姆",
            carried: true,
            locked: false,
            eggPlaces: [],
          },
        }),
      ),
    ).toBe("交付")
  })
})

// ── 任務板新畫面（規格 missions-screen）──

const kill = (count: number, progress: number, monsterName = "史萊姆") => ({
  monsterId: "m",
  monsterName,
  placeId: 1,
  placeName: "中央平原",
  count,
  progress,
})
const deliver = (name: string, quantity: number, owned: number) => ({
  itemId: name,
  name,
  quantity,
  owned,
  category: "Material" as const,
  sources: noSources,
})
const dailyMission = (id: string, level: number) =>
  makeMission({ id, level, daily: true, title: `[每日]${id}` })

describe("displayTitle", () => {
  it.each([
    [makeMission({ title: "[每日]討伐任務", daily: true }), "討伐任務"],
    [makeMission({ title: "製作漁網" }), "製作漁網"],
  ])("%#", (mission, title) => {
    expect(displayTitle(mission)).toBe(title)
  })
})

describe("board pages", () => {
  const regular = makeMission({ id: "mission-1", level: 20 })
  const lv150 = makeMissionBoard({
    available: [
      dailyMission("mission-222", 50),
      dailyMission("mission-226", 150),
      dailyMission("mission-227", 150),
      ...Array.from({ length: 21 }, (_, index) => makeMission({ id: `mission-${index + 1}` })),
    ],
    completed: [dailyMission("mission-225", 50), makeMission({ id: "mission-90" })],
  })

  it("daily page merges completed dailies back in level then content order", () => {
    expect(dailyNotes(lv150).map((note) => [note.mission.id, note.done])).toEqual([
      ["mission-222", false],
      ["mission-225", true],
      ["mission-226", false],
      ["mission-227", false],
    ])
  })

  it("regular page and the completed pile", () => {
    expect(regularNotes(lv150)).toHaveLength(21)
    expect(completedRegular(lv150).map((mission) => mission.id)).toEqual(["mission-90"])
  })

  // 規格 Opening page and counts
  it.each([
    [
      "Lv 20, no daily open",
      makeMissionBoard({ available: [regular] }),
      "regular",
      { daily: 0, regular: 1 },
    ],
    ["Lv 150", lv150, "daily", { daily: 3, regular: 21 }],
    [
      "every unlocked daily in hand",
      makeMissionBoard({ available: [regular], active: [dailyMission("mission-222", 50)] }),
      "regular",
      { daily: 0, regular: 1 },
    ],
    [
      "one daily completed today, the rest in hand",
      makeMissionBoard({
        available: [regular],
        active: [dailyMission("mission-222", 50)],
        completed: [dailyMission("mission-225", 50)],
      }),
      "daily",
      { daily: 0, regular: 1 },
    ],
  ])("%s", (_name, board, page, counts) => {
    expect(openingPage(board)).toBe(page)
    expect(pageCounts(board)).toEqual(counts)
  })
})

// 規格 Reset hours：台北 09:00 重置（UTC 01:00）
describe("Reset hours", () => {
  const nextReset = new Date("2026-11-16T01:00:00Z")
  it.each([
    ["09:00", "2026-11-15T01:00:00Z", 24],
    ["08:10", "2026-11-16T00:10:00Z", 1],
    ["21:30", "2026-11-15T13:30:00Z", 12],
  ])("%s", (_taipei, now, hours) => {
    expect(resetHours(nextReset, new Date(now))).toBe(hours)
  })

  it("never shows less than 1", () => {
    expect(resetHours(nextReset, new Date("2026-11-16T01:00:30Z"))).toBe(1)
  })
})

describe("stamp and progress", () => {
  const skillMission = (learnedLevel: number | null) =>
    makeMission({
      kills: [kill(3, 3)],
      deliver: [deliver("蜘蛛絲", 2, 2)],
      requiredSkill: { skillId: "skill-414", name: "施毒", level: 3, met: false, learnedLevel },
      ready: false,
    })

  it.each([
    ["kills only", makeMission({ kills: [kill(3, 3)], ready: true }), "達成"],
    [
      "with a delivery",
      makeMission({ kills: [], deliver: [deliver("火", 1, 1)], ready: true }),
      "可交",
    ],
    ["only the skill is missing", skillMission(2), null],
  ])("stamp: %s", (_name, mission, stamp) => {
    expect(missionStamp(mission)).toBe(stamp)
  })

  // 規格 Progress bar
  it.each([
    ["kill 3/3, kill 1/3", makeMission({ kills: [kill(3, 3), kill(3, 1)] }), 4 / 6],
    [
      "deliver 2/3, pet not carried",
      makeMission({
        kills: [],
        deliver: [deliver("火", 3, 2)],
        deliverPet: { monsterId: "m", name: "飛兔", carried: false, locked: false, eggPlaces: [] },
      }),
      2 / 4,
    ],
    [
      "kill 5/5, skill not met",
      makeMission({
        kills: [kill(5, 5)],
        requiredSkill: { skillId: "s", name: "施毒", level: 3, met: false, learnedLevel: 2 },
      }),
      5 / 6,
    ],
  ])("ratio: %s", (_name, mission, ratio) => {
    expect(progressRatio(mission)).toBe(ratio)
  })
})

// 規格 Enter and leave the missions screen：圓心是名牌中心
describe("missionsRevealOrigin", () => {
  it.each([
    [624, 133, 435],
    [683, 109, 474],
    [720, 94, 499],
    [780, 69, 539],
  ])("H %i", (height, x, y) => {
    expect(missionsRevealOrigin(height)).toEqual({ x, y })
  })
})

// 規格 Mission board sign shows a dot when something needs attention 的條件表
describe("needsAttention", () => {
  const board = (
    readyActive: number,
    availableDaily: number,
    active: number,
    activeLimit: number,
  ) =>
    makeMissionBoard({
      active: Array.from({ length: active }, (_, index) =>
        makeMission({ id: `active-${index}`, ready: index < readyActive }),
      ),
      available: [
        makeMission({ id: "regular", daily: false }),
        ...Array.from({ length: availableDaily }, (_, index) =>
          makeMission({ id: `daily-${index}`, daily: true }),
        ),
      ],
      activeLimit,
    })

  it.each([
    [1, 0, 1, 3, true],
    [0, 1, 2, 3, true],
    [0, 1, 3, 3, false],
    [1, 1, 3, 3, true],
    [0, 0, 0, 3, false],
  ])(
    "ready %i、available daily %i、active %i / %i → %s",
    (readyActive, availableDaily, active, activeLimit, expected) => {
      expect(needsAttention(board(readyActive, availableDaily, active, activeLimit))).toBe(expected)
    },
  )
})
