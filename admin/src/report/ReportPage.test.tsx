import { render, screen, waitFor, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { MemoryRouter } from "react-router"
import { afterEach, describe, expect, it, vi } from "vitest"
import { App } from "../App"
import type { BalanceReport } from "../api/report"
import type { components } from "../api/schema"
import { mockFetch } from "../test/fetchMock"

afterEach(() => {
  vi.unstubAllGlobals()
})

const emptyReport: BalanceReport = {
  assumptions: {
    seed: 1,
    simulatedHours: 8,
    skillLevel: "Max",
    duelsPerMonster: 100,
    sensitivityDuelsPerMonster: 50,
    statIncrease: 0.1,
    statProfile: "balanced",
    statProfiles: ["balanced", "strength"],
  },
  matchups: [],
  sensitivities: [],
}

type Matchup = BalanceReport["matchups"][number]

const plainMatchup = (jobId: string, jobName: string, values: Partial<Matchup>): Matchup => ({
  placeId: 1,
  placeName: "平原",
  restricted: false,
  statTotal: 5,
  jobId,
  jobName,
  winRate: 0.5,
  damagePerSecond: 10,
  roundsSurvived: 8,
  expPerHour: 1200,
  ...values,
})

// 平原一列：戰士與術士；只有戰士的勝率由參數決定
const reportWithWarriorWinRate = (winRate: number): BalanceReport => ({
  ...emptyReport,
  matchups: [
    plainMatchup("warrior", "戰士", { winRate, damagePerSecond: 25 }),
    plainMatchup("sorcerer", "術士", { winRate: 0.3, damagePerSecond: 31.5 }),
  ],
  sensitivities: [
    {
      jobId: "warrior",
      jobName: "戰士",
      stat: "strength",
      damagePerSecondChange: 0.1,
      roundsSurvivedChange: 0,
      winRateChange: 0.02,
    },
  ],
})

const renderReportPage = () =>
  render(
    <MemoryRouter initialEntries={["/reports"]}>
      <App />
    </MemoryRouter>,
  )

const plainRow = () => screen.getByText("平原").closest("tr")!

describe("ReportPage", () => {
  it("shows the win rate pivot by default and switches metric", async () => {
    mockFetch({
      "GET /admin/draft": { exists: false, valid: true, error: null },
      "POST /admin/reports": (body: { source: string }) =>
        body.source === "Draft" ? { status: 404 } : reportWithWarriorWinRate(0.6),
    })

    renderReportPage()

    expect(await screen.findByText("60%")).toBeInTheDocument()
    expect(within(plainRow()).getByText("30%")).toBeInTheDocument()

    await userEvent.click(screen.getByText("每秒傷害"))

    expect(within(plainRow()).getByText("25.0")).toBeInTheDocument()
    expect(within(plainRow()).getByText("31.5")).toBeInTheDocument()
  })

  it("shows the explanation of the selected metric", async () => {
    mockFetch({
      "GET /admin/draft": { exists: false, valid: true, error: null },
      "POST /admin/reports": (body: { source: string }) =>
        body.source === "Draft" ? { status: 404 } : reportWithWarriorWinRate(0.6),
    })

    renderReportPage()
    expect(
      await screen.findByText("對該地區的每隻怪各打 100 場，每場都從滿 HP、滿 SP 開始，贏的比例。"),
    ).toBeInTheDocument()

    await userEvent.click(screen.getByText("每秒傷害"))

    expect(screen.getByText("對怪物造成的傷害合計 ÷ 戰鬥秒數合計。")).toBeInTheDocument()
    expect(screen.queryByText(/贏的比例/)).not.toBeInTheDocument()
  })

  it("shows a loading state while the report is being computed", async () => {
    mockFetch({
      "GET /admin/draft": { exists: false, valid: true, error: null },
      "POST /admin/reports": (body: { source: string }) =>
        body.source === "Draft" ? { status: 404 } : reportWithWarriorWinRate(0.6),
    })

    renderReportPage()

    expect(await screen.findByText("計算中，約需十幾秒")).toBeInTheDocument()
    expect(await screen.findByText("60%")).toBeInTheDocument()
    expect(screen.queryByText("計算中，約需十幾秒")).not.toBeInTheDocument()
  })

  it("compares with the baseline when chosen", async () => {
    mockFetch({
      "GET /admin/draft": { exists: false, valid: true, error: null },
      "POST /admin/reports": (body: { source: string }) =>
        body.source === "Draft" ? { status: 404 } : reportWithWarriorWinRate(0.75),
      "GET /admin/reports/baseline?skillLevel=Max&statProfile=balanced": {
        savedAt: "2026-12-07T03:04:05+00:00",
        report: reportWithWarriorWinRate(0.6),
      },
    })

    renderReportPage()
    expect(await screen.findByText("75%")).toBeInTheDocument()

    await userEvent.click(await screen.findByText("基準"))

    const changed = await screen.findByText("60% → 75%")
    expect(changed.closest("[data-changed]")).not.toBeNull()
    expect(document.querySelectorAll("[data-changed]")).toHaveLength(1)
  })

  // 舊基準是七項時存的：多出來的能力（生命）不顯示、也不報錯，還在的能力照常比對
  it("ignores baseline sensitivities of stats that no longer exist", async () => {
    const sevenStatBaseline = reportWithWarriorWinRate(0.75)
    mockFetch({
      "GET /admin/draft": { exists: false, valid: true, error: null },
      "POST /admin/reports": (body: { source: string }) =>
        body.source === "Draft" ? { status: 404 } : reportWithWarriorWinRate(0.75),
      "GET /admin/reports/baseline?skillLevel=Max&statProfile=balanced": {
        savedAt: "2026-12-07T03:04:05+00:00",
        report: {
          ...sevenStatBaseline,
          sensitivities: [
            { ...sevenStatBaseline.sensitivities[0], damagePerSecondChange: 0.2 },
            { ...sevenStatBaseline.sensitivities[0], stat: "life", damagePerSecondChange: 0.4 },
          ],
        },
      },
    })

    renderReportPage()
    await userEvent.click(await screen.findByText("基準"))
    await userEvent.click(screen.getByRole("tab", { name: "能力敏感度" }))

    const table = await within(screen.getByRole("tabpanel", { name: "能力敏感度" })).findByRole(
      "table",
    )
    expect(within(table).getByRole("columnheader", { name: "力量" })).toBeInTheDocument()
    expect(within(table).queryByRole("columnheader", { name: /生命|life/ })).toBeNull()
    expect(within(table).getByText(/→/).closest("[data-changed]")).not.toBeNull()
    expect(screen.queryByText("基準讀取失敗")).toBeNull()
  })

  it("disables the baseline choice when none is saved", async () => {
    mockFetch({
      "GET /admin/draft": { exists: false, valid: true, error: null },
      "POST /admin/reports": (body: { source: string }) =>
        body.source === "Draft" ? { status: 404 } : reportWithWarriorWinRate(0.6),
      "GET /admin/reports/baseline?skillLevel=Max&statProfile=balanced": { status: 404 },
    })

    renderReportPage()
    expect(await screen.findByText("60%")).toBeInTheDocument()

    const choice = screen.getByText("基準").closest("label")!
    expect(choice.querySelector("input")).toBeDisabled()
    // 只有「沒有草稿」的提示，沒有錯誤
    expect(screen.getAllByRole("alert").map((alert) => alert.textContent)).toEqual([
      "沒有草稿，顯示正式內容的報告",
    ])
  })

  it("shows an error when the baseline fails to load", async () => {
    mockFetch({
      "GET /admin/draft": { exists: false, valid: true, error: null },
      "POST /admin/reports": (body: { source: string }) =>
        body.source === "Draft" ? { status: 404 } : reportWithWarriorWinRate(0.6),
      "GET /admin/reports/baseline?skillLevel=Max&statProfile=balanced": { status: 500 },
    })

    renderReportPage()

    expect(await screen.findByText("基準讀取失敗")).toBeInTheDocument()
    expect(screen.getByText("基準").closest("label")!.querySelector("input")).toBeDisabled()
  })

  it("saves the baseline after confirmation", async () => {
    let saved = false
    const calls = mockFetch({
      "GET /admin/draft": { exists: false, valid: true, error: null },
      "POST /admin/reports": (body: { source: string }) =>
        body.source === "Draft" ? { status: 404 } : reportWithWarriorWinRate(0.6),
      "GET /admin/reports/baseline?skillLevel=Max&statProfile=balanced": () =>
        saved
          ? { savedAt: "2026-12-07T03:04:05+00:00", report: reportWithWarriorWinRate(0.6) }
          : { status: 404 },
      "PUT /admin/reports/baseline": () => {
        saved = true
        return { savedAt: "2026-12-07T03:04:05+00:00" }
      },
    })

    renderReportPage()
    expect(await screen.findByText("60%")).toBeInTheDocument()

    await userEvent.click(screen.getByRole("button", { name: "存成基準" }))
    expect(calls.some((call) => call.method === "PUT")).toBe(false)
    await userEvent.click(await screen.findByRole("button", { name: "儲存" }))

    expect(await screen.findByText("基準存於 2026-12-07 03:04 UTC")).toBeInTheDocument()
    expect(calls.filter((call) => call.method === "PUT").map((call) => call.url)).toEqual([
      "/admin/reports/baseline",
    ])
    expect(screen.getByText("基準").closest("label")!.querySelector("input")).toBeEnabled()
  })

  it("requests the report and the baseline again when the stat profile changes", async () => {
    const calls = mockFetch({
      "GET /admin/draft": { exists: false, valid: true, error: null },
      "POST /admin/reports": (body: { source: string; statProfile: string }) =>
        body.source === "Draft"
          ? { status: 404 }
          : reportWithWarriorWinRate(body.statProfile === "strength" ? 0.9 : 0.6),
      "GET /admin/reports/baseline?skillLevel=Max&statProfile=balanced": { status: 404 },
      "GET /admin/reports/baseline?skillLevel=Max&statProfile=strength": { status: 404 },
    })

    renderReportPage()
    expect(await screen.findByText("60%")).toBeInTheDocument()

    await userEvent.click(screen.getByText("偏力量"))

    expect(await screen.findByText("90%")).toBeInTheDocument()
    expect(
      calls
        .filter((call) => call.method === "POST")
        .map((call) => call.body as { source: string; statProfile: string })
        .filter((body) => body.statProfile === "strength")
        .map((body) => body.source)
        .sort(),
    ).toEqual(["Draft", "Official"])
    expect(calls.map((call) => call.url)).toContain(
      "/admin/reports/baseline?skillLevel=Max&statProfile=strength",
    )
  })

  // 換分配方式時，新的正式報告還沒回來前不能拿上一份報告跟新的基準比
  it("marks no cell while the report of the new stat profile is still being computed", async () => {
    const calls = mockFetch({
      "GET /admin/draft": { exists: false, valid: true, error: null },
      "POST /admin/reports": (body: { source: string }) =>
        body.source === "Draft" ? { status: 404 } : reportWithWarriorWinRate(0.6),
      "GET /admin/reports/baseline?skillLevel=Max&statProfile=balanced": {
        savedAt: "2026-12-07T03:04:05+00:00",
        report: reportWithWarriorWinRate(0.6),
      },
      "GET /admin/reports/baseline?skillLevel=Max&statProfile=strength": {
        savedAt: "2026-12-07T03:04:05+00:00",
        report: reportWithWarriorWinRate(0.3),
      },
    })
    const routed = globalThis.fetch
    let finish = () => {}
    vi.stubGlobal("fetch", (input: string, init?: RequestInit) => {
      const body =
        typeof init?.body === "string"
          ? (JSON.parse(init.body) as { source: string; statProfile: string })
          : undefined
      return body?.source === "Official" && body.statProfile === "strength"
        ? new Promise<Response>((resolve) => {
            finish = () => resolve(new Response(JSON.stringify(reportWithWarriorWinRate(0.3))))
          })
        : routed(input, init)
    })

    renderReportPage()
    expect(await screen.findByText("60%")).toBeInTheDocument()
    await userEvent.click(screen.getByText("基準"))
    await userEvent.click(screen.getByText("偏力量"))
    await waitFor(() =>
      expect(calls.map((call) => call.url)).toContain(
        "/admin/reports/baseline?skillLevel=Max&statProfile=strength",
      ),
    )
    await new Promise((resolve) => setTimeout(resolve, 100))

    expect(document.querySelectorAll("[data-changed]")).toHaveLength(0)
    expect(screen.getByText("計算中，約需十幾秒")).toBeInTheDocument()
    finish()
    // 新的報告：戰士與術士都是 30%，跟偏力量的基準一樣
    expect(await screen.findAllByText("30%")).toHaveLength(2)
    expect(document.querySelectorAll("[data-changed]")).toHaveLength(0)
  })

  // 選了「基準」再切到沒有基準的分配方式：對照改成「正式內容」，表格比的是正式 → 草稿
  it("falls back to the official comparison when the profile has no baseline", async () => {
    mockFetch({
      "GET /admin/draft": { exists: true, valid: true, error: null },
      "POST /admin/reports": (body: { source: string; statProfile: string }) =>
        reportWithWarriorWinRate(
          body.statProfile === "strength" ? (body.source === "Draft" ? 0.55 : 0.4) : 0.6,
        ),
      "GET /admin/reports/baseline?skillLevel=Max&statProfile=balanced": {
        savedAt: "2026-12-07T03:04:05+00:00",
        report: reportWithWarriorWinRate(0.6),
      },
      "GET /admin/reports/baseline?skillLevel=Max&statProfile=strength": { status: 404 },
    })
    const choice = (label: string) =>
      screen.getByText(label).closest("label")!.querySelector("input")
    // Segmented 的選取狀態看 class（動畫結束才會加上）
    const selected = (label: string) =>
      screen
        .getByText(label)
        .closest(".ant-segmented-item")!
        .classList.contains("ant-segmented-item-selected")

    renderReportPage()
    await waitFor(() => expect(choice("基準")).toBeEnabled())
    await userEvent.click(screen.getByText("基準"))
    await waitFor(() => expect(selected("基準")).toBe(true))

    await userEvent.click(screen.getByText("偏力量"))

    expect(await screen.findByText("40% → 55%")).toBeInTheDocument()
    expect(choice("基準")).toBeDisabled()
    await waitFor(() => expect(selected("正式內容")).toBe(true))
  })

  it("disables the baseline choice when the baseline has no report for the profile", async () => {
    mockFetch({
      "GET /admin/draft": { exists: false, valid: true, error: null },
      "POST /admin/reports": (body: { source: string; statProfile: string }) =>
        body.source === "Draft"
          ? { status: 404 }
          : reportWithWarriorWinRate(body.statProfile === "strength" ? 0.9 : 0.6),
      "GET /admin/reports/baseline?skillLevel=Max&statProfile=balanced": {
        savedAt: "2026-12-07T03:04:05+00:00",
        report: reportWithWarriorWinRate(0.6),
      },
      "GET /admin/reports/baseline?skillLevel=Max&statProfile=strength": { status: 404 },
    })

    renderReportPage()
    const baselineChoice = () => screen.getByText("基準").closest("label")!.querySelector("input")
    await waitFor(() => expect(baselineChoice()).toBeEnabled())

    await userEvent.click(screen.getByText("偏力量"))

    expect(await screen.findByText("90%")).toBeInTheDocument()
    await waitFor(() => expect(baselineChoice()).toBeDisabled())
  })

  // 正式內容存基準要兩分多鐘，等待中不能再按
  it("disables the save button while the baseline is being saved", async () => {
    mockFetch({
      "GET /admin/draft": { exists: false, valid: true, error: null },
      "POST /admin/reports": (body: { source: string }) =>
        body.source === "Draft" ? { status: 404 } : reportWithWarriorWinRate(0.6),
      "GET /admin/reports/baseline?skillLevel=Max&statProfile=balanced": { status: 404 },
    })
    const routed = globalThis.fetch
    let finish = () => {}
    vi.stubGlobal("fetch", (input: string, init?: RequestInit) =>
      init?.method === "PUT"
        ? new Promise<Response>((resolve) => {
            finish = () =>
              resolve(new Response(JSON.stringify({ savedAt: "2026-12-07T03:04:05+00:00" })))
          })
        : routed(input, init),
    )

    renderReportPage()
    expect(await screen.findByText("60%")).toBeInTheDocument()
    await userEvent.click(screen.getByRole("button", { name: "存成基準" }))
    await userEvent.click(await screen.findByRole("button", { name: "儲存" }))

    await waitFor(() => expect(screen.getByRole("button", { name: /存成基準/ })).toBeDisabled())
    finish()
    await waitFor(() => expect(screen.getByRole("button", { name: /存成基準/ })).toBeEnabled())
  })

  // 規格 Changed cell is marked：戰士勝率正式 40%、草稿 55%，其他格子都一樣
  it("shows the draft report and marks only the cell that differs from the official one", async () => {
    mockFetch({
      "GET /admin/draft": { exists: true, valid: true, error: null },
      "POST /admin/reports": (body: { source: string }) =>
        reportWithWarriorWinRate(body.source === "Draft" ? 0.55 : 0.4),
    })

    renderReportPage()

    const changed = await screen.findByText("40% → 55%")
    expect(changed.closest("[data-changed]")).not.toBeNull()
    expect(document.querySelectorAll("[data-changed]")).toHaveLength(1)
  })

  it("falls back to the official report when there is no draft", async () => {
    mockFetch({
      "GET /admin/draft": { exists: false, valid: true, error: null },
      "POST /admin/reports": (body: { source: string }) =>
        body.source === "Draft" ? { status: 404 } : reportWithWarriorWinRate(0.6),
    })

    renderReportPage()

    expect(await screen.findByText("沒有草稿，顯示正式內容的報告")).toBeInTheDocument()
    expect(await screen.findByText("60%")).toBeInTheDocument()
    expect(document.querySelectorAll("[data-changed]")).toHaveLength(0)
  })
})

type JobAbilities = components["schemas"]["JobAbilitiesResponse"]

const abilitiesUrl = (strength: number) =>
  `GET /admin/balance/job-abilities?strength=${strength}&intelligence=100&agility=100&spirit=100`

// 戰士：命中由力量 0.3＋敏捷 0.7 組成、物理傷害由力量 1.2＋敏捷 0.4；術士只填數字
const jobAbilities = (jobId: string, name: string, hit: number): JobAbilities => ({
  jobId,
  name,
  tier: 1,
  physicalDamage: 160,
  magicDamage: 0,
  stability: 75,
  hit,
  evasion: 100,
  physicalCritical: 100,
  magicCritical: 100,
  physicalCriticalResistance: 100,
  magicCriticalResistance: 100,
  magicResistance: 100,
  statusResistance: 100,
  physicalArmor: 20,
  magicArmor: 10,
  physicalCriticalDamage: 150,
  magicCriticalDamage: 130,
  breakdown: {
    values: [
      {
        target: "Hit",
        terms: [
          { stat: "strength", value: 100, weight: 0.3, product: 30 },
          { stat: "agility", value: 100, weight: 0.7, product: 70 },
        ],
        base: hit,
        equipment: 0,
        jobFlat: 0,
        proficiencyFlat: 0,
        subtotal: hit,
        jobPercent: 0,
        proficiencyPercent: 0,
        value: hit,
        floored: false,
      },
    ],
    physicalDamage: {
      terms: [
        { stat: "strength", value: 100, weight: 1.2, product: 120 },
        { stat: "agility", value: 100, weight: 0.4, product: 40 },
      ],
      baseDamage: 160,
      multiplier: 1,
      equipmentAttack: 0,
      maximum: 160,
      stability: 75,
      minimum: 120,
    },
    magicDamage: null,
  },
})

const abilitiesRoutes = (extra: Record<string, unknown> = {}) => ({
  "GET /admin/draft": { exists: false, valid: true, error: null },
  "POST /admin/reports": { status: 404 },
  [abilitiesUrl(100)]: [jobAbilities("job-6", "戰士", 100), jobAbilities("job-7", "術士", 100)],
  ...extra,
})

const abilitiesSection = () => screen.getByRole("region", { name: "職業能力對照" })

// 規格 balance-report「Job abilities comparison」
describe("ReportPage job abilities", () => {
  it("starts every stat at 100 and lists one row per job", async () => {
    mockFetch(abilitiesRoutes())

    renderReportPage()

    const section = abilitiesSection()
    for (const label of ["力量", "智力", "敏捷", "精神"]) {
      expect(within(section).getByRole("spinbutton", { name: label })).toHaveValue("100")
    }
    expect(await within(section).findByText("戰士")).toBeInTheDocument()
    expect(within(section).getByText("術士")).toBeInTheDocument()
    expect(within(section).getByRole("columnheader", { name: "物理暴擊傷害" })).toBeInTheDocument()
  })

  it("reloads with the new strength", async () => {
    const calls = mockFetch(
      abilitiesRoutes({ [abilitiesUrl(120)]: [jobAbilities("job-6", "戰士", 106)] }),
    )
    renderReportPage()
    await within(abilitiesSection()).findByText("術士")

    const strength = within(abilitiesSection()).getByRole("spinbutton", { name: "力量" })
    await userEvent.clear(strength)
    await userEvent.type(strength, "120")

    expect(await within(abilitiesSection()).findByText("106")).toBeInTheDocument()
    expect(calls.map((call) => `${call.method} ${call.url}`)).toContain(abilitiesUrl(120))
  })

  it("expands a row to list that job's breakdown lines", async () => {
    mockFetch(abilitiesRoutes())
    renderReportPage()
    const warrior = (await within(abilitiesSection()).findByText("戰士")).closest("tr")!

    await userEvent.click(within(warrior).getByRole("button", { name: "展開行" }))

    const lines = within(abilitiesSection()).getByRole("list", { name: "戰士的帳目" })
    const texts = within(lines)
      .getAllByRole("listitem")
      .map((line) => line.textContent)
    expect(texts).toContain("命中：力量 100 × 0.3 ＋ 敏捷 100 × 0.7 = 100")
    expect(texts).toContain(
      "物理傷害：力量 100 × 1.2 ＋ 敏捷 100 × 0.4 = 160，× 加乘 1 ＋ 裝備 0 → 上限 160；穩定度 75% → 下限 120",
    )
  })
})
