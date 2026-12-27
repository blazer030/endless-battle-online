import { act, fireEvent, render, screen, within } from "@testing-library/react"
import { afterEach, beforeEach, expect, test, vi } from "vitest"
import type { AdventureOfflineVo, BattleEvent } from "../../game/battleEvents"
import { SkillOverviewVo, type LearnableSkill, type Skill } from "../../game/skillOverview"
import { makeLevelUpReport } from "../../test/fixtures"
import { StageContext } from "../stage/stageContext"
import { AdventureScreen, type AdventureApi } from "./AdventureScreen"
import {
  createAdventureApi,
  advanceResponse,
  encounter,
  fightOnEntry,
  heroSkill,
  hunter,
  levelUp,
  offlineResponse,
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

const rail = () => within(screen.getByRole("group", { name: "戰鬥技能欄位" }))

const openSlot = (slot: number, title: string) => {
  fireEvent.click(rail().getAllByRole("button")[slot - 1]!)
  return within(screen.getByRole("dialog", { name: title }))
}

const cardNames = (sheet: ReturnType<typeof within>) =>
  sheet
    .getAllByRole("button")
    .map((button: HTMLElement) => button.textContent ?? "")
    .filter((text: string) => text !== "卸下" && text !== "")

test("AdventureSkillSlot_CandidatesMatchTheSlotType", async () => {
  await renderAdventure()

  const sheet = openSlot(1, "欄位 1・主動")

  const current = sheet.getByRole("button", { name: "卸下" }).closest(".adventure-skill-card")
  expect(current).toHaveTextContent("爆氣")
  // 目前這一格不再標「欄位 1」
  expect(current).not.toHaveTextContent("欄位 1")
  const cards = cardNames(sheet)
  expect(cards).toHaveLength(2)
  expect(cards[0]).toContain("破滅一擊")
  expect(cards[0]).toContain("欄位 2")
  expect(cards[1]).toContain("嗜血")
  expect(sheet.queryByText("正義火雷")).toBeNull()
})

// 技能列每格的名稱：技能名，空欄「空」
const sealTexts = () =>
  rail()
    .getAllByRole("button")
    .map((seal) => seal.getAttribute("aria-label"))

const settle = async () => {
  await act(async () => {
    await vi.advanceTimersByTimeAsync(0)
  })
}

// 技能列顯示伺服器存好的欄位（這裡伺服器回的另有欄位 3）
test("AdventureSkillSlot_EquippingMovesASkill", async () => {
  const saved = overview([
    { slot: 1, skillId: "ruin" },
    { slot: 3, skillId: "thirst" },
  ])
  const { api } = await renderAdventure({ setSkillSlots: vi.fn().mockResolvedValue(saved) })
  const sheet = openSlot(1, "欄位 1・主動")

  fireEvent.click(sheet.getByRole("button", { name: /破滅一擊/ }))
  await settle()

  expect(api.setSkillSlots).toHaveBeenCalledWith([{ slot: 1, skillId: "ruin" }])
  expect(sealTexts().slice(0, 3)).toEqual(["破滅一擊", "空", "嗜血"])
})

// 規格 A setting changed during a fight applies to the next one：一場播到一半換欄位 1（爆氣 → 嗜血）：
// 只送 PUT slots、不多送結算請求；正在播的那一場照收到的播完（第 3 秒還是爆氣）；之後那次 advance 的事件才出現嗜血
test("AdventureSkillSlot_ChangingASlotMidFight_AppliesToTheNextFight", async () => {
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

  fireEvent.click(openSlot(1, "欄位 1・主動").getByRole("button", { name: /嗜血/ }))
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
test("AdventureSkillSlot_ReplacingACoolingSkill_ShowsNoCooldown", async () => {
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

  fireEvent.click(openSlot(2, "欄位 2・主動").getByRole("button", { name: /嗜血/ }))
  await settle()

  for (const milliseconds of [0, 2_000, 2_000]) {
    await play(milliseconds)
    expect(seal()).toHaveAccessibleName("嗜血")
    expect(seal()).toHaveTextContent("")
    expect(seal()).not.toHaveClass("adventure-seal--cooling")
    expect(seal()).not.toHaveClass("adventure-seal--ready")
  }
})

test("AdventureSkillSlot_Unequipping", async () => {
  const saved = overview([{ slot: 2, skillId: "ruin" }])
  const { api } = await renderAdventure({ setSkillSlots: vi.fn().mockResolvedValue(saved) })
  const sheet = openSlot(1, "欄位 1・主動")

  fireEvent.click(sheet.getByRole("button", { name: "卸下" }))
  await settle()

  expect(api.setSkillSlots).toHaveBeenCalledWith([{ slot: 2, skillId: "ruin" }])
  expect(sealTexts()[0]).toBe("空")
})

test("AdventureSkillSlot_EmptyTexts", async () => {
  await renderAdventure({
    getSkills: vi.fn().mockResolvedValue(
      overview(
        [],
        [
          {
            jobId: "job-1",
            jobName: "戰士",
            tier: 1,
            current: true,
            skills: [learnable({ id: "burst", name: "爆氣" })],
          },
        ],
      ),
    ),
  })

  const sheet = openSlot(4, "欄位 4・被動")

  expect(sheet.getByText("還沒有學過被動技能")).toBeInTheDocument()
})

test("AdventureSkillSlot_FailedSave_RevertsTheRail", async () => {
  await renderAdventure({
    setSkillSlots: vi.fn().mockRejectedValue(new TypeError("Failed to fetch")),
  })
  const sheet = openSlot(1, "欄位 1・主動")

  fireEvent.click(sheet.getByRole("button", { name: /破滅一擊/ }))
  await settle()

  expect(sealTexts().slice(0, 2)).toEqual(["爆氣", "破滅一擊"])
  expect(screen.getByRole("alertdialog", { name: "失敗" })).toHaveTextContent("連線失敗")
})

test("AdventureSkillSlot_CardsShowTheSkillAndAreGroupedByJob", async () => {
  await renderAdventure()

  const sheet = openSlot(1, "欄位 1・主動")

  expect(sheet.getAllByRole("heading", { level: 3 }).map((heading) => heading.textContent)).toEqual(
    ["戰士", "劍士"],
  )
  const thirst = sheet.getByRole("button", { name: /嗜血/ })
  expect(thirst).toHaveTextContent("嗜血")
  expect(thirst).toHaveTextContent("Lv 1/5")
  // 規格「A card shows the learned level」
  expect(within(thirst).getByTestId("skill-facts")).toHaveTextContent(/^機率 40%消耗 SP 5$/)
  expect(within(thirst).getByTestId("skill-effect")).toHaveTextContent(/^物理傷害 \+1%$/)
  expect(thirst).not.toHaveTextContent("吸取生命")
  expect(sheet.getByRole("button", { name: /破滅一擊/ })).toHaveTextContent("Lv 2/10")
})

// 規格「The role tag on the cards」
test("AdventureSkillSlot_TheRoleTagOnTheCards", async () => {
  const withRole = (id: string, name: string, text: string) =>
    learnable({ id, name, rows: [{ kind: "Role", text }] })
  await renderAdventure({
    getSkills: vi.fn().mockResolvedValue(
      overview(
        [],
        [
          {
            jobId: "job-1",
            jobName: "戰士",
            tier: 1,
            current: true,
            skills: [
              withRole("heavy-strike", "重斬", "攻擊"),
              withRole("burst", "爆氣", "輔助"),
              learnable({ id: "iron-wall", name: "鐵壁", slotType: "Passive" }),
            ],
          },
        ],
      ),
    ),
  })
  const cardOf = (sheet: ReturnType<typeof within>, name: string) =>
    sheet.getByRole("button", { name: new RegExp(name) })

  const active = openSlot(1, "欄位 1・主動")
  expect(within(cardOf(active, "重斬")).getByText("攻擊")).toBeInTheDocument()
  expect(within(cardOf(active, "爆氣")).getByText("輔助")).toBeInTheDocument()

  const passive = openSlot(4, "欄位 4・被動")
  expect(within(cardOf(passive, "鐵壁")).queryByText(/^(攻擊|輔助)$/)).toBeNull()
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

const lastCardOf = (sheet: ReturnType<typeof within>, jobName: string) => {
  const group = sheet.getByRole("heading", { level: 3, name: jobName }).parentElement
  if (group === null) throw new Error(`沒有 ${jobName} 那一組`)
  return within(group).getAllByRole("button").at(-1)
}

// 規格「A mastery skill gained while watching can be slotted at once」：播放到帶奧義的升級，不離開畫面就能在選單裡選到
test("AdventureSkillSlot_MasteryGainedWhileWatching_CanBeSlottedAtOnce", async () => {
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
  const sheet = openSlot(4, "欄位 4・被動")

  expect(getSkills).toHaveBeenCalledTimes(2)
  const last = lastCardOf(sheet, "戰士")
  expect(last).toHaveTextContent("不屈")
  expect(last).toHaveTextContent("奧義")
})

// 離開期間練滿：結算回報帶奧義；掛載時的技能總覽在結算之前回來、沒有奧義
const masteredAway = () =>
  offlineResponse(
    { levelUp: makeLevelUpReport({ levelBefore: 9, levelAfter: 10, masterySkillName: "不屈" }) },
    { awaySeconds: 3_600 },
  )

const closePopups = async () => {
  for (;;) {
    const confirm = screen.queryByRole("button", { name: "確定" })
    if (confirm === null) return
    fireEvent.click(confirm)
    await act(async () => {
      await vi.advanceTimersByTimeAsync(0)
    })
  }
}

// 規格「A mastery skill gained while away」：進場的結算練滿，關掉彈窗後選單看得到奧義
test("AdventureSkillSlot_MasteryGainedWhileAway_IsInTheSheet", async () => {
  const getSkills = vi.fn().mockResolvedValueOnce(overview()).mockResolvedValue(masteredOverview())
  await renderAdventure({ getSkills, enterAdventure: vi.fn().mockResolvedValue(masteredAway()) })

  await closePopups()
  const sheet = openSlot(4, "欄位 4・被動")

  const last = lastCardOf(sheet, "戰士")
  expect(last).toHaveTextContent("不屈")
  expect(last).toHaveTextContent("奧義")
})

// 留存的離線結算（背包先結算、進冒險時顯示）帶奧義時同樣重讀
test("AdventureSkillSlot_KeptReportWithMastery_ReadsTheSkillsAgain", async () => {
  const getSkills = vi.fn().mockResolvedValueOnce(overview()).mockResolvedValue(masteredOverview())
  await renderAdventure({ getSkills }, masteredAway())

  await closePopups()
  const sheet = openSlot(4, "欄位 4・被動")

  expect(getSkills).toHaveBeenCalledTimes(2)
  expect(lastCardOf(sheet, "戰士")).toHaveTextContent("不屈")
})

// 一場戰鬥：2 秒時升級；masterySkillName 是那一級的奧義名稱
const battleWithLevelUp = (masterySkillName: string | null) =>
  fightOnEntry({ events: [encounter(), levelUp({ atSeconds: 2, masterySkillName })] })

const playTheLevelUp = () =>
  act(async () => {
    await vi.advanceTimersByTimeAsync(2_500)
  })

// 規格「The sheet is open when the mastery skill arrives」：開著的選單不用關掉重開就列出奧義
test("AdventureSkillSlot_OpenSheet_ListsTheMasteryWhenItArrives", async () => {
  await renderAdventure({
    getSkills: vi.fn().mockResolvedValueOnce(overview()).mockResolvedValue(masteredOverview()),
    advance: battleWithLevelUp("不屈"),
  })
  const sheet = openSlot(4, "欄位 4・被動")
  expect(sheet.queryByText("不屈")).not.toBeInTheDocument()

  await playTheLevelUp()

  expect(lastCardOf(sheet, "戰士")).toHaveTextContent("不屈")
})

// 規格「The second read fails」：重讀被拒絕時沒有錯誤訊息，印章與候選清單不變
test("AdventureSkillSlot_FailedSecondRead_KeepsTheSealsAndCandidates", async () => {
  await renderAdventure({
    getSkills: vi
      .fn()
      .mockResolvedValueOnce(overview())
      .mockRejectedValue(new TypeError("Failed to fetch")),
    advance: battleWithLevelUp("不屈"),
  })
  const before = cardNames(openSlot(1, "欄位 1・主動"))
  fireEvent.click(screen.getByRole("button", { name: "關閉" }))

  await playTheLevelUp()

  expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument()
  expect(sealTexts()[0]).toBe("爆氣")
  expect(cardNames(openSlot(1, "欄位 1・主動"))).toEqual(before)
})

// 規格「An ordinary level-up reads nothing」：沒有奧義的升級不重讀
test("AdventureSkillSlot_OrdinaryLevelUp_DoesNotReadTheSkillsAgain", async () => {
  const { api } = await renderAdventure({ advance: battleWithLevelUp(null) })

  await playTheLevelUp()

  expect(api.getSkills).toHaveBeenCalledTimes(1)
})
