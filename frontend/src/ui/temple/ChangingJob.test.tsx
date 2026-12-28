import { screen, within } from "@testing-library/react"
import { afterEach, beforeEach, expect, test, vi } from "vitest"
import { ApiError } from "../../api/client"
import { makeInventory, makeItem, makeJobChoice } from "../../test/fixtures"
import { pressBack } from "../../test/deviceBack"
import { allShown, click, pressBackground, shown, wait } from "../../test/talkScreen"
import { jobChoices, warrior } from "../character/testing"
import type { TempleApi } from "./TempleScreen"
import {
  card,
  createTempleApi,
  openRow,
  openTier,
  optionNames,
  renderTemple,
  ring,
  spoken,
} from "./templeScreenTesting"

beforeEach(() => {
  vi.useFakeTimers()
})
afterEach(() => {
  vi.useRealTimers()
})

// 戰士熟練度夠，劍士可以轉
const readyJobs = (current?: string) =>
  jobChoices({ current, proficiency: { "job-6": 30_000 } }).map((job) =>
    job.id === "job-10"
      ? makeJobChoice({ ...job, bonuses: [{ target: "Strength", kind: "Percent", value: -10 }] })
      : job,
  )
const swordsman = { ...warrior, jobId: "job-10", jobName: "劍士" }

const readyApi = (overrides: Partial<TempleApi> = {}) =>
  createTempleApi({
    getJobs: vi.fn().mockResolvedValueOnce(readyJobs()).mockResolvedValue(readyJobs("job-10")),
    changeJob: vi.fn().mockResolvedValue(swordsman),
    ...overrides,
  })

const askForSwordsman = async (overrides: Partial<TempleApi> = {}) => {
  const rendered = await renderTemple({ api: readyApi(overrides) })
  await click("轉職")
  await openTier("二階")
  await openRow("劍士")
  await click("轉職")
  return rendered
}

// 規格「Confirmation without inactive equipment」
test("every change is confirmed even when no equipment is lost", async () => {
  const { api } = await askForSwordsman()

  expect(api.changeJob).not.toHaveBeenCalled()
  expect(card()).toHaveTextContent(/^戰士→劍士$/)
  expect(spoken()).toBe("要走上劍士的道路嗎？\n至今的努力都會留著喔。")
  expect(optionNames()).toEqual(["轉職", "取消"])
  await pressBackground()
  expect(optionNames()).toEqual(["轉職", "取消"])
})

// 規格「Confirmation with inactive equipment」、action-feedback「A job change shows the list in its confirmation」：
// 力量 412 → 371，戒指需要 400
test("the confirmation lists equipment that turns inactive", async () => {
  await askForSwordsman({ getInventory: vi.fn().mockResolvedValue(ring()) })

  const rows = within(card()).getAllByRole("listitem")
  expect(rows.map(({ textContent }) => textContent)).toEqual(["力士指環飾品"])
  expect(within(card()).getByText("飾品")).toHaveAttribute("data-error")
  expect(spoken()).toBe("要走上劍士的道路嗎？\n有些裝備會暫時用不了喔。")
})

// 規格 action-feedback「a chain is listed in slot order」：戒指失效後敏捷 +5 沒了，靴子跟著不夠
test("a chain of inactive equipment is listed in slot order", async () => {
  const { refineBonus: zero } = makeItem()
  const requires = { strength: 0, intelligence: 0, agility: 0, spirit: 0 }
  const accessory = makeItem({
    inventoryId: 22,
    name: "力士指環",
    category: "Accessory",
    bonus: { ...zero, agility: 5 },
    requires: { ...requires, strength: 400 },
  })
  const boots = makeItem({
    inventoryId: 23,
    name: "旅人長靴",
    category: "Foot",
    requires: { ...requires, agility: warrior.baseStats.agility + 5 },
  })
  const wearing = makeInventory([], {
    bonus: { ...zero, agility: 5 },
    equipment: [
      { slot: "Accessory", quantity: 1, item: accessory, active: true },
      { slot: "Foot", quantity: 1, item: boots, active: true },
    ],
  })
  await askForSwordsman({ getInventory: vi.fn().mockResolvedValue(wearing) })

  const rows = within(card()).getAllByRole("listitem")
  expect(rows.map(({ textContent }) => textContent)).toEqual(["旅人長靴腳部", "力士指環飾品"])
})

// 規格 action-feedback「Already inactive equipment is not listed」
test("equipment that is already inactive is not listed", async () => {
  await askForSwordsman({
    getInventory: vi.fn().mockResolvedValue(ring({ strength: 900, active: false })),
  })
  expect(within(card()).queryAllByRole("listitem")).toHaveLength(0)
})

// 規格「Cancel」
test("cancel returns to the detail and sends nothing", async () => {
  const { api } = await askForSwordsman()
  await click("取消")

  expect(shown("region", "劍士")).toBeInTheDocument()
  expect(api.changeJob).not.toHaveBeenCalled()
})

test("an inventory that cannot be loaded stops before asking", async () => {
  const { api } = await askForSwordsman({
    getInventory: vi.fn().mockRejectedValue(new TypeError("Failed to fetch")),
  })
  expect(spoken("alert")).toBe("連線失敗祈禱被打斷了……\n稍後再來一次吧。")
  await pressBackground()
  expect(shown("button", "轉職")).toBeEnabled()
  expect(api.changeJob).not.toHaveBeenCalled()
})

// 規格「Successful change」
test("a successful change shows the new job and returns to its tier", async () => {
  const { api, onCharacterChange } = await askForSwordsman()
  await click("轉職")

  expect(api.changeJob).toHaveBeenCalledExactlyOnceWith("job-10")
  expect(onCharacterChange).toHaveBeenCalledExactlyOnceWith(swordsman)
  expect(api.getJobs).toHaveBeenCalledTimes(2)
  expect(spoken()).toBe("成為劍士新的道路已經為你敞開。\n去吧，劍士。")
  const scene = screen.getByTestId("job-changed")
  expect(scene.querySelector('[data-asset="job-backgrounds/job-10"]')).not.toBeNull()
  expect(scene.querySelector('[data-asset="portraits/job-10-male"]')).not.toBeNull()
  expect(screen.queryByRole("button", { name: "職業列表" })).toBeNull()

  await pressBackground()
  expect(shown("tab", "二階")).toHaveAttribute("aria-selected", "true")
  expect(shown("button", /^劍士 目前/).closest("[data-testid=panel-body]")).toBeNull()
})

// 規格「Job detail」「Job change result」：清單裡沒有立繪的職業
test("a job without a portrait says so in its detail and after the change", async () => {
  const jobs = jobChoices().map((job) => (job.id === "job-7" ? { ...job, id: "job-900" } : job))
  await renderTemple({
    api: createTempleApi({
      getJobs: vi.fn().mockResolvedValue(jobs),
      changeJob: vi.fn().mockResolvedValue({ ...warrior, jobId: "job-900", jobName: "術士" }),
    }),
  })
  await click("轉職")
  await openRow("術士")
  expect(within(shown("region", "術士")).getByText("立繪待補")).toBeInTheDocument()

  await click("轉職")
  await click("轉職")
  expect(within(screen.getByTestId("job-changed")).getByText("立繪待補")).toBeInTheDocument()
})

// 規格「Job change result」：重讀失敗就留著原來的，只換目前職業
test("a failed reload keeps the old jobs with the new job marked", async () => {
  await askForSwordsman({
    getJobs: vi
      .fn()
      .mockResolvedValueOnce(readyJobs())
      .mockRejectedValue(new TypeError("Failed to fetch")),
  })
  await click("轉職")
  await pressBackground()

  expect(shown("button", /^劍士 目前/)).toBeInTheDocument()
  expect(allShown("alert")).toHaveLength(0)
})

// 規格「Failure lines」：認得的原因要重讀，讓詳情顯示伺服器的狀態
test.each([
  ["PROFICIENCY_LEVEL_TOO_LOW:job-6", "戰士熟練度未達 Lv 3", 2],
  ["UNKNOWN", "沒有轉職", 1],
])("a rejection with %s says %s", async (reason, line, loads) => {
  const { api, onCharacterChange } = await askForSwordsman({
    getJobs: vi.fn().mockResolvedValue(readyJobs()),
    changeJob: vi.fn().mockRejectedValue(new ApiError(409, [reason])),
  })
  await click("轉職")

  expect(spoken("alert")).toBe(`${line}祈禱被打斷了……\n稍後再來一次吧。`)
  expect(api.getJobs).toHaveBeenCalledTimes(loads)
  await pressBackground()
  expect(shown("region", "劍士")).toBeInTheDocument()
  expect(onCharacterChange).not.toHaveBeenCalled()
})

// 規格「A second press while sending」；返回鍵也不動
test("a second press while sending is ignored", async () => {
  const { api } = await askForSwordsman({
    changeJob: vi.fn(() => new Promise<never>(() => undefined)),
  })
  await click("轉職")
  await click("轉職")
  await click("取消")
  expect(pressBack()).toBe("blocked")
  await wait()

  expect(api.changeJob).toHaveBeenCalledTimes(1)
  expect(optionNames()).toEqual(["轉職", "取消"])
})

// 等待層只擋指標；鍵盤按得到的也不能換地方，不然問的是另一個職業
test("nothing moves while the inventory is being read", async () => {
  await askForSwordsman({ getInventory: vi.fn(() => new Promise<never>(() => undefined)) })

  await openRow("戰士")
  expect(shown("region", "劍士")).toBeInTheDocument()
  await click("職業列表")
  expect(shown("region", "劍士")).toBeInTheDocument()
})

// 規格 rebirth-screen「Device back key in the temple」
test("the back key goes from the detail to the list to the menu and out", async () => {
  const { onBack } = await renderTemple()
  await click("轉職")
  await openRow("術士")

  pressBack()
  expect(shown("region", "職業列表")).toBeInTheDocument()
  pressBack()
  expect(optionNames()).toEqual(["轉職", "轉生"])
  expect(onBack).not.toHaveBeenCalled()
  pressBack()
  expect(onBack).toHaveBeenCalledTimes(1)
})

test("the back key leaves the job list for the character screen", async () => {
  const { onBack } = await renderTemple({ fromCharacter: true })
  pressBack()
  expect(onBack).toHaveBeenCalledTimes(1)
})

test("the back key withdraws the confirmation and passes a completed change", async () => {
  const { api } = await askForSwordsman()
  pressBack()
  expect(shown("region", "劍士")).toBeInTheDocument()
  expect(api.changeJob).not.toHaveBeenCalled()

  await click("轉職")
  await click("轉職")
  expect(spoken()).toContain("成為劍士")
  pressBack()
  expect(shown("tab", "二階")).toHaveAttribute("aria-selected", "true")
})

test("the back key on a load failure leaves the temple", async () => {
  const getJobs = vi.fn().mockRejectedValue(new TypeError("Failed to fetch"))
  const { onBack } = await renderTemple({ api: createTempleApi({ getJobs }) })
  await click("轉職")
  pressBack()
  expect(onBack).toHaveBeenCalledTimes(1)
  expect(getJobs).toHaveBeenCalledTimes(1)
})
