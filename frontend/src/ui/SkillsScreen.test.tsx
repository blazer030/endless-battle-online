import { act, render, screen, within } from "@testing-library/react"
import { PanelRefreshMilliseconds } from "../motion/timings"
import { user } from "../test/user"
import { expect, test, vi } from "vitest"
import { ApiError } from "../api/client"
import type { Skill, SkillOverviewVo } from "../game/skillOverview"
import { SkillsScreen, type SkillsApi } from "./SkillsScreen"

// 效果文字由後端依每級的條件、消耗、效果產生，畫面照樣顯示
const next = (overrides: Partial<NonNullable<Skill["next"]>> = {}) => ({
  level: 1,
  money: 500,
  proficiency: 300,
  summary: "機率 40%｜消耗 SP 5｜自己物攻 +1%，3 回合",
  canLearn: true,
  enoughMoney: true,
  enoughProficiency: true,
  ...overrides,
})

const skill = (overrides: Partial<Skill>): Skill => ({
  id: "burst",
  name: "爆氣",
  slotType: "Active",
  timing: "BeforeAttack",
  description: "提高物理攻擊力",
  icon: null,
  level: 0,
  maxLevel: 5,
  summary: null,
  taughtByCurrentJob: true,
  prerequisite: null,
  next: next(),
  ...overrides,
})

const overview: SkillOverviewVo = {
  jobId: "warrior",
  skillPoints: 1200,
  jobs: [],
  skills: [
    skill({}),
    skill({
      id: "iron-skin",
      name: "硬甲",
      slotType: "Passive",
      description: "提高物理防禦",
      level: 2,
      summary: "常駐｜自己物防 +2%",
      next: next({
        level: 3,
        summary: "常駐｜自己物防 +3%",
        money: 4500,
        canLearn: false,
        enoughMoney: false,
      }),
    }),
    skill({
      id: "combo",
      name: "連擊",
      level: 5,
      summary: "機率 80%｜消耗 SP 17｜物理連擊 6 次，3 回合",
      next: null,
    }),
    skill({
      id: "swift-shadow",
      name: "急影",
      slotType: "Passive",
      description: "提高敏捷",
      level: 1,
      summary: "常駐｜自己速度 +1%",
      next: next({ level: 2, summary: "常駐｜自己速度 +2%", money: 2000 }),
    }),
    skill({
      id: "heal",
      name: "治癒",
      description: "回復 HP",
      level: 1,
      summary: "HP 低於 50%｜消耗 SP 5｜回復 HP 智力×100%，1 回合｜冷卻 4 回合",
      next: next({
        level: 2,
        summary: "HP 低於 50%｜消耗 SP 8｜回復 HP 智力×137.5%，1 回合｜冷卻 4 回合",
        money: 2000,
      }),
    }),
    skill({
      id: "parry",
      name: "架式",
      slotType: "Passive",
      timing: "AfterHit",
      description: "命中後提高物理防禦",
      level: 1,
      summary: "機率 40%｜自己物防 +1%，2 回合｜冷卻 3 回合",
      next: next({ level: 2, summary: "機率 50%｜自己物防 +2%，2 回合｜冷卻 3 回合", money: 2000 }),
    }),
  ],
  slots: [{ slot: 4, skillId: "iron-skin" }],
}

const learned: SkillOverviewVo = {
  ...overview,
  skillPoints: 900,
  skills: overview.skills.map((entry) =>
    entry.id === "burst"
      ? {
          ...entry,
          level: 1,
          summary: "機率 40%｜消耗 SP 5｜自己物攻 +1%，3 回合",
          next: next({ level: 2, summary: "機率 50%｜消耗 SP 8｜自己物攻 +2%，3 回合" }),
        }
      : entry,
  ),
}

const createApi = (overrides: Partial<SkillsApi> = {}): SkillsApi => ({
  getSkills: vi.fn().mockResolvedValue(overview),
  setSkillSlots: vi.fn().mockResolvedValue(overview),
  ...overrides,
})

const renderScreen = (api: SkillsApi = createApi()) => {
  render(<SkillsScreen api={api} />)
  return { api }
}

test("SkillsScreen_SavesSlotsWithPutBody", async () => {
  const api = createApi({ getSkills: vi.fn().mockResolvedValue(learned) })
  renderScreen(api)

  // 主動欄顯示裝入技能目前等級的效果文字（空欄沒有）
  const slot1 = await screen.findByLabelText("欄位 1 技能")
  const row = slot1.parentElement as HTMLElement
  expect(within(row).queryByText(/機率/)).not.toBeInTheDocument()
  await user.selectOptions(slot1, "burst")
  expect(within(row).getByText("機率 40%｜消耗 SP 5｜自己物攻 +1%，3 回合")).toBeInTheDocument()
  const slot2 = screen.getByLabelText("欄位 2 技能")
  await user.selectOptions(slot2, "heal")
  expect(
    within(slot2.parentElement as HTMLElement).getByText(
      "HP 低於 50%｜消耗 SP 5｜回復 HP 智力×100%，1 回合｜冷卻 4 回合",
    ),
  ).toBeInTheDocument()
  await user.click(screen.getByRole("button", { name: "儲存欄位" }))

  expect(api.setSkillSlots).toHaveBeenCalledWith([
    { slot: 1, skillId: "burst" },
    { slot: 2, skillId: "heal" },
    { slot: 4, skillId: "iron-skin" },
  ])
  expect(await screen.findByText("欄位已儲存。")).toBeInTheDocument()
})

test("SkillsScreen_LocksTheLoadoutWhileSaving", async () => {
  const api = createApi({ setSkillSlots: vi.fn(() => new Promise<never>(() => {})) })
  renderScreen(api)

  await user.click(await screen.findByRole("button", { name: "儲存欄位" }))

  for (const slot of [1, 2, 3, 4, 5])
    expect(screen.getByLabelText(`欄位 ${slot} 技能`)).toBeDisabled()
  expect(screen.getByRole("button", { name: "儲存欄位" })).toBeDisabled()
})

// 主動欄列所有學過的主動技能、被動欄列所有學過的被動技能，都不限職業
test("SkillsScreen_OffersOnlyFittingSkillsPerSlot", async () => {
  renderScreen(createApi({ getSkills: vi.fn().mockResolvedValue(learned) }))

  const active = await screen.findByLabelText("欄位 2 技能")
  expect(
    within(active)
      .getAllByRole("option")
      .map((option) => option.textContent),
  ).toEqual(["（空）", "爆氣 Lv 1", "連擊 Lv 5", "治癒 Lv 1"])
  const passive = screen.getByLabelText("欄位 5 技能")
  expect(
    within(passive)
      .getAllByRole("option")
      .map((option) => option.textContent),
  ).toEqual(["（空）", "硬甲 Lv 2", "急影 Lv 1", "架式 Lv 1"])
})

test("SkillsScreen_DisablesSaveWhileLoadoutIsInvalid", async () => {
  renderScreen()

  await user.selectOptions(await screen.findByLabelText("欄位 5 技能"), "iron-skin")

  expect(screen.getByText("同一技能不能裝在兩個欄位")).toBeInTheDocument()
  expect(screen.getByRole("button", { name: "儲存欄位" })).toBeDisabled()
})

test("SkillsScreen_ShowsServerReasonsWhenSaveFails", async () => {
  const api = createApi({
    setSkillSlots: vi.fn().mockRejectedValue(new ApiError(400, ["ACTIVE_IN_PASSIVE_SLOT"])),
  })
  renderScreen(api)

  await user.click(await screen.findByRole("button", { name: "儲存欄位" }))

  expect(await screen.findByRole("alert")).toHaveTextContent("技能欄位不正確：被動欄只能放被動技能")
})

test("SkillsScreen_ReloadsWhenProficiencyChangesInBattle", async () => {
  vi.useFakeTimers()
  try {
    const api = createApi()
    const { rerender } = render(<SkillsScreen api={api} refreshSignal={0} />)
    await act(async () => {
      await vi.advanceTimersByTimeAsync(PanelRefreshMilliseconds)
    })
    expect(api.getSkills).toHaveBeenCalledTimes(1)

    rerender(<SkillsScreen api={api} refreshSignal={1} />)
    await act(async () => {
      await vi.advanceTimersByTimeAsync(0)
    })

    expect(api.getSkills).toHaveBeenCalledTimes(2)
  } finally {
    vi.useRealTimers()
  }
})

// 轉職與學技能搬到角色頁，舊外殼的技能分頁只留技能欄
test("SkillsScreen_ShowsOnlySkillSlots", async () => {
  const api = createApi()
  renderScreen(api)

  expect(await screen.findByRole("button", { name: "儲存欄位" })).toBeInTheDocument()
  for (const slot of [1, 2, 3, 4, 5])
    expect(screen.getByLabelText(`欄位 ${slot} 技能`)).toBeInTheDocument()
  expect(screen.queryByRole("heading", { name: "職業" })).not.toBeInTheDocument()
  expect(screen.queryByRole("heading", { name: "技能" })).not.toBeInTheDocument()
  expect(screen.queryByRole("button", { name: "轉職" })).not.toBeInTheDocument()
  expect(screen.queryByRole("button", { name: /學習|升級/ })).not.toBeInTheDocument()
})
