import { describe, expect, test } from "vitest"
import { makeCharacter, makeSummary, oneStar } from "../test/fixtures"
import {
  AdventureOfflineVo,
  type AdvanceSummary,
  type MercenaryReport,
  type OfflineReport,
} from "./battleEvents"
import { offlineSummary } from "./offlineSummary"

const report = (overrides: Partial<OfflineReport> = {}): OfflineReport => ({
  awaySeconds: 720,
  capped: false,
  caughtUp: true,
  items: [],
  discardedItems: 0,
  missions: [],
  ...overrides,
})

const offlineVo = (
  offline: Partial<OfflineReport>,
  summary: Partial<AdvanceSummary> = {},
  level = 9,
  mercenary: MercenaryReport | null = null,
) =>
  AdventureOfflineVo.create({
    events: [],
    summary: makeSummary({ fights: 4, wins: 4, ...summary }),
    eventsCoverAll: true,
    character: makeCharacter({ level }),
    mercenary,
    waitSecondsLeft: 0,
    waitEvent: null,
    levelUp: null,
    areaStars: oneStar,
    activeMissions: [],
    offline: report(offline),
  })

test("offlineSummary_ShortAbsence_ShowsNothing", () => {
  expect(offlineSummary(offlineVo({ awaySeconds: 599 }))).toBeNull()
})

test("offlineSummary_TenMinutesAway_Shows", () => {
  expect(offlineSummary(offlineVo({ awaySeconds: 600 }))).not.toBeNull()
})

test("offlineSummary_NoFightAndNoMercenary_ShowsNothing", () => {
  expect(offlineSummary(offlineVo({ awaySeconds: 7200 }, { fights: 0, wins: 0 }))).toBeNull()
})

describe("offlineSummary_HeadingAndLosses", () => {
  test.each([
    {
      awaySeconds: 720,
      capped: false,
      losses: 0,
      escapes: 0,
      away: "12 分",
      capNote: "",
      lost: "0",
    },
    {
      awaySeconds: 3600,
      capped: false,
      losses: 2,
      escapes: 2,
      away: "1 小時",
      capNote: "",
      lost: "0",
    },
    {
      awaySeconds: 29520,
      capped: false,
      losses: 24,
      escapes: 18,
      away: "8 小時 12 分",
      capNote: "",
      lost: "6",
    },
    {
      awaySeconds: 108000,
      capped: true,
      losses: 66,
      escapes: 52,
      away: "24 小時",
      capNote: "（最多結算 24 小時）",
      lost: "14",
    },
  ])("$awaySeconds 秒", ({ awaySeconds, capped, losses, escapes, away, capNote, lost }) => {
    const summary = offlineSummary(
      offlineVo({ awaySeconds, capped }, { fights: 100, wins: 100 - losses, losses, escapes }),
    )

    expect(summary).toMatchObject({ away, capNote, losses: lost, escapes: `${escapes}` })
  })
})

// 規格「Offline summary popup」：升級交給升級彈窗，結算不寫等級與熟練度
test("offlineSummary_LevelUp_HasNoLevelLineOrProficiency", () => {
  const vo = offlineVo({}, { experience: 18420, money: 300, proficiency: 1200 }, 12)
  const summary = offlineSummary(vo)

  expect(summary).not.toHaveProperty("level")
  expect(
    summary?.sections.find((section) => section.title === "獲得")?.rows.map((row) => row.label),
  ).toEqual(["經驗", "金錢"])
})

const sectionOf = (vo: AdventureOfflineVo, title: string) =>
  offlineSummary(vo)?.sections.find((section) => section.title === title)

test("offlineSummary_Gains_OmitZeroRows", () => {
  const vo = offlineVo({}, { experience: 18420, money: 0 })

  expect(sectionOf(vo, "獲得")?.rows).toEqual([
    { label: "經驗", value: "+18,420", tone: "gain", muted: false },
  ])
})

test("offlineSummary_Costs_ListRestsPenaltiesAndPotions", () => {
  const vo = offlineVo({}, { rests: 6, restCost: 720, restPenalties: 2, potionsUsed: 48 })

  expect(sectionOf(vo, "花費")?.rows).toEqual([
    { label: "住宿 6 次", value: "−720", tone: "loss", muted: false },
    { label: "付不起住宿", value: "經驗減少 2 次", tone: "loss", muted: false },
    { label: "用掉恢復道具", value: "48 個", tone: "plain", muted: false },
  ])
})

test("offlineSummary_FreeRests_HaveNoAmount", () => {
  const vo = offlineVo({}, { rests: 2, restCost: 0 })

  expect(sectionOf(vo, "花費")?.rows).toEqual([
    { label: "住宿 2 次", value: "", tone: "plain", muted: false },
  ])
})

test("offlineSummary_Items_KeepTheOrderAndEndWithDiscarded", () => {
  const vo = offlineVo({
    items: [
      { itemId: "item-56", name: "冒險靴", quantity: 1 },
      { itemId: "item-1", name: "鐵礦石", quantity: 46 },
      { itemId: "item-57", name: "冒險靴", quantity: 2 },
    ],
    discardedItems: 23,
  })

  expect(sectionOf(vo, "道具")?.rows).toEqual([
    { label: "冒險靴", value: "×1", tone: "plain", muted: false },
    { label: "鐵礦石", value: "×46", tone: "plain", muted: false },
    { label: "冒險靴", value: "×2", tone: "plain", muted: false },
    { label: "背包滿，丟掉", value: "23 件", tone: "loss", muted: true },
  ])
})

test("offlineSummary_Missions_ShowProgressAndAchieved", () => {
  const vo = offlineVo({
    missions: [
      { missionId: "mission-1", title: "草原清掃", progress: 10, required: 10, targetsMet: true },
      { missionId: "mission-2", title: "毒蠍退治", progress: 17, required: 30, targetsMet: false },
    ],
  })

  expect(sectionOf(vo, "任務")?.rows).toEqual([
    { label: "草原清掃", value: "10/10 達成", tone: "gain", muted: false },
    { label: "毒蠍退治", value: "17/30", tone: "plain", muted: false },
  ])
})

// 規格 region-eggs 的 Offline summary popup：沒有捕捉區段
test("offlineSummary_HasNoCaptureSection", () => {
  const vo = offlineVo({
    items: [{ itemId: "region-egg-1", name: "中央平原的蛋", quantity: 1 }],
    missions: [
      { missionId: "m1", title: "草原清掃", progress: 10, required: 10, targetsMet: true },
    ],
  })

  expect(offlineSummary(vo)?.sections.map((section) => section.title)).not.toContain("捕捉")
  expect(sectionOf(vo, "道具")?.rows).toEqual([
    { label: "中央平原的蛋", value: "×1", tone: "plain", muted: false },
  ])
})

const mercenary = (overrides: Partial<MercenaryReport> = {}): MercenaryReport => ({
  name: "巴頓",
  fights: 120,
  wins: 104,
  experience: 5408,
  money: 4160,
  levelsGained: 0,
  remaining: 0,
  dismissed: false,
  recent: [],
  ...overrides,
})

test("offlineSummary_Mercenary_ShowsFightsAndGains", () => {
  const vo = offlineVo({}, {}, 9, mercenary({ dismissed: true }))

  expect(sectionOf(vo, "傭兵・巴頓")?.rows).toEqual([
    { label: "戰鬥 120 場", value: "勝 104", tone: "plain", muted: false },
    { label: "金錢", value: "+4,160", tone: "gain", muted: false },
    { label: "經驗", value: "+5,408", tone: "gain", muted: false },
    { label: "次數用完，已解僱", value: "", tone: "plain", muted: true },
  ])
})

test("offlineSummary_OnlyAMercenaryReport_Shows", () => {
  const vo = offlineVo({ awaySeconds: 7200 }, { fights: 0, wins: 0 }, 9, mercenary())

  expect(offlineSummary(vo)?.fights).toBe("0")
})

test("offlineSummary_TwelveMinutesAway_IsTheWholeResult", () => {
  const vo = offlineVo(
    {
      awaySeconds: 720,
      items: [
        { itemId: "item-1", name: "鐵礦石", quantity: 1 },
        { itemId: "item-2", name: "毒蜂的針", quantity: 1 },
      ],
    },
    { fights: 5, wins: 5, experience: 70, money: 35, proficiency: 10 },
  )

  expect(offlineSummary(vo)).toEqual({
    away: "12 分",
    capNote: "",
    fights: "5",
    wins: "5",
    losses: "0",
    timeouts: "0",
    escapes: "0",
    sections: [
      {
        title: "獲得",
        rows: [
          { label: "經驗", value: "+70", tone: "gain", muted: false },
          { label: "金錢", value: "+35", tone: "gain", muted: false },
        ],
      },
      {
        title: "道具",
        rows: [
          { label: "鐵礦石", value: "×1", tone: "plain", muted: false },
          { label: "毒蜂的針", value: "×1", tone: "plain", muted: false },
        ],
      },
    ],
  })
})
