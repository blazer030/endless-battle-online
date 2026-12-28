import { act, fireEvent, render, screen, within } from "@testing-library/react"
import { afterEach, beforeEach, expect, test, vi } from "vitest"
import { ApiError } from "../../api/client"
import type { BattleEvent, MoveVo, WaitEvent } from "../../game/battleEvents"
import { BuffVo } from "../../game/buffs"
import type { CharacterVo } from "../../game/character"
import { StageContext } from "../stage/stageContext"
import { AdventureScreen, type AdventureApi } from "./AdventureScreen"
import {
  advanceResponse,
  attack,
  createAdventureApi,
  encounter,
  heroSkill,
  hunter,
  levelUp,
  makeHunt,
  moveResponse,
  offlineResponse,
  openPlace,
  reward,
  world,
  fightOnEntry,
  skillOverview,
} from "./testing"
import { formatNumber } from "../../game/format"
import { LongPressMilliseconds } from "../../motion/timings"
import { pressBack } from "../../test/deviceBack"

// 假清單：每個地點都有自己的三層行進背景
vi.mock("../../render/marchLayers", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../../render/marchLayers")>()),
  marchLayers: (placeId: number) => ({
    far: `https://assets.test/${placeId}-far.webp`,
    mid: `https://assets.test/${placeId}-mid.webp`,
    ground: `https://assets.test/${placeId}-ground.webp`,
  }),
}))

type Options = {
  api?: AdventureApi
  character?: CharacterVo
  onCharacterChange?: (character: CharacterVo) => void
  onBack?: () => void
}

const renderAdventure = async ({
  api = createAdventureApi(),
  character = hunter,
  onCharacterChange = vi.fn(),
  onBack = vi.fn(),
}: Options = {}) => {
  render(
    <StageContext value={{ height: 624, scale: 1 }}>
      <AdventureScreen
        api={api}
        character={character}
        onCharacterChange={onCharacterChange}
        onAdventureSettled={vi.fn()}
        onBack={onBack}
      />
    </StageContext>,
  )
  await act(async () => {
    await vi.advanceTimersByTimeAsync(0)
  })
  return { api, onCharacterChange, onBack }
}

const advanceTime = (milliseconds: number) =>
  act(async () => {
    await vi.advanceTimersByTimeAsync(milliseconds)
  })

const never = () => new Promise<never>(() => {})

beforeEach(() => {
  vi.useFakeTimers()
  vi.setSystemTime(new Date("2026-12-05T03:00:00Z"))
})

afterEach(() => {
  vi.useRealTimers()
})

// 規格 Location bar and area pass
test("AdventureScreen_LocationBarShowsPlaceAndSubPlace", async () => {
  await renderAdventure()

  expect(screen.getByRole("button", { name: "開啟地圖" })).toHaveTextContent("中央平原・香茅綠地")
})

test("AdventureScreen_LocationBarShowsThePlaceAloneWithoutASubPlace", async () => {
  const city = { ...hunter, placeId: 7, placeName: "靜止之城", subPlace: null, subPlaceName: null }
  await renderAdventure({
    character: city,
    api: createAdventureApi({
      enterAdventure: vi.fn().mockResolvedValue(offlineResponse({ character: city })),
      advance: vi.fn().mockResolvedValue(advanceResponse({ character: city })),
    }),
  })

  expect(screen.getByRole("button", { name: "開啟地圖" })).toHaveTextContent(/^靜止之城$/)
})

// 規格 A place that used to be restricted：跟其他地點一樣只有一行
test("AdventureScreen_LocationBarHasOneLineInAPlaceThatUsedToBeRestricted", async () => {
  const cave = {
    ...hunter,
    placeId: 17,
    placeName: "廢棄洞窟",
    subPlace: 1,
    subPlaceName: "洞口",
  }
  await renderAdventure({
    character: cave,
    api: createAdventureApi({
      enterAdventure: vi.fn().mockResolvedValue(offlineResponse({ character: cave })),
      advance: vi.fn().mockResolvedValue(advanceResponse({ character: cave })),
    }),
  })

  expect(screen.getByRole("button", { name: "開啟地圖" })).toHaveTextContent(/^廢棄洞窟・洞口$/)
})

test("AdventureScreen_LocationBarOpensTheMap", async () => {
  await renderAdventure()

  fireEvent.click(screen.getByRole("button", { name: "開啟地圖" }))

  expect(screen.getByRole("region", { name: "地圖" })).toBeInTheDocument()
})

test("AdventureScreen_GearOpensTheSettings", async () => {
  await renderAdventure()

  fireEvent.click(screen.getByRole("button", { name: "冒險設定" }))

  expect(screen.getByRole("heading", { name: "冒險設定" })).toBeInTheDocument()
})

const attackElixir = BuffVo.create({
  kind: "Attack",
  multiplier: 1.05,
  startsAt: new Date("2026-12-05T02:40:00Z"),
  endsAt: new Date("2026-12-05T04:40:00Z"),
  itemId: "item-2257",
  itemName: "神力秘藥LV1",
})

// 規格 Location bar and area pass：加成列同城鎮；開著面板時不顯示
const bonuses = () => screen.getByRole("button", { name: "加成 1" })

test("AdventureScreen_ThePressedBonusRow_OpensTheBonusList", async () => {
  await renderAdventure({
    api: createAdventureApi({ getBuffs: vi.fn().mockResolvedValue([attackElixir]) }),
  })
  expect(bonuses()).toHaveTextContent("01:40")

  fireEvent.click(bonuses())
  expect(screen.getByRole("list", { name: "生效中的加成" })).toHaveTextContent("神力秘藥LV1")

  fireEvent.click(bonuses())
  expect(screen.queryByRole("list", { name: "生效中的加成" })).not.toBeInTheDocument()
})

// 規格 Only one list is open；清單在播放中不會自己關，開別頁時收起
test("AdventureScreen_BonusesAndMissions_OpenOneAtATime", async () => {
  const settled = {
    activeMissions: [makeHunt(3)],
  }
  await renderAdventure({
    api: createAdventureApi({
      getBuffs: vi.fn().mockResolvedValue([attackElixir]),
      enterAdventure: vi.fn().mockResolvedValue(offlineResponse(settled)),
      advance: vi.fn().mockResolvedValue(advanceResponse(settled)),
    }),
  })
  const bonusList = () => screen.queryByRole("list", { name: "生效中的加成" })
  const missionList = () => screen.queryByRole("list", { name: "手邊的任務" })
  const plaque = () => screen.getByRole("button", { name: "任務 1" })

  fireEvent.click(bonuses())
  fireEvent.click(plaque())
  expect(bonusList()).toBeNull()
  expect(missionList()).toHaveTextContent("新人入門1")
  await advanceTime(3_000)
  expect(missionList()).not.toBeNull()

  fireEvent.click(bonuses())
  expect(missionList()).toBeNull()
  expect(bonusList()).not.toBeNull()

  fireEvent.click(screen.getByRole("button", { name: "冒險設定" }))
  expect(bonusList()).toBeNull()
})

test("AdventureScreen_KeepsTheBonusRowLoaded_AcrossAPage", async () => {
  const { api } = await renderAdventure({
    api: createAdventureApi({ getBuffs: vi.fn().mockResolvedValue([attackElixir]) }),
  })

  fireEvent.click(screen.getByRole("button", { name: "冒險設定" }))
  fireEvent.click(screen.getByRole("button", { name: "冒險" }))

  expect(bonuses()).toHaveTextContent("01:40")
  expect(vi.mocked(api.getBuffs)).toHaveBeenCalledTimes(1)
})

// 規格 Before the first response
test("AdventureScreen_BeforeTheFirstResponseNumbersAreBlankAndBackWorks", async () => {
  const { onBack } = await renderAdventure({
    api: createAdventureApi({ enterAdventure: vi.fn(never) }),
  })

  const status = screen.getByRole("region", { name: "角色狀態" })
  expect(within(status).getByLabelText("金錢")).toHaveTextContent(/^$/)
  for (const name of ["HP", "SP", "經驗"])
    expect(within(status).getByRole("meter", { name })).toHaveTextContent(new RegExp(`^${name}$`))
  expect(screen.getByRole("status", { name: "讀取中" })).toBeInTheDocument()
  // 印章也空白，空欄不寫「空」
  // 讀取中的印章只有框，不放圖示
  for (const seal of within(screen.getByRole("group", { name: "戰鬥技能欄位" })).getAllByRole(
    "button",
  )) {
    expect(seal).toHaveTextContent(/^$/)
    expect(seal.querySelector("img")).toBeNull()
  }

  fireEvent.click(screen.getByRole("button", { name: "城鎮" }))
  expect(onBack).toHaveBeenCalledOnce()
})

test("AdventureScreen_ShowsTheNumbersOnceTheFirstResponseArrives", async () => {
  await renderAdventure()

  const status = screen.getByRole("region", { name: "角色狀態" })
  expect(within(status).getByLabelText("金錢")).toHaveTextContent("12,480")
  expect(within(status).getByRole("meter", { name: "HP" })).toHaveTextContent(
    `${hunter.healthPoints} / ${hunter.stats.maxHealthPoints}`,
  )
  expect(screen.queryByRole("status", { name: "讀取中" })).not.toBeInTheDocument()
})

// 規格 Unstable connection
test("AdventureScreen_ShowsTheUnstableCapsuleUntilTheNextSuccess", async () => {
  await renderAdventure({
    api: createAdventureApi({
      advance: vi
        .fn()
        .mockRejectedValueOnce(new TypeError("Failed to fetch"))
        .mockResolvedValue(advanceResponse()),
    }),
  })

  // 進場不用等：第一個 advance 立刻送出
  await advanceTime(0)
  expect(screen.getByText("連線不穩，稍後自動重試").closest("[role=status]")).not.toBeNull()

  await advanceTime(10_000)
  expect(screen.queryByText("連線不穩，稍後自動重試")).not.toBeInTheDocument()
})

// 規格 A conflict shows nothing
test("AdventureScreen_ConflictShowsNoCapsule", async () => {
  await renderAdventure({
    api: createAdventureApi({ advance: vi.fn().mockRejectedValue(new ApiError(409)) }),
  })

  await advanceTime(10_000)

  expect(screen.queryByText("連線不穩，稍後自動重試")).not.toBeInTheDocument()
})

// 離開冒險頁時 advance 還在路上、之後才回 409：離開後什麼都不再送
test("AdventureScreen_SendsNothingAfterLeavingWhileAnAdvanceIsInFlight", async () => {
  let rejectAdvance: (reason: unknown) => void = () => {}
  const advance = vi
    .fn()
    .mockImplementationOnce(
      () =>
        new Promise((_resolve, reject) => {
          rejectAdvance = reject
        }),
    )
    .mockRejectedValue(new ApiError(409))
  const api = createAdventureApi({ advance })
  const { unmount } = render(
    <StageContext value={{ height: 624, scale: 1 }}>
      <AdventureScreen
        api={api}
        character={hunter}
        onCharacterChange={vi.fn()}
        onAdventureSettled={vi.fn()}
        onBack={vi.fn()}
      />
    </StageContext>,
  )
  await advanceTime(0)
  expect(advance).toHaveBeenCalledTimes(1)

  unmount()
  await act(async () => {
    rejectAdvance(new ApiError(409))
  })
  await advanceTime(30_000)

  expect(advance).toHaveBeenCalledTimes(1)
  expect(api.enterAdventure).toHaveBeenCalledTimes(1)
})

// 規格 Status box
const statusBox = () => screen.getByRole("region", { name: "角色狀態" })

test("AdventureStatus_ShowsIdentityMoneyAndThreeBars", async () => {
  await renderAdventure()

  const status = statusBox()
  expect(status).toHaveTextContent("收尾者")
  expect(status).toHaveTextContent(`${hunter.jobName} Lv 9`)
  expect(within(status).getByLabelText("金錢")).toHaveTextContent("12,480")
  expect(within(status).getByRole("meter", { name: "SP" })).toHaveTextContent(
    `${hunter.manaPoints} / ${hunter.stats.maxManaPoints}`,
  )
  expect(within(status).getByRole("meter", { name: "經驗" })).toHaveTextContent(
    `${hunter.experience} / ${formatNumber(hunter.nextLevelExperience)}`,
  )
})

// 規格 Money changes when the reward is played
test("AdventureStatus_MoneyChangesWhenTheRewardIsPlayed", async () => {
  const rewarded = { ...hunter, money: 12_515 }
  await renderAdventure({
    api: createAdventureApi({
      advance: fightOnEntry({
        character: rewarded,
        events: [encounter(), reward({ atSeconds: 2, money: 35 })],
      }),
    }),
  })
  expect(within(statusBox()).getByLabelText("金錢")).toHaveTextContent("12,480")

  // 獎勵在 2 秒播出；停在時間線結尾之前，不碰「走完就要下一批」的邊界
  await advanceTime(2_500)

  expect(within(statusBox()).getByLabelText("金錢")).toHaveTextContent("12,515")
})

// 規格 Battle log reports proficiency with the level-up：一場連升 12 級（Lv 3 → 15）交給舞台的是一組，
// 「升級！」只演一次、狀態欄的 Lv 從 3 直接到 15、HP／SP 補滿
test("AdventureScreen_ConsecutiveLevelUpsReachTheStageOnce", async () => {
  const levelled = { ...hunter, level: 15 }
  const levelUps = Array.from({ length: 12 }, (_, index) =>
    levelUp({ atSeconds: 2, newLevel: 4 + index }),
  )
  await renderAdventure({
    character: { ...hunter, level: 3 },
    api: createAdventureApi({
      advance: fightOnEntry({ character: levelled, events: [encounter(), ...levelUps] }),
    }),
  })
  await advanceTime(1_000)
  expect(within(statusBox()).getByText("Lv 3")).toBeInTheDocument()
  expect(within(statusBox()).getByRole("meter", { name: "HP" })).toHaveTextContent("317 / 600")

  await advanceTime(1_500)

  expect(screen.getAllByText("升級！")).toHaveLength(1)
  expect(within(statusBox()).getByText("Lv 15")).toBeInTheDocument()
  expect(within(statusBox()).getByRole("meter", { name: "HP" })).toHaveTextContent("600 / 600")
  expect(within(statusBox()).getByRole("meter", { name: "SP" })).toHaveTextContent("106 / 106")
})

// 規格 SP follows a skill
test("AdventureStatus_ManaFollowsTheHerosSkill", async () => {
  await renderAdventure({
    api: createAdventureApi({
      advance: fightOnEntry({ events: [encounter(), heroSkill({ manaPointsAfter: 80 })] }),
    }),
  })

  await advanceTime(3_000)

  expect(within(statusBox()).getByRole("meter", { name: "SP" })).toHaveTextContent("80 / 106")
})

// 規格 Skill rail
const seals = () =>
  within(screen.getByRole("group", { name: "戰鬥技能欄位" }))
    .getAllByRole("button")
    .map((seal) => seal.textContent)

// 規格 Skill rail「Seals show icons」：有技能的格子放圖示、以技能名稱為名稱，空欄寫「空」
test("AdventureSkillRail_SealsAreNamedAfterTheirSkillsOrEmpty", async () => {
  await renderAdventure()

  const buttons = within(screen.getByRole("group", { name: "戰鬥技能欄位" })).getAllByRole("button")
  expect(buttons.map((button) => button.getAttribute("aria-label"))).toEqual([
    "爆氣",
    "破滅一擊",
    "空",
    "正義火雷",
    "空",
  ])
  expect(seals()).toEqual(["", "", "空", "", "空"])
  expect(buttons[0]!.querySelector("img")).toHaveAttribute("data-asset", "skills/skill-1")
  expect(buttons[2]!.querySelector("img")).toBeNull()
})

const seal = (slot: number) =>
  within(screen.getByRole("group", { name: "戰鬥技能欄位" })).getAllByRole("button")[slot - 1]!

// 規格 A cast makes its seal glow
test("AdventureSkillRail_TheCastSkillsSealGlows", async () => {
  await renderAdventure({
    api: createAdventureApi({
      advance: fightOnEntry({
        events: [encounter(), heroSkill({ skillId: "skill-2", skillName: "破滅一擊" })],
      }),
    }),
  })

  await advanceTime(1_100)

  expect(seal(2)).toHaveClass("adventure-seal--glowing")
  for (const other of [1, 3, 4, 5]) expect(seal(other)).not.toHaveClass("adventure-seal--glowing")

  await advanceTime(800)
  expect(seal(2)).not.toHaveClass("adventure-seal--glowing")
})

// 怪物施展同一個技能時，主角的印章不發光
test("AdventureSkillRail_StaysDark_WhenTheMonsterCasts", async () => {
  await renderAdventure({
    api: createAdventureApi({
      advance: fightOnEntry({
        events: [encounter(), heroSkill({ caster: "Monster", skillId: "skill-2" })],
      }),
    }),
  })

  await advanceTime(1_100)

  expect(seal(2)).not.toHaveClass("adventure-seal--glowing")
})

// 規格「Seals show the cooldown of their skill」：數字、可及名稱與冷卻完的閃光；沒有技能的格子不顯示
test("AdventureSkillRail_SealsShowTheCooldown", async () => {
  const round = (
    atSeconds: number,
    skillCooldowns: {
      slot: number
      skillId: string
      remainingRounds: number
      totalRounds: number
    }[],
  ): BattleEvent => ({
    type: "round",
    atSeconds,
    round: atSeconds,
    skillCooldowns,
  })
  const cooldown = (slot: number, remainingRounds: number) => ({
    slot,
    skillId: `skill-${slot}`,
    remainingRounds,
    totalRounds: 3,
  })
  await renderAdventure({
    api: createAdventureApi({
      advance: fightOnEntry({
        events: [
          encounter(),
          heroSkill({
            atSeconds: 1,
            skillId: "skill-2",
            skillName: "破滅一擊",
            slot: 2,
            cooldownRounds: 3,
          }),
          round(3, [cooldown(2, 1), cooldown(3, 2)]),
          round(5, []),
          round(7, []),
        ],
      }),
    }),
  })

  await advanceTime(1_100)
  expect(seals()).toEqual(["", "3", "空", "", "空"])
  expect(seal(2)).toHaveAccessibleName("破滅一擊，冷卻 3 回合")
  expect(seal(1)).toHaveAccessibleName("爆氣")

  await advanceTime(2_000)
  expect(seals()).toEqual(["", "1", "空", "", "空"])
  expect(seal(3)).toHaveAccessibleName("空")

  await advanceTime(2_000)
  expect(seals()).toEqual(["", "", "空", "", "空"])
  expect(seal(2)).toHaveAccessibleName("破滅一擊")
  expect(seal(2)).toHaveClass("adventure-seal--ready")
  expect(seal(1)).not.toHaveClass("adventure-seal--ready")

  await advanceTime(2_000)
  expect(seal(2)).not.toHaveClass("adventure-seal--ready")
})

// 規格 Tooltip shows the skill information
test("AdventureSkillRail_HoverShowsTheTooltip", async () => {
  const ruin = skillOverview.skills[1]
  await renderAdventure({
    api: createAdventureApi({
      getSkills: vi.fn().mockResolvedValue({
        ...skillOverview,
        jobs: [
          {
            jobId: "job-6",
            jobName: "戰士",
            tier: 1,
            current: true,
            skills: [
              {
                ...ruin,
                mastery: false,
                rows: [
                  { kind: "Role", text: "攻擊" },
                  { kind: "Trigger", text: "機率 100%" },
                  { kind: "Cost", text: "SP 10" },
                  { kind: "Effect", text: "造成 156% 物理傷害" },
                  { kind: "Cooldown", text: "5 回合" },
                ],
              },
            ],
          },
        ],
      }),
    }),
  })

  fireEvent.pointerEnter(seal(2), { pointerType: "mouse" })

  const tooltip = screen.getByRole("tooltip")
  expect(tooltip).toHaveTextContent("破滅一擊")
  expect(tooltip).toHaveTextContent("Lv 3")
  expect(within(tooltip).getByTestId("skill-facts")).toHaveTextContent(
    /^機率 100%消耗 SP 10冷卻 5 回合$/,
  )
  expect(within(tooltip).getByTestId("skill-effect")).toHaveTextContent(/^造成 156% 物理傷害$/)

  fireEvent.pointerLeave(seal(2), { pointerType: "mouse" })
  expect(screen.queryByRole("tooltip")).not.toBeInTheDocument()
})

test("AdventureSkillRail_PressAndHoldShowsTheTooltipWithoutOpeningTheSheet", async () => {
  await renderAdventure()

  fireEvent.pointerDown(seal(1), { pointerType: "touch" })
  await advanceTime(LongPressMilliseconds)
  expect(screen.getByRole("tooltip")).toHaveTextContent("爆氣")

  fireEvent.pointerUp(seal(1), { pointerType: "touch" })
  fireEvent.click(seal(1))
  expect(screen.queryByRole("tooltip")).not.toBeInTheDocument()
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument()
})

test("AdventureSkillRail_ReleasingBeforeTheHoldShowsNoTooltip", async () => {
  await renderAdventure()

  fireEvent.pointerDown(seal(1), { pointerType: "touch" })
  await advanceTime(LongPressMilliseconds - 100)
  fireEvent.pointerUp(seal(1), { pointerType: "touch" })
  await advanceTime(LongPressMilliseconds)

  expect(screen.queryByRole("tooltip")).not.toBeInTheDocument()
})

test("AdventureSkillRail_MovingOffTheSealBeforeTheHoldShowsNoTooltip", async () => {
  await renderAdventure()

  fireEvent.pointerDown(seal(1), { pointerType: "touch" })
  await advanceTime(LongPressMilliseconds - 100)
  fireEvent.pointerLeave(seal(1), { pointerType: "touch" })
  await advanceTime(LongPressMilliseconds)

  expect(screen.queryByRole("tooltip")).not.toBeInTheDocument()
})

test("AdventureSkillRail_EmptySealsHaveNoTooltip", async () => {
  await renderAdventure()

  fireEvent.pointerEnter(seal(3), { pointerType: "mouse" })

  expect(screen.queryByRole("tooltip")).not.toBeInTheDocument()
})

test("AdventureSkillRail_ClickingASealOpensTheSkillPageOnThatSlot", async () => {
  await renderAdventure()

  fireEvent.click(seal(2))

  expect(screen.getByRole("group", { name: "這一格的技能" })).toHaveTextContent("破滅一擊")
})

// 技能總覽讀不到：印章空白、點了不開面板
test("AdventureSkillRail_WithoutTheSkillOverviewSealsAreBlankAndInert", async () => {
  await renderAdventure({
    api: createAdventureApi({ getSkills: vi.fn().mockRejectedValue(new TypeError("Failed")) }),
  })

  expect(seals()).toEqual(["", "", "", "", ""])
  fireEvent.click(seal(2))
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument()
})

// 規格 Attack and escape sentences
test("AdventureScreen_LogsTheAttackWithTheMonsterAndTheEscapeWithTheHeroName", async () => {
  await renderAdventure({
    api: createAdventureApi({
      advance: fightOnEntry({
        events: [
          encounter({ atSeconds: 0 }),
          attack({ atSeconds: 0, damage: 74 }),
          { type: "escape", atSeconds: 0.4 },
        ],
      }),
    }),
  })

  await advanceTime(1_000)

  const log = within(screen.getByRole("region", { name: "戰報" }))
  expect(log.getByText("你攻擊史萊姆，造成 74 點傷害。")).toBeInTheDocument()
  expect(log.getByText("收尾者 逃跑成功。")).toBeInTheDocument()
})

const logLines = () =>
  within(screen.getByRole("region", { name: "戰報" }))
    .queryAllByRole("listitem")
    .map((line) => line.textContent)
    .toReversed()
const summaryLines = () => logLines().filter((line) => line?.startsWith("離開期間戰鬥"))
const oneFight = (summary = { fights: 1, wins: 1 }) => ({
  events: [
    encounter({ atSeconds: 0 }),
    { type: "defeat", atSeconds: 0.5, loser: "Monster" } as const,
    { type: "interval", atSeconds: 0.5, waitSeconds: 1 } as const,
  ],
  summary,
})
const awayFor13Fights = {
  summary: { fights: 13, wins: 13, experience: 4_200, money: 1_350 },
  eventsCoverAll: false,
  waitSecondsLeft: 4,
  waitEvent: { type: "interval", atSeconds: 0, waitSeconds: 5 } as const,
}

// 規格 Entering shows nothing from the time away：進場回應 13 場、沒有事件：戰報只多一行摘要，沒有任何一場的明細
test("shows the fights fought while away as one summary line", async () => {
  await renderAdventure({
    api: createAdventureApi({
      enterAdventure: vi.fn().mockResolvedValue(offlineResponse(awayFor13Fights)),
      advance: vi.fn(never),
    }),
  })
  await advanceTime(2_000)

  expect(logLines()).toEqual(["離開期間戰鬥 13 場（勝 13）、獲得經驗 4,200、金錢 1,350。"])
})

// 規格 Nothing was left out：advance 帶它唯一一場的事件、eventsCoverAll 為 true：不寫摘要行
test("writes no summary line when the response carries all its fights", async () => {
  await renderAdventure({ api: createAdventureApi({ advance: fightOnEntry(oneFight()) }) })
  await advanceTime(1_000)

  expect(logLines()).toContain("遭遇 史萊姆！")
  expect(summaryLines()).toEqual([])
})

// 規格 Watching writes no summary line：一直看著連打十場、每個請求都成功：戰報是那十場，沒有摘要行
test("writes no summary line while watching fight after fight", async () => {
  const api = createAdventureApi({
    advance: vi.fn(() => Promise.resolve(advanceResponse(oneFight()))),
  })
  await renderAdventure({ api })
  for (let step = 0; step < 32; step++) await advanceTime(500)

  expect(vi.mocked(api.advance).mock.calls.length).toBeGreaterThanOrEqual(10)
  expect(logLines().filter((line) => line === "遭遇 史萊姆！").length).toBeGreaterThanOrEqual(10)
  expect(summaryLines()).toEqual([])
})

// 規格 Coming back to the page shows nothing from the time hidden：隱藏 2 分鐘後回到前景送 enterAdventure；
// 隱藏期間的戰鬥只成為一行摘要，隱藏前收到的那一場照收到的播
test("shows the fights fought while hidden as one summary line", async () => {
  const enterAdventure = vi
    .fn()
    .mockResolvedValueOnce(offlineResponse())
    .mockResolvedValue(offlineResponse(awayFor13Fights))
  const api = createAdventureApi({
    enterAdventure,
    advance: vi.fn().mockResolvedValueOnce(advanceResponse(oneFight())).mockImplementation(never),
  })
  await renderAdventure({ api })
  await advanceTime(1_000)

  Object.defineProperty(document, "visibilityState", { configurable: true, value: "hidden" })
  document.dispatchEvent(new Event("visibilitychange"))
  await advanceTime(120_000)
  Object.defineProperty(document, "visibilityState", { configurable: true, value: "visible" })
  document.dispatchEvent(new Event("visibilitychange"))
  await advanceTime(1_000)
  Reflect.deleteProperty(document, "visibilityState")

  expect(enterAdventure).toHaveBeenCalledTimes(2)
  expect(logLines()).toEqual([
    "遭遇 史萊姆！",
    "史萊姆倒下了。",
    "離開期間戰鬥 13 場（勝 13）、獲得經驗 4,200、金錢 1,350。",
  ])
})

// 移動到中央平原・綠風草地
const movedHunter = { ...hunter, subPlace: 2, subPlaceName: "綠風草地" }

const moveAway = async () => {
  const panel = await openPlace(/^中央平原/)
  fireEvent.click(panel.getByRole("button", { name: /綠風草地/ }))
  fireEvent.click(panel.getByRole("button", { name: "前往" }))
  await advanceTime(0)
}

const restPlate = () => document.querySelector(".adventure-wait-plate")?.textContent ?? null
// 舞台上看不到牌子（住宿牌、下一場）；還沒出現的牌子節點已經在，只是看不見
const plate = () =>
  within(document.querySelector<HTMLElement>(".adventure-stage")!).queryByRole("status")
const expectNoPlate = () => expect(plate()).toBeNull()
// 住宿中的舞台：主角的位置立刻是床
const expectHeroInBed = () => {
  expect(screen.getByRole("img", { name: "床" })).toBeInTheDocument()
  expect(screen.queryByRole("img", { name: "主角" })).toBeNull()
}
// 主角的戰鬥圖載入好、畫了下一幀之後是行走格
const expectHeroWalking = async () => {
  fireEvent.load(document.querySelector(".adventure-hero img")!)
  await advanceTime(20)
  expect(screen.getByRole("img", { name: "主角" }).dataset.frame).toBe("2")
}

const fallenRest = {
  type: "rest",
  atSeconds: 1.5,
  cost: 0,
  experiencePenalty: false,
  waitSeconds: 20,
  defeated: true,
} as const

const adventureWith = (events: BattleEvent[], moved: MoveVo) => {
  const moveTo = vi.fn().mockResolvedValue(moved)
  return createAdventureApi({
    getWorld: vi.fn().mockResolvedValue(world()),
    moveTo,
    // 進場後立刻要的那一場帶 events；移動後再要下一批時，伺服器那邊已經在新的地點
    advance: vi
      .fn(() =>
        Promise.resolve(
          advanceResponse({ character: moveTo.mock.calls.length > 0 ? moved.character : hunter }),
        ),
      )
      .mockResolvedValueOnce(advanceResponse({ events })),
  })
}

const enteringWith = (waitSecondsLeft: number, waitEvent: WaitEvent | null) =>
  createAdventureApi({
    enterAdventure: vi.fn().mockResolvedValue(offlineResponse({ waitSecondsLeft, waitEvent })),
  })

// 規格 Returning to the adventure while resting after a defeat
test("resumes the rest after a defeat on entering", async () => {
  const { api } = await renderAdventure({ api: enteringWith(12, { ...fallenRest, atSeconds: 0 }) })

  expectHeroInBed()
  expect(restPlate()).toContain("倒下了")
  expect(restPlate()).toContain("12")
  await advanceTime(1_000)
  expect(restPlate()).toContain("11")
  // 10 秒的輪詢之外，等待走完立刻再要一次
  await advanceTime(10_900)
  const polled = vi.mocked(api.advance).mock.calls.length
  await advanceTime(200)
  expect(api.advance).toHaveBeenCalledTimes(polled + 1)
})

// 規格 adventure-screen「Resuming into a rest」：一般住宿也一進來就是床
test("resumes an ordinary rest in bed on entering", async () => {
  await renderAdventure({
    api: enteringWith(12, { ...fallenRest, atSeconds: 0, defeated: false }),
  })

  expectHeroInBed()
  expect(restPlate()).toContain("旅館休息")
  expect(restPlate()).toContain("12")
})

// 進場時同時帶傭兵戰報：傭兵那行照樣寫進戰報，住宿牌不必等它播完才出現
test("resumes the rest at once when the response also carries a mercenary report", async () => {
  await renderAdventure({
    api: createAdventureApi({
      enterAdventure: vi.fn().mockResolvedValue(
        offlineResponse({
          waitSecondsLeft: 12,
          waitEvent: { ...fallenRest, atSeconds: 0 },
          mercenary: {
            name: "巴頓",
            fights: 120,
            wins: 104,
            experience: 40,
            money: 7,
            levelsGained: 0,
            remaining: 97,
            dismissed: false,
            recent: [],
          },
        }),
      ),
    }),
  })

  expect(restPlate()).toContain("倒下了")
  expect(restPlate()).toContain("12")
  await advanceTime(500)
  expect(screen.getByRole("region", { name: "戰報" })).toHaveTextContent("【傭兵】巴頓")
})

// 規格 Returning while waiting for the next fight
test("counts down to the next fight on entering", async () => {
  const { api } = await renderAdventure({
    api: enteringWith(3, { type: "interval", atSeconds: 0, waitSeconds: 5 }),
  })

  expect(plate()).toHaveTextContent("下一場3")
  await expectHeroWalking()
  await advanceTime(1_000)
  expect(plate()).toHaveTextContent("下一場2")
  await advanceTime(1_880)
  expect(api.advance).not.toHaveBeenCalled()
  await advanceTime(200)
  expect(api.advance).toHaveBeenCalledTimes(1)
})

// 規格 battle-pacing「Entering with only a summary to show」：只多一行摘要、牌子從 4 數起，剩下的 4 秒走完才要下一場
test("writes the summary and counts down when only a summary comes back", async () => {
  const { api } = await renderAdventure({
    api: createAdventureApi({
      enterAdventure: vi.fn().mockResolvedValue(
        offlineResponse({
          ...awayFor13Fights,
          summary: { fights: 30, wins: 30, experience: 9_600, money: 3_100 },
        }),
      ),
    }),
  })
  await advanceTime(500)

  expect(logLines()).toEqual(["離開期間戰鬥 30 場（勝 30）、獲得經驗 9,600、金錢 3,100。"])
  expect(plate()).toHaveTextContent("下一場4")
  await advanceTime(3_400)
  expect(api.advance).not.toHaveBeenCalled()
  await advanceTime(200)
  expect(api.advance).toHaveBeenCalledTimes(1)
})

// 規格 battle-pacing「The adventure screen resumes a wait it did not see begin」：
// 住宿到一半離開畫面，回來時已經在等下一場，主角又走起來、換成下一場的牌子
test("marches again when the page comes back to a wait after a rest", async () => {
  const enterAdventure = vi
    .fn()
    .mockResolvedValueOnce(
      offlineResponse({ waitSecondsLeft: 12, waitEvent: { ...fallenRest, defeated: false } }),
    )
    .mockResolvedValue(
      offlineResponse({
        waitSecondsLeft: 5,
        waitEvent: { type: "interval", atSeconds: 0, waitSeconds: 5 },
      }),
    )
  await renderAdventure({
    api: createAdventureApi({ enterAdventure, advance: vi.fn().mockImplementation(never) }),
  })
  expectHeroInBed()
  // 床底下的主角是待機格：行進停著，背景才不會在住宿時捲動
  fireEvent.load(document.querySelector(".adventure-hero img")!)
  await advanceTime(20)
  expect(screen.getByRole("img", { name: "主角", hidden: true }).dataset.frame).toBe("0")

  Object.defineProperty(document, "visibilityState", { configurable: true, value: "hidden" })
  document.dispatchEvent(new Event("visibilitychange"))
  await advanceTime(60_000)
  Object.defineProperty(document, "visibilityState", { configurable: true, value: "visible" })
  document.dispatchEvent(new Event("visibilitychange"))
  await advanceTime(100)
  Reflect.deleteProperty(document, "visibilityState")

  expect(plate()).toHaveTextContent("下一場5")
  expect(screen.queryByRole("img", { name: "床" })).toBeNull()
  await expectHeroWalking()
})

// 規格 battle-pacing「Entering while an idle battle is under way」：沒在看的最後一場還有 3 秒才打完、之後間隔 5 秒：
// 那一場不播，牌子從 8 數起，8 秒走完才送 advance
test("counts down 8 seconds when entering during an idle battle", async () => {
  const { api } = await renderAdventure({
    api: enteringWith(8, { type: "interval", atSeconds: 0, waitSeconds: 5 }),
  })

  expect(plate()).toHaveTextContent("下一場8")
  expect(logLines()).toEqual([])
  await advanceTime(7_900)
  expect(api.advance).not.toHaveBeenCalled()
  await advanceTime(200)
  expect(api.advance).toHaveBeenCalledTimes(1)
  expect(logLines()).toEqual([])
})

// 規格 One request, one fight：收到的一場加等待共 12 秒，播放中第 10 秒的輪詢不多送 advance，第 12 秒播完才要下一場
test("sends no extra advance while a long fight is still playing", async () => {
  const api = createAdventureApi({
    advance: fightOnEntry({
      events: [
        encounter({ atSeconds: 0 }),
        { type: "defeat", atSeconds: 7, loser: "Monster" },
        { type: "interval", atSeconds: 7, waitSeconds: 5 },
      ],
    }),
  })
  await renderAdventure({ api })
  expect(api.advance).toHaveBeenCalledTimes(1)

  await advanceTime(10_100)
  expect(api.advance).toHaveBeenCalledTimes(1)
  await advanceTime(2_000)
  expect(api.advance).toHaveBeenCalledTimes(2)
})

// 規格 adventure-screen「A second window shows the state without the fight」：另一個視窗開了那一場，advance 回沒有事件、還要等 4 秒：
// 狀態照回應更新、牌子從 4 數起，戰報不寫那一場
test("shows the state without the fight when another window opened it", async () => {
  const afterTheOtherWindow = { ...hunter, money: 12_515, healthPoints: 280 }
  await renderAdventure({
    api: createAdventureApi({
      advance: vi.fn().mockResolvedValueOnce(
        advanceResponse({
          character: afterTheOtherWindow,
          waitSecondsLeft: 4,
          waitEvent: { type: "interval", atSeconds: 0, waitSeconds: 5 },
        }),
      ),
    }),
  })
  await advanceTime(0)

  expect(within(statusBox()).getByLabelText("金錢")).toHaveTextContent("12,515")
  expect(plate()).toHaveTextContent("下一場4")
  expect(logLines()).toEqual([])
})

// 等待中另一個請求（回到前景的進場結算）回來的等待秒數不蓋掉正在走的等待，舞台也不重設；等待中第 10 秒的輪詢不送
test("keeps the wait in progress when another response reports a shorter one", async () => {
  const interval = { type: "interval", atSeconds: 1.5, waitSeconds: 20 } as const
  const api = createAdventureApi({
    enterAdventure: vi
      .fn()
      .mockResolvedValueOnce(offlineResponse())
      .mockResolvedValue(offlineResponse({ waitSecondsLeft: 3, waitEvent: interval })),
    advance: fightOnEntry({
      events: [
        encounter({ atSeconds: 0 }),
        { type: "defeat", atSeconds: 1, loser: "Monster" },
        interval,
      ],
    }),
  })
  await renderAdventure({ api })
  // 分兩段：間隔播出後先畫出牌子，倒數才開始
  await advanceTime(1_600)
  await advanceTime(8_400)
  await act(async () => {
    Object.defineProperty(document, "visibilityState", { configurable: true, value: "hidden" })
    document.dispatchEvent(new Event("visibilitychange"))
    Object.defineProperty(document, "visibilityState", { configurable: true, value: "visible" })
    document.dispatchEvent(new Event("visibilitychange"))
  })
  Reflect.deleteProperty(document, "visibilityState")
  await advanceTime(500)

  expect(api.enterAdventure).toHaveBeenCalledTimes(2)
  expect(api.advance).toHaveBeenCalledTimes(1)
  // 從 20 開始數，走了 8 秒多；重設的話會是 3
  expect(plate()).toHaveTextContent("下一場12")
  // 倒下淡出後已對輔助技術隱藏，節點還在就是舞台沒被重設
  expect(document.querySelector(".adventure-plate")).toHaveTextContent("史萊姆")
  // 間隔在 1.5 秒播出、等 20 秒：21.5 秒才要下一場
  await advanceTime(10_800)
  expect(api.advance).toHaveBeenCalledTimes(1)
  await advanceTime(400)
  expect(api.advance).toHaveBeenCalledTimes(2)
})

// 規格 A response with events ignores the reported wait
test("plays the events of a response that also reports a wait", async () => {
  await renderAdventure({
    api: createAdventureApi({
      advance: fightOnEntry({
        events: [
          encounter({ atSeconds: 0 }),
          attack({ atSeconds: 0.5 }),
          { type: "interval", atSeconds: 1, waitSeconds: 5 },
        ],
        waitSecondsLeft: 4,
        waitEvent: { type: "interval", atSeconds: 1, waitSeconds: 5 },
      }),
    }),
  })
  // 遭遇還沒播出前也不先擺牌子
  expectNoPlate()
  await advanceTime(100)

  expect(screen.getByRole("group", { name: "史萊姆" })).toBeInTheDocument()
  expectNoPlate()
})

// 規格 Moving while resting after a defeat
test("keeps the rest countdown after moving while fallen", async () => {
  const api = adventureWith(
    [encounter({ atSeconds: 0 }), { type: "defeat", atSeconds: 1, loser: "Player" }, fallenRest],
    moveResponse(movedHunter, 12),
  )
  await renderAdventure({ api })
  await advanceTime(2_000)
  expect(restPlate()).toContain("倒下了")

  await moveAway()

  expect(screen.getByRole("button", { name: "開啟地圖" })).toHaveTextContent("中央平原・綠風草地")
  expect(screen.queryByRole("group", { name: "史萊姆" })).not.toBeInTheDocument()
  expectHeroInBed()
  expect(restPlate()).toContain("倒下了")
  expect(restPlate()).toContain("12")
  await advanceTime(1_000)
  expect(restPlate()).toContain("11")
})

// 規格 Moving while waiting for the next fight
test("keeps counting down and fetches the next fight on time after moving while waiting", async () => {
  const api = adventureWith(
    [
      encounter({ atSeconds: 0 }),
      { type: "defeat", atSeconds: 1, loser: "Monster" },
      { type: "interval", atSeconds: 1.5, waitSeconds: 5 },
    ],
    moveResponse(movedHunter, 3),
  )
  await renderAdventure({ api })
  await advanceTime(2_000)
  expectNoPlate()

  await moveAway()

  expect(plate()).toHaveTextContent("下一場3")
  await expectHeroWalking()
  const sent = vi.mocked(api.advance).mock.calls.length
  await advanceTime(2_880)
  expect(api.advance).toHaveBeenCalledTimes(sent)
  await advanceTime(200)
  expect(api.advance).toHaveBeenCalledTimes(sent + 1)
})

// 規格 The move itself settles a lost fight
test("shows the rest reported by the move itself", async () => {
  const api = adventureWith([], moveResponse(movedHunter, 22, { ...fallenRest, atSeconds: 2 }))
  await renderAdventure({ api })

  await moveAway()

  expectHeroInBed()
  expect(restPlate()).toContain("倒下了")
  expect(restPlate()).toContain("22")
})

// 規格 adventure-screen「A stage with nothing played yet」：剛進頁面沒有等待，主角就在走
test("marches as soon as the page is entered", async () => {
  await renderAdventure({ api: createAdventureApi({ advance: vi.fn(never) }) })

  await expectHeroWalking()
})

// 地面層往左移了多少；讀圖後才開始畫，圖給得夠寬，不會折回
const loadMarchImages = (isWanted: (url: string) => boolean) => {
  for (const image of document.querySelectorAll<HTMLImageElement>(".adventure-march img")) {
    if (!isWanted(image.src)) continue
    Object.defineProperties(image, {
      naturalWidth: { value: 20_000, configurable: true },
      naturalHeight: { value: 821, configurable: true },
    })
    fireEvent.load(image)
  }
}
const isGeneric = (url: string) => url.includes("march-generic")
const marchLayerImages = () =>
  [...document.querySelectorAll<HTMLElement>(".adventure-march__layer")].map(
    (layer) => /([^/]+)\.webp/.exec(layer.style.backgroundImage)![1],
  )
const genericLayerImages = ["march-generic-far", "march-generic-mid", "march-generic-ground"]
// 最前面的地面層
const groundShift = () => {
  const strip = [...document.querySelectorAll<HTMLElement>(".adventure-march__layer")].at(-1)!
  return Number(/translateX\((.+)px\)/.exec(strip.style.transform)![1])
}

// 規格 adventure-screen「Marching between fights」：打到一半移動，站著的主角重新走起來，走過的距離歸零
test("marches again from the start after moving in the middle of a fight", async () => {
  const api = adventureWith(
    [encounter({ atSeconds: 0 }), { type: "defeat", atSeconds: 9, loser: "Monster" }],
    moveResponse(movedHunter, 0),
  )
  await renderAdventure({ api })
  await advanceTime(2_000)
  loadMarchImages(isGeneric)
  fireEvent.load(document.querySelector(".adventure-hero img")!)
  await advanceTime(20)
  expect(screen.getByRole("img", { name: "主角" }).dataset.frame).toBe("0")
  // 等速走到遭遇播出，再 0.5 秒停下，至少走了 16
  expect(groundShift()).toBeLessThanOrEqual(-16)

  await moveAway()
  await advanceTime(20)

  expect(groundShift()).toBeGreaterThan(-4)
  await expectHeroWalking()
})

// 規格 Moving with no wait left
test("shows no plate after moving with no wait left", async () => {
  const api = adventureWith(
    [
      encounter({ atSeconds: 0 }),
      { type: "defeat", atSeconds: 1, loser: "Monster" },
      { type: "interval", atSeconds: 1.5, waitSeconds: 5 },
    ],
    moveResponse(movedHunter, 0),
  )
  await renderAdventure({ api })
  await advanceTime(2_000)

  await moveAway()

  expectNoPlate()
})

// 規格 adventure-screen「The stage background is three layers that scroll with the march」：三層一起出現
test("draws the march background only once all three layers have loaded", async () => {
  await renderAdventure()

  loadMarchImages((url) => url.includes("march-generic-ground"))
  expect(marchLayerImages()).toEqual([])

  loadMarchImages(isGeneric)
  expect(marchLayerImages()).toEqual(genericLayerImages)
})

// 規格同上：回到去過的地點，當地的三層重新載到之前是通用的
test("shows the generic layers again when returning to a visited place", async () => {
  const api = adventureWith([], moveResponse({ ...hunter, placeId: 7 }, 0))
  await renderAdventure({ api })
  loadMarchImages(() => true)
  expect(marchLayerImages()).toEqual(["1-far", "1-mid", "1-ground"])
  await moveAway()
  vi.mocked(api.moveTo).mockResolvedValue(moveResponse(hunter, 0))

  await moveAway()

  expect(marchLayerImages()).toEqual(genericLayerImages)
  loadMarchImages(() => true)
  expect(marchLayerImages()).toEqual(["1-far", "1-mid", "1-ground"])
})

// 規格 adventure-screen「Which layers a place uses」
test("requests no battlefields picture", async () => {
  await renderAdventure()

  expect(document.querySelector(".adventure-march img")).not.toBeNull()
  expect(document.body.innerHTML).not.toContain("battlefields")
})

// 規格 device-back-key：地圖蓋著時，底下還開著的加成清單不算一層
test("AdventureScreen_DeviceBack_ClosesTheListThenLeaves", async () => {
  const { onBack } = await renderAdventure({
    api: createAdventureApi({ getBuffs: vi.fn().mockResolvedValue([attackElixir]) }),
  })
  fireEvent.click(bonuses())

  pressBack()
  expect(screen.queryByRole("list", { name: "生效中的加成" })).toBeNull()
  expect(onBack).not.toHaveBeenCalled()

  pressBack()
  expect(onBack).toHaveBeenCalledTimes(1)
})
