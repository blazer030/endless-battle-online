import { screen, within } from "@testing-library/react"
import { afterEach, beforeEach, expect, test, vi } from "vitest"
import { keptItems, RebirthPreviewVo, RebirthResultVo } from "../../game/rebirth"
import { RebirthCeremonyMilliseconds, RebirthDialogueMilliseconds } from "../../motion/timings"
import { pressBack } from "../../test/deviceBack"
import { makeCharacter, makeOffline } from "../../test/fixtures"
import { allShown, click, pressBackground, shown, wait } from "../../test/talkScreen"
import { jobChoices } from "../character/testing"
import type { TempleApi } from "./TempleScreen"
import {
  belowPreview,
  card,
  createTempleApi,
  eligiblePreview,
  levelOnePreview,
  optionNames,
  panel,
  press,
  rebirthResult,
  rebornCharacter,
  renderTemple,
  ring,
  settledOffline,
  spoken,
} from "./templeScreenTesting"

beforeEach(() => {
  vi.useFakeTimers()
})
afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

const rebirthApi = (overrides: Partial<TempleApi> = {}) =>
  createTempleApi({
    getRebirth: vi.fn().mockResolvedValueOnce(eligiblePreview).mockResolvedValue(levelOnePreview),
    rebirth: vi.fn().mockResolvedValue(rebirthResult),
    ...overrides,
  })

const openRebirth = async (overrides: Partial<TempleApi> = {}) => {
  const rendered = await renderTemple({ api: rebirthApi(overrides) })
  await click("轉生")
  return rendered
}
const askForRebirth = async (overrides: Partial<TempleApi> = {}) => {
  const rendered = await openRebirth(overrides)
  await click("轉生")
  return rendered
}
const startCeremony = async (overrides: Partial<TempleApi> = {}) => {
  const rendered = await askForRebirth(overrides)
  await click("轉生")
  return rendered
}

const ceremony = () => screen.getByTestId("rebirth-ceremony")
const cells = () =>
  within(ceremony())
    .getAllByRole("listitem")
    .map(({ textContent }) => textContent)

// 規格「Panel of an eligible character」「Eligible character」「A row of the table」
test("an eligible character sees the scale, the table and the kept items", async () => {
  await openRebirth()

  expect(panel("轉生").getByText("戰士 Lv 180")).toBeInTheDocument()
  expect(panel("轉生").getByTestId("retain-figure")).toHaveTextContent("5%")
  expect(panel("轉生").getByTestId("retain-marker")).toHaveStyle({ left: "20%" })
  expect(
    panel("轉生")
      .getAllByTestId("retain-threshold")
      .map((label) => label.hasAttribute("data-reached")),
  ).toEqual([true, false, false])
  const rows = panel("轉生").getAllByRole("row")
  expect(rows).toHaveLength(7)
  expect(
    within(rows[1])
      .getAllByRole("cell")
      .map(({ textContent }) => textContent),
  ).toEqual(["1,240", "+1,000", "+100", "340"])
  expect(
    within(panel("轉生").getByRole("list", { name: "全部保留" }))
      .getAllByRole("listitem")
      .map(({ textContent }) => textContent),
  ).toEqual(keptItems)
  expect(panel("轉生").getByText("Lv 180 → Lv 1")).not.toHaveAttribute("data-error")
  expect(shown("button", "轉生")).toBeEnabled()
})

// 規格「Level 62」「Below level 100」
test("below level 100 the panel shows the progress and no rebirth", async () => {
  await openRebirth({ getRebirth: vi.fn().mockResolvedValue(belowPreview) })

  expect(panel("轉生").getByText("Lv 62")).toHaveTextContent("Lv 62 / 100")
  expect(panel("轉生").getByRole("progressbar")).toHaveAttribute("aria-valuenow", "62")
  expect(panel("轉生").queryByRole("table")).toBeNull()
  expect(panel("轉生").getByTestId("retain-figure")).toHaveTextContent("—")
  expect(panel("轉生").queryByTestId("retain-marker")).toBeNull()
  expect(panel("轉生").getByText("Lv 100 開放")).toHaveAttribute("data-error")
  expect(shown("button", "轉生")).toBeDisabled()
})

// 規格「Temple load and send failures」：預覽還沒回來
test("the panel is empty with a disabled button until the preview arrives", async () => {
  await openRebirth({ getRebirth: vi.fn(() => new Promise<never>(() => undefined)) })
  expect(panel("轉生").queryByTestId("retain-figure")).toBeNull()
  expect(shown("button", "轉生")).toBeDisabled()
})

// 規格「Confirmation without inactive equipment」
test("a rebirth is confirmed with the level and the percent", async () => {
  const { api } = await askForRebirth()

  expect(api.rebirth).not.toHaveBeenCalled()
  expect(card()).toHaveTextContent(/^Lv 180→Lv 1保留5%$/)
  expect(spoken()).toBe("要把這段旅程交給星光嗎？\n交出去，就不能復原了喔。")
  expect(optionNames()).toEqual(["轉生", "取消"])
})

// 規格「Confirmation lists equipment that turns inactive」：轉生後力量 340
test("the confirmation lists equipment that turns inactive", async () => {
  await askForRebirth({ getInventory: vi.fn().mockResolvedValue(ring()) })
  expect(within(card()).getByRole("listitem")).toHaveTextContent("力士指環飾品")
  expect(within(card()).getByText("飾品")).toHaveAttribute("data-error")
})

// 規格「Already inactive equipment is not listed」
test("equipment that is already inactive is not listed", async () => {
  await askForRebirth({
    getInventory: vi.fn().mockResolvedValue(ring({ strength: 9000, active: false })),
  })
  expect(within(card()).queryByRole("listitem")).toBeNull()
})

// 規格「Cancel sends nothing」；返回鍵等於取消
test.each(["取消", "返回鍵"])("%s withdraws the confirmation", async (how) => {
  const { api } = await askForRebirth()
  if (how === "取消") await click("取消")
  else pressBack()

  expect(panel("轉生").getByText("戰士 Lv 180")).toBeInTheDocument()
  expect(allShown("status")).toHaveLength(0)
  expect(api.rebirth).not.toHaveBeenCalled()
})

test("an inventory that cannot be loaded stops before asking", async () => {
  const { api } = await askForRebirth({
    getInventory: vi.fn().mockRejectedValue(new TypeError("Failed to fetch")),
  })
  expect(spoken("alert")).toContain("連線失敗")
  expect(api.rebirth).not.toHaveBeenCalled()
})

// 規格「Result of the ceremony」：數字用回應的，不是轉生前預覽的
test("the ceremony counts down and ends with the response's numbers", async () => {
  const { onCharacterChange } = await startCeremony()

  expect(onCharacterChange).toHaveBeenCalledExactlyOnceWith(rebornCharacter)
  expect(screen.getByTestId("rebirth-level")).toHaveTextContent("Lv 180")
  expect(allShown("status")).toHaveLength(0)
  expect(screen.queryByRole("button", { name: "神殿" })).toBeNull()

  await wait(RebirthDialogueMilliseconds)
  expect(spoken()).toBe("轉生完成星光記住你的努力了。\n從這裡，重新出發吧。")
  expect(ceremony()).not.toHaveAttribute("data-ended")

  await wait(RebirthCeremonyMilliseconds - RebirthDialogueMilliseconds)
  expect(ceremony()).toHaveAttribute("data-ended")
  expect(screen.getByTestId("rebirth-level")).toHaveTextContent("Lv 1")
  expect(within(ceremony()).getByText("保留 10%")).toBeInTheDocument()
  expect(cells()).toEqual(["力量+100", "智力+20", "敏捷+60", "精神+20", "HP+800", "SP+150"])
})

// 規格「Rebirth ceremony」：轉生前的結算可能先升級，預覽的等級是舊的
test("the ceremony starts from the level the settlement reached", async () => {
  await startCeremony({
    getRebirth: vi
      .fn()
      .mockResolvedValue(RebirthPreviewVo.create({ ...eligiblePreview, level: 299 })),
    rebirth: vi.fn().mockResolvedValue(
      RebirthResultVo.create({
        ...rebirthResult,
        offline: makeOffline({ character: makeCharacter({ level: 300 }) }),
      }),
    ),
  })
  expect(screen.getByTestId("rebirth-level")).toHaveTextContent("Lv 300")
})

// 轉生後能力都變了，舊的職業列不能再用
test("a job list that cannot be reloaded after a rebirth is a load failure", async () => {
  await startCeremony({
    getJobs: vi
      .fn()
      .mockResolvedValueOnce(jobChoices())
      .mockRejectedValue(new TypeError("Failed to fetch")),
  })
  await press(ceremony())
  await pressBackground()
  await click("神殿")
  await click("轉職")

  expect(spoken("alert")).toContain("讀取失敗")
  expect(screen.queryByRole("button", { name: /^術士/, hidden: true })).toBeNull()
})

// 規格「Pressing twice」；返回鍵也一樣
test.each(["點一下", "返回鍵"])(
  "%s jumps to the end and once more returns to the panel",
  async (how) => {
    await startCeremony()
    await wait(1000)
    if (how === "點一下") await press(ceremony())
    else pressBack()

    expect(ceremony()).toHaveAttribute("data-ended")
    expect(spoken()).toContain("轉生完成")
    if (how === "點一下") await pressBackground()
    else pressBack()

    expect(screen.queryByTestId("rebirth-ceremony")).toBeNull()
    expect(panel("轉生").getByText("Lv 1")).toHaveTextContent("Lv 1 / 100")
  },
)

// 對話框已經出來、演出還沒完：那一下也是跳到結尾
test("a press after the dialogue appears still ends the ceremony first", async () => {
  await startCeremony()
  await wait(RebirthDialogueMilliseconds)
  await pressBackground()
  expect(ceremony()).toHaveAttribute("data-ended")
  await wait(RebirthCeremonyMilliseconds)
  expect(ceremony()).toBeInTheDocument()
})

// 規格「Reduced motion」
test("reduced motion shows the end at once", async () => {
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: query.includes("prefers-reduced-motion"),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  }))
  await startCeremony()
  expect(ceremony()).toHaveAttribute("data-ended")
  expect(screen.getByTestId("rebirth-level")).toHaveTextContent("Lv 1")
  expect(spoken()).toContain("轉生完成")
})

// 新預覽還沒回來時不留舊的數字，也不能再轉生
test("the old numbers are gone while the fresh preview loads", async () => {
  await startCeremony({
    getRebirth: vi
      .fn()
      .mockResolvedValueOnce(eligiblePreview)
      .mockImplementation(() => new Promise<never>(() => undefined)),
  })
  await press(ceremony())
  await pressBackground()

  expect(panel("轉生").queryByText(/Lv 180/)).toBeNull()
  expect(shown("button", "轉生")).toBeDisabled()
})

// 規格「The offline report of a rebirth is kept for the adventure screen」：拿掉升級再交出去
test("the offline report is handed over without its level-up", async () => {
  const { onAdventureSettled } = await startCeremony()

  expect(onAdventureSettled).toHaveBeenCalledTimes(1)
  const kept = onAdventureSettled.mock.calls[0]?.[0] as typeof settledOffline
  expect(kept.levelUp).toBeNull()
  expect(kept.offline).toBe(settledOffline.offline)
  expect(kept.summary).toBe(settledOffline.summary)
})

test("no offline report or level-up is shown in the temple", async () => {
  await startCeremony()
  await wait(RebirthCeremonyMilliseconds)
  expect(screen.queryByRole("dialog")).toBeNull()
  expect(screen.queryByText(/離開期間|升級/)).toBeNull()
})

// 規格「Rebirth request fails」
test.each(["點一下", "返回鍵"])("a failed rebirth keeps the numbers after %s", async (how) => {
  const { onCharacterChange, onAdventureSettled } = await startCeremony({
    rebirth: vi.fn().mockRejectedValue(new TypeError("Failed to fetch")),
  })
  expect(spoken("alert")).toBe("沒有轉生祈禱被打斷了……\n稍後再來一次吧。")
  if (how === "點一下") await pressBackground()
  else pressBack()

  expect(panel("轉生").getByText("1,240")).toBeInTheDocument()
  expect(shown("button", "轉生")).toBeEnabled()
  expect(onCharacterChange).not.toHaveBeenCalled()
  expect(onAdventureSettled).not.toHaveBeenCalled()
})

// 規格「Second press while sending is ignored」「Back key while sending」
test("presses and the back key while sending are ignored", async () => {
  const { api } = await startCeremony({
    rebirth: vi.fn(() => new Promise<never>(() => undefined)),
  })
  await click("轉生")
  expect(pressBack()).toBe("blocked")
  await wait()

  expect(api.rebirth).toHaveBeenCalledTimes(1)
  expect(optionNames()).toEqual(["轉生", "取消"])
})
