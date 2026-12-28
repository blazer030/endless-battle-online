import { act, fireEvent, render, screen, within } from "@testing-library/react"
import { afterEach, beforeEach, expect, test, vi } from "vitest"
import type { AdventureOfflineVo, BattleEvent } from "../../game/battleEvents"
import { SkillOverviewVo, type LearnableSkill, type Skill } from "../../game/skillOverview"
import { makeLevelUpReport } from "../../test/fixtures"
import { pressBack } from "../../test/deviceBack"
import { StageContext } from "../stage/stageContext"
import { AdventureScreen, type AdventureApi } from "./AdventureScreen"
import {
  createAdventureApi,
  advanceResponse,
  encounter,
  fightOnEntry,
  goOn,
  heroSkill,
  heroTalk,
  hunter,
  levelUp,
  offlineResponse,
  saying,
} from "./testing"

beforeEach(() => {
  vi.useFakeTimers()
  vi.setSystemTime(new Date("2026-12-05T03:00:00Z"))
})

afterEach(() => {
  vi.useRealTimers()
})

const skill = (id: string, name: string, overrides: Partial<Skill> = {}): Skill => ({
  id,
  name,
  slotType: "Active",
  timing: "BeforeAttack",
  description: "",
  icon: null,
  level: 1,
  maxLevel: 5,
  summary: null,
  taughtByCurrentJob: true,
  prerequisite: null,
  next: null,
  ...overrides,
})

const learnable = (overrides: Partial<LearnableSkill>): LearnableSkill => ({
  id: "burst",
  name: "爆氣",
  slotType: "Active",
  timing: "BeforeAttack",
  description: "提升物理傷害",
  icon: null,
  level: 1,
  maxLevel: 5,
  rows: [
    { kind: "Trigger", text: "機率 40%" },
    { kind: "Cost", text: "SP 5" },
    { kind: "Effect", text: "物理傷害 +1%" },
  ],
  prerequisite: null,
  next: null,
  mastery: false,
  ...overrides,
})

// 戰士學過爆氣（欄位 1）、破滅一擊（欄位 2）；劍士學過嗜血（沒裝）與被動的正義火雷
const overview = (
  slots: { slot: number; skillId: string }[] = [
    { slot: 1, skillId: "burst" },
    { slot: 2, skillId: "ruin" },
  ],
  jobs: SkillOverviewVo["jobs"] = [
    {
      jobId: "job-1",
      jobName: "戰士",
      tier: 1,
      current: false,
      skills: [
        learnable({ id: "burst", name: "爆氣", level: 3 }),
        learnable({ id: "ruin", name: "破滅一擊", level: 2, maxLevel: 10 }),
      ],
    },
    {
      jobId: "job-6",
      jobName: "劍士",
      tier: 2,
      current: true,
      skills: [
        learnable({ id: "thirst", name: "嗜血", description: "吸取生命" }),
        learnable({ id: "thunder", name: "正義火雷", slotType: "Passive" }),
      ],
    },
  ],
) =>
  SkillOverviewVo.create({
    jobId: "job-6",
    skills: [
      skill("burst", "爆氣", { level: 3 }),
      skill("ruin", "破滅一擊", { level: 2 }),
      skill("thirst", "嗜血"),
      skill("thunder", "正義火雷", { slotType: "Passive" }),
    ],
    slots,
    jobs: [...jobs],
  })

const renderAdventure = async (
  overrides: Partial<AdventureApi> = {},
  keptOffline: AdventureOfflineVo | null = null,
) => {
  const api = createAdventureApi({
    getSkills: vi.fn().mockResolvedValue(overview()),
    ...overrides,
  })
  render(
    <StageContext value={{ height: 624, scale: 1 }}>
      <AdventureScreen
        api={api}
        character={hunter}
        keptOffline={keptOffline}
        onCharacterChange={vi.fn()}
        onAdventureSettled={vi.fn()}
        onBack={vi.fn()}
      />
    </StageContext>,
  )
  await act(async () => {
    await vi.advanceTimersByTimeAsync(0)
  })
  return { api }
}

// 按得到的那一列：主畫面的技能列，或選技能頁的五格
const rail = () => {
  const reachable = screen
    .getAllByRole("group", { name: "戰鬥技能欄位" })
    .find((group) => group.closest("[inert]") === null)
  if (reachable === undefined) throw new Error("沒有按得到的技能列")
  return within(reachable)
}

const openSlot = (slot: number) => {
  fireEvent.click(rail().getAllByRole("button")[slot - 1]!)
}
const current = () => within(screen.getByRole("group", { name: "這一格的技能" }))
const candidatesOf = (jobName: string) =>
  within(screen.getByRole("region", { name: jobName })).getAllByRole("button")
const candidate = (name: string) => {
  const card = screen
    .getAllByRole("listitem")
    .map((item) => within(item).queryByRole("button"))
    .find((button) => button?.querySelector("b")?.textContent === name)
  if (card == null) throw new Error(`候選裡沒有 ${name}`)
  return card
}

// 技能列（或選技能頁的五格）每格的名稱：技能名，空欄「空」
const sealTexts = () =>
  rail()
    .getAllByRole("button")
    .map((seal) => seal.getAttribute("aria-label"))

const settle = (milliseconds = 0) =>
  act(async () => {
    await vi.advanceTimersByTimeAsync(milliseconds)
  })

test("AdventureSkillPage_ShowsTheSlotsSkillAndTheCandidatesByJob", async () => {
  await renderAdventure()

  openSlot(1)

  expect(rail().getByRole("button", { pressed: true })).toHaveAccessibleName("爆氣")
  expect(current().getByText("爆氣")).toBeInTheDocument()
  expect(current().getByRole("button", { name: "卸下" })).toBeInTheDocument()
  expect(candidatesOf("戰士").map((card) => card.querySelector("b")?.textContent)).toEqual([
    "破滅一擊",
  ])
  expect(candidate("破滅一擊")).toHaveTextContent("欄位 2")
  expect(candidate("破滅一擊")).toHaveTextContent("Lv 2 / 10")
  expect(candidatesOf("劍士").map((card) => card.querySelector("b")?.textContent)).toEqual(["嗜血"])
  const thirst = within(candidate("嗜血"))
  expect(thirst.getByTestId("skill-facts")).toHaveTextContent(/^機率 40%消耗 SP 5$/)
  expect(thirst.getByTestId("skill-effect")).toHaveTextContent(/^物理傷害 \+1%$/)
})

// 規格 Swapping two slots：按下就換上，成功後顯示伺服器存好的（這裡回的另有欄位 3）
test("AdventureSkillPage_PressingASlottedSkill_SwapsAndStays", async () => {
  const saved = overview([
    { slot: 1, skillId: "ruin" },
    { slot: 2, skillId: "burst" },
    { slot: 3, skillId: "thirst" },
  ])
  const { api } = await renderAdventure({ setSkillSlots: vi.fn().mockResolvedValue(saved) })
  openSlot(1)

  fireEvent.click(candidate("破滅一擊"))
  expect(sealTexts().slice(0, 3)).toEqual(["破滅一擊", "爆氣", "空"])
  await settle()

  expect(api.setSkillSlots).toHaveBeenCalledExactlyOnceWith([
    { slot: 1, skillId: "ruin" },
    { slot: 2, skillId: "burst" },
  ])
  expect(sealTexts().slice(0, 3)).toEqual(["破滅一擊", "爆氣", "嗜血"])
  expect(current().getByText("破滅一擊")).toBeInTheDocument()
  expect(candidate("爆氣")).toHaveTextContent("欄位 2")

  fireEvent.click(screen.getByRole("button", { name: "冒險" }))
  expect(sealTexts().slice(0, 3)).toEqual(["破滅一擊", "爆氣", "嗜血"])
})

// 規格 Taking a skill off
test("AdventureSkillPage_TakingASkillOff", async () => {
  const saved = overview([{ slot: 2, skillId: "ruin" }])
  const { api } = await renderAdventure({ setSkillSlots: vi.fn().mockResolvedValue(saved) })
  openSlot(1)

  fireEvent.click(current().getByRole("button", { name: "卸下" }))
  await settle()

  expect(api.setSkillSlots).toHaveBeenCalledExactlyOnceWith([{ slot: 2, skillId: "ruin" }])
  expect(current().getByText("欄位 1 是空的")).toBeInTheDocument()
  expect(current().queryByRole("button")).toBeNull()
})

// 規格 The save fails、A save that does not reach the server
test("AdventureSkillPage_FailedSave_RestoresTheSlots", async () => {
  await renderAdventure({
    setSkillSlots: vi.fn().mockRejectedValue(new TypeError("Failed to fetch")),
  })
  openSlot(1)

  fireEvent.click(candidate("破滅一擊"))
  await settle()

  expect(saying().getByRole("alert")).toHaveTextContent("連線失敗剛才沒有換好…… 我再試一次。")
  goOn()
  expect(heroTalk()).toBeNull()
  expect(sealTexts().slice(0, 2)).toEqual(["爆氣", "破滅一擊"])
  expect(current().getByText("爆氣")).toBeInTheDocument()
})

// 等回應時鍵盤仍按得到：不多送、不換上，返回鍵也不動
test("AdventureSkillPage_WhileSaving_IgnoresPresses", async () => {
  const { api } = await renderAdventure()
  openSlot(1)
  fireEvent.click(candidate("破滅一擊"))

  fireEvent.click(candidate("嗜血"))
  pressBack()
  await settle()

  expect(api.setSkillSlots).toHaveBeenCalledTimes(1)
  expect(sealTexts()[0]).toBe("破滅一擊")
  expect(current().getByText("破滅一擊")).toBeInTheDocument()
})

// 規格 Changing the slot keeps the filters
test("AdventureSkillPage_ChangingTheSlot_KeepsTheJobUntilReopened", async () => {
  await renderAdventure()
  openSlot(1)

  fireEvent.click(screen.getByRole("button", { name: "職業：全部職業" }))
  expect(screen.getByRole("button", { name: "技能" })).toBeInTheDocument()
  fireEvent.click(screen.getByRole("button", { name: /^戰士/ }))
  expect(screen.getByRole("button", { name: "職業：戰士" })).toBeInTheDocument()
  // 選了職業就不寫職業標題
  expect(screen.queryByRole("heading", { name: "戰士" })).toBeNull()

  openSlot(2)
  expect(candidatesOf("戰士")).toHaveLength(1)
  expect(screen.queryByText("嗜血")).toBeNull()

  fireEvent.click(screen.getByRole("button", { name: "冒險" }))
  openSlot(1)
  expect(screen.getByRole("button", { name: "職業：全部職業" })).toBeInTheDocument()
  expect(candidate("嗜血")).toBeInTheDocument()
})

// 規格 Filtering by type and job：類型只在主動欄出現
test("AdventureSkillPage_FilteringByType_LeavesTheSlotsSkill", async () => {
  await renderAdventure()
  openSlot(1)

  fireEvent.click(screen.getByRole("button", { name: "輔助" }))
  expect(screen.getByText("沒有符合的技能")).toBeInTheDocument()
  expect(current().getByText("爆氣")).toBeInTheDocument()

  openSlot(4)
  expect(screen.queryByRole("group", { name: "類型" })).toBeNull()
  expect(candidate("正義火雷")).toHaveTextContent("被動")
})

// 規格 device-back-key：職業清單 → 選技能 → 冒險
test("AdventureSkillPage_DeviceBack_StepsBackOnePageAtATime", async () => {
  await renderAdventure()
  openSlot(1)
  fireEvent.click(screen.getByRole("button", { name: "職業：全部職業" }))

  pressBack()
  expect(screen.getByRole("button", { name: "職業：全部職業" })).toBeInTheDocument()

  pressBack()
  expect(screen.queryByRole("group", { name: "這一格的技能" })).toBeNull()
  expect(screen.getByRole("button", { name: "城鎮" }).closest("[inert]")).toBeNull()
})

// 技能總覽讀不到時按印章不開
test("AdventureSkillPage_WithoutTheOverview_DoesNotOpen", async () => {
  await renderAdventure({ getSkills: vi.fn().mockRejectedValue(new TypeError("Failed to fetch")) })

  openSlot(1)

  expect(screen.queryByRole("group", { name: "這一格的技能" })).toBeNull()
})

// 規格 A setting changed during a fight applies to the next one：一場播到一半換欄位 1（爆氣 → 嗜血）：
// 只送 PUT slots、不多送結算請求；正在播的那一場照收到的播完（第 3 秒還是爆氣）；之後那次 advance 的事件才出現嗜血
test("AdventureSkillPage_ChangingASlotMidFight_AppliesToTheNextFight", async () => {
  const log = () => screen.getByRole("region", { name: "戰報" }).textContent ?? ""
  const castsOf = (name: string) => log().split(name).length - 1
  const { api } = await renderAdventure({
    setSkillSlots: vi.fn().mockResolvedValue(
      overview([
        { slot: 1, skillId: "thirst" },
        { slot: 2, skillId: "ruin" },
      ]),
    ),
    advance: vi
      .fn()
      .mockResolvedValueOnce(
        advanceResponse({
          events: [
            encounter(),
            heroSkill({ atSeconds: 1 }),
            heroSkill({ atSeconds: 3 }),
            { type: "defeat", atSeconds: 3.5, loser: "Monster" },
            { type: "interval", atSeconds: 3.5, waitSeconds: 1 },
          ],
        }),
      )
      .mockResolvedValueOnce(
        advanceResponse({
          events: [encounter(), heroSkill({ skillId: "thirst", skillName: "嗜血" })],
        }),
      )
      .mockImplementation(() => new Promise<never>(() => {})),
  })
  await act(async () => {
    await vi.advanceTimersByTimeAsync(1_500)
  })
  expect(castsOf("爆氣")).toBe(1)

  openSlot(1)
  fireEvent.click(candidate("嗜血"))
  await settle()
  expect(api.setSkillSlots).toHaveBeenCalledWith([
    { slot: 1, skillId: "thirst" },
    { slot: 2, skillId: "ruin" },
  ])
  expect(api.enterAdventure).toHaveBeenCalledTimes(1)
  expect(api.advance).toHaveBeenCalledTimes(1)

  await act(async () => {
    await vi.advanceTimersByTimeAsync(2_000)
  })
  expect(castsOf("爆氣")).toBe(2)
  expect(castsOf("嗜血")).toBe(0)

  await act(async () => {
    await vi.advanceTimersByTimeAsync(2_500)
  })
  expect(api.advance).toHaveBeenCalledTimes(2)
  expect(castsOf("嗜血")).toBe(1)
})

// 規格 adventure-screen「Changing a skill that is cooling down」：欄位 2 的破滅一擊還在冷卻時換成嗜血；
// 之後的回合事件是換之前打的，仍然寫著破滅一擊——印章只有嗜血，沒有倒數，冷卻結束也不閃
test("AdventureSkillPage_ReplacingACoolingSkill_ShowsNoCooldown", async () => {
  const round = (atSeconds: number, remainingRounds: number): BattleEvent => ({
    type: "round",
    atSeconds,
    round: atSeconds,
    skillCooldowns:
      remainingRounds > 0 ? [{ slot: 2, skillId: "ruin", remainingRounds, totalRounds: 3 }] : [],
  })
  await renderAdventure({
    setSkillSlots: vi.fn().mockResolvedValue(
      overview([
        { slot: 1, skillId: "burst" },
        { slot: 2, skillId: "thirst" },
      ]),
    ),
    advance: fightOnEntry({ events: [encounter(), round(1, 2), round(3, 1), round(5, 0)] }),
  })
  const seal = () => rail().getAllByRole("button")[1]!
  const play = (milliseconds: number) =>
    act(async () => {
      await vi.advanceTimersByTimeAsync(milliseconds)
    })
  await play(1_100)
  expect(seal()).toHaveAccessibleName("破滅一擊，冷卻 2 回合")

  openSlot(2)
  fireEvent.click(candidate("嗜血"))
  await settle()
  fireEvent.click(screen.getByRole("button", { name: "冒險" }))

  for (const milliseconds of [0, 2_000, 2_000]) {
    await play(milliseconds)
    expect(seal()).toHaveAccessibleName("嗜血")
    expect(seal()).toHaveTextContent("")
    expect(seal()).not.toHaveClass("adventure-seal--cooling")
    expect(seal()).not.toHaveClass("adventure-seal--ready")
  }
})

// 戰士練滿後多了被動奧義 不屈，排在戰士那一組最後
const masteredOverview = () =>
  overview(undefined, [
    {
      jobId: "job-1",
      jobName: "戰士",
      tier: 1,
      current: false,
      skills: [
        learnable({ id: "burst", name: "爆氣", level: 3 }),
        learnable({ id: "ruin", name: "破滅一擊", level: 2, maxLevel: 10 }),
        learnable({
          id: "unyielding",
          name: "不屈",
          slotType: "Passive",
          maxLevel: 1,
          mastery: true,
        }),
      ],
    },
    {
      jobId: "job-6",
      jobName: "劍士",
      tier: 2,
      current: true,
      skills: [
        learnable({ id: "thirst", name: "嗜血", description: "吸取生命" }),
        learnable({ id: "thunder", name: "正義火雷", slotType: "Passive" }),
      ],
    },
  ])

const lastCardOf = (jobName: string) => candidatesOf(jobName).at(-1)

// 規格「A mastery skill gained while watching can be slotted at once」：播放到帶奧義的升級，不離開畫面就能選到
test("AdventureSkillPage_MasteryGainedWhileWatching_CanBeSlottedAtOnce", async () => {
  const getSkills = vi.fn().mockResolvedValueOnce(overview()).mockResolvedValue(masteredOverview())
  await renderAdventure({
    getSkills,
    advance: fightOnEntry({
      events: [encounter(), levelUp({ atSeconds: 2, masterySkillName: "不屈" })],
    }),
  })

  await act(async () => {
    await vi.advanceTimersByTimeAsync(2_500)
  })
  openSlot(4)

  expect(getSkills).toHaveBeenCalledTimes(2)
  const last = lastCardOf("戰士")
  expect(last).toHaveTextContent("不屈")
  expect(last).toHaveTextContent("奧義")
})

// 離開期間練滿：結算回報帶奧義；掛載時的技能總覽在結算之前回來、沒有奧義
const masteredAway = () =>
  offlineResponse(
    { levelUp: makeLevelUpReport({ levelBefore: 9, levelAfter: 10, masterySkillName: "不屈" }) },
    { awaySeconds: 3_600 },
  )

const finishTalk = () => {
  while (heroTalk() !== null) goOn()
}

// 規格「A mastery skill gained while away」：進場的結算練滿，說完後看得到奧義
test("AdventureSkillPage_MasteryGainedWhileAway_IsOnThePage", async () => {
  const getSkills = vi.fn().mockResolvedValueOnce(overview()).mockResolvedValue(masteredOverview())
  await renderAdventure({ getSkills, enterAdventure: vi.fn().mockResolvedValue(masteredAway()) })

  finishTalk()
  openSlot(4)

  const last = lastCardOf("戰士")
  expect(last).toHaveTextContent("不屈")
  expect(last).toHaveTextContent("奧義")
})

// 留存的離線結算（背包先結算、進冒險時顯示）帶奧義時同樣重讀
test("AdventureSkillPage_KeptReportWithMastery_ReadsTheSkillsAgain", async () => {
  const getSkills = vi.fn().mockResolvedValueOnce(overview()).mockResolvedValue(masteredOverview())
  await renderAdventure({ getSkills }, masteredAway())

  finishTalk()
  openSlot(4)

  expect(getSkills).toHaveBeenCalledTimes(2)
  expect(lastCardOf("戰士")).toHaveTextContent("不屈")
})

// 一場戰鬥：2 秒時升級；masterySkillName 是那一級的奧義名稱
const battleWithLevelUp = (masterySkillName: string | null) =>
  fightOnEntry({ events: [encounter(), levelUp({ atSeconds: 2, masterySkillName })] })

const playTheLevelUp = () =>
  act(async () => {
    await vi.advanceTimersByTimeAsync(2_500)
  })

// 規格「The sheet is open when the mastery skill arrives」：開著的頁面不用關掉重開就列出奧義
test("AdventureSkillPage_OpenPage_ListsTheMasteryWhenItArrives", async () => {
  await renderAdventure({
    getSkills: vi.fn().mockResolvedValueOnce(overview()).mockResolvedValue(masteredOverview()),
    advance: battleWithLevelUp("不屈"),
  })
  openSlot(4)
  expect(screen.queryByText("不屈")).not.toBeInTheDocument()

  await playTheLevelUp()

  expect(lastCardOf("戰士")).toHaveTextContent("不屈")
})

// 規格「The second read fails」：重讀被拒絕時沒有錯誤訊息，印章與候選清單不變
test("AdventureSkillPage_FailedSecondRead_KeepsTheSealsAndCandidates", async () => {
  await renderAdventure({
    getSkills: vi
      .fn()
      .mockResolvedValueOnce(overview())
      .mockRejectedValue(new TypeError("Failed to fetch")),
    advance: battleWithLevelUp("不屈"),
  })
  openSlot(1)
  const before = candidatesOf("戰士").map((card) => card.textContent)
  fireEvent.click(screen.getByRole("button", { name: "冒險" }))

  await playTheLevelUp()

  expect(heroTalk()).toBeNull()
  expect(sealTexts()[0]).toBe("爆氣")
  openSlot(1)
  expect(candidatesOf("戰士").map((card) => card.textContent)).toEqual(before)
})

// 規格「An ordinary level-up reads nothing」：沒有奧義的升級不重讀
test("AdventureSkillPage_OrdinaryLevelUp_DoesNotReadTheSkillsAgain", async () => {
  const { api } = await renderAdventure({ advance: battleWithLevelUp(null) })

  await playTheLevelUp()

  expect(api.getSkills).toHaveBeenCalledTimes(1)
})
