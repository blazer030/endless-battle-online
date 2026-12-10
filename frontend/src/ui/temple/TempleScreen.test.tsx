import { fireEvent, render, screen, waitFor, within } from "@testing-library/react"
import { expect, test, vi } from "vitest"
import { RebirthPreviewVo, RebirthResultVo } from "../../game/rebirth"
import {
  makeCharacter,
  makeInventory,
  makeItem,
  makeLevelUpReport,
  makeOffline,
} from "../../test/fixtures"
import { TempleScreen, type TempleApi } from "./TempleScreen"

const belowPreview = RebirthPreviewVo.create({
  level: 62,
  requiredLevel: 100,
  available: false,
  retainPercent: 0,
  tiers: [
    { level: 100, percent: 5 },
    { level: 300, percent: 10 },
    { level: 500, percent: 20 },
  ],
  // 未達時後端照樣回六項，保留量都是 0
  abilities: [
    { ability: "strength", current: 120, growth: 100, retained: 0, after: 20 },
    { ability: "intelligence", current: 40, growth: 30, retained: 0, after: 10 },
    { ability: "agility", current: 60, growth: 50, retained: 0, after: 10 },
    { ability: "spirit", current: 60, growth: 50, retained: 0, after: 10 },
    { ability: "maxHealthPoints", current: 2100, growth: 2000, retained: 0, after: 100 },
    { ability: "maxManaPoints", current: 300, growth: 250, retained: 0, after: 50 },
  ],
})

// 規格 rebirth 的「level 180 warrior at 5 percent」
const eligiblePreview = RebirthPreviewVo.create({
  level: 180,
  requiredLevel: 100,
  available: true,
  retainPercent: 5,
  tiers: belowPreview.tiers,
  abilities: [
    { ability: "strength", current: 498, growth: 448, retained: 23, after: 73 },
    { ability: "intelligence", current: 112, growth: 90, retained: 5, after: 27 },
    { ability: "agility", current: 205, growth: 179, retained: 9, after: 35 },
    { ability: "spirit", current: 214, growth: 179, retained: 9, after: 44 },
    { ability: "maxHealthPoints", current: 9640, growth: 8950, retained: 448, after: 1138 },
    { ability: "maxManaPoints", current: 1205, growth: 537, retained: 27, after: 695 },
  ],
})

// 規格「Confirmation lists equipment that turns inactive」：力量需求 127 的劍與 131 的頭盔，轉生後力量 73
const sword = makeItem({
  inventoryId: 1,
  name: "大劍",
  category: "Weapon",
  requires: { strength: 127, intelligence: 0, agility: 0, spirit: 0 },
})
const helmet = makeItem({
  inventoryId: 2,
  name: "鐵盔",
  category: "Head",
  requires: { strength: 131, intelligence: 0, agility: 0, spirit: 0 },
})
const wearingSwordAndHelmet = makeInventory([], {
  equipment: [
    { slot: "Head", item: helmet, quantity: 1, active: true },
    { slot: "Weapon", item: sword, quantity: 1, active: true },
  ],
})

// 轉生後重新要的預覽：Lv 1、本輪還沒有成長
const levelOnePreview = RebirthPreviewVo.create({
  level: 1,
  requiredLevel: 100,
  available: false,
  retainPercent: 0,
  tiers: belowPreview.tiers,
  abilities: eligiblePreview.abilities.map((row) => ({
    ...row,
    current: row.after,
    growth: 0,
    retained: 0,
  })),
})

// 規格「Completion for the example warrior」：先結算的兩小時 300 場、途中升過級
const rebornCharacter = makeCharacter({ name: "收尾者", jobName: "戰士", level: 1 })
const settledOffline = makeOffline({
  levelUp: makeLevelUpReport(),
  offline: {
    awaySeconds: 7200,
    capped: false,
    items: [],
    discardedItems: 0,
    missions: [],
    captured: [],
  },
})
const rebirthResult = RebirthResultVo.create({
  character: rebornCharacter,
  retainPercent: 5,
  retained: [
    { ability: "strength", amount: 23 },
    { ability: "intelligence", amount: 5 },
    { ability: "agility", amount: 9 },
    { ability: "spirit", amount: 9 },
    { ability: "maxHealthPoints", amount: 448 },
    { ability: "maxManaPoints", amount: 27 },
  ],
  offline: settledOffline,
})

const rebirthApi = (): Partial<TempleApi> => ({
  getRebirth: vi.fn().mockResolvedValueOnce(eligiblePreview).mockResolvedValue(levelOnePreview),
  rebirth: vi.fn().mockResolvedValue(rebirthResult),
})

const confirmRebirth = async () => {
  fireEvent.click(await screen.findByRole("button", { name: "轉生" }))
  const popup = screen.getByRole("dialog", { name: "轉生確認" })
  fireEvent.click(within(popup).getByRole("button", { name: "轉生" }))
}

const renderTemple = (api: Partial<TempleApi> = {}) => {
  const fullApi: TempleApi = {
    getRebirth: vi.fn().mockResolvedValue(belowPreview),
    getInventory: vi.fn().mockResolvedValue(makeInventory()),
    rebirth: vi.fn(),
    ...api,
  }
  const onBack = vi.fn()
  const onCharacterChange = vi.fn()
  const onAdventureSettled = vi.fn()
  render(
    <TempleScreen
      api={fullApi}
      character={makeCharacter({
        name: "收尾者",
        jobName: "戰士",
        baseStats: { strength: 498, intelligence: 112, agility: 205, spirit: 214 },
      })}
      onCharacterChange={onCharacterChange}
      onAdventureSettled={onAdventureSettled}
      onBack={onBack}
    />,
  )
  return { api: fullApi, onBack, onCharacterChange, onAdventureSettled }
}

// 規格 rebirth-screen「Open the temple」「Back returns to the guild square」：進來就要預覽，左上「‹ 公會前」離開
test("back returns to the guild square", () => {
  const { api, onBack } = renderTemple()

  expect(api.getRebirth).toHaveBeenCalledTimes(1)
  fireEvent.click(screen.getByRole("button", { name: "公會前" }))

  expect(onBack).toHaveBeenCalledTimes(1)
})

// 規格「Oath heading and signature row」
test("shows job, level and oath-taker", async () => {
  renderTemple({ getRebirth: vi.fn().mockResolvedValue(eligiblePreview) })

  const oath = await screen.findByRole("region", { name: "轉生誓約" })
  expect(within(oath).getByRole("heading", { level: 2 })).toHaveTextContent(
    "轉生誓約Oath of Rebirth戰士 Lv 180",
  )
  expect(within(oath).getByText("立誓者")).toBeInTheDocument()
  expect(within(oath).getByText("收尾者")).toBeInTheDocument()
})

// 規格「Rows for the example warrior」「Retain percent scale」
test("eligible character sees six ability rows", async () => {
  renderTemple({ getRebirth: vi.fn().mockResolvedValue(eligiblePreview) })

  const rows = await screen.findAllByRole("listitem", { name: /→/ })
  expect(rows.map((row) => row.getAttribute("aria-label"))).toEqual([
    "力量 498 → 73，本輪 +448・留 +23",
    "智力 112 → 27，本輪 +90・留 +5",
    "敏捷 205 → 35，本輪 +179・留 +9",
    "精神 214 → 44，本輪 +179・留 +9",
    "HP 9,640 → 1,138，本輪 +8,950・留 +448",
    "SP 1,205 → 695，本輪 +537・留 +27",
  ])
  expect(screen.getByText("5%")).toBeInTheDocument()
  expect(screen.getByRole("button", { name: "轉生" })).toBeEnabled()
})

// 規格「Level 62」
test("below level 100 sees progress and a disabled button", async () => {
  renderTemple()

  expect(await screen.findByRole("progressbar")).toHaveAttribute("aria-valuetext", "Lv 62 / 100")
  expect(screen.queryAllByRole("listitem", { name: /→/ })).toEqual([])
  expect(screen.getByText("—")).toBeInTheDocument()
  expect(screen.getByRole("button", { name: "轉生" })).toBeDisabled()
})

// 規格「Kept items note opens from the info button」：進畫面收起、未達也能按
test("info button toggles the kept items note", async () => {
  renderTemple()

  const info = await screen.findByRole("button", { name: "保留的項目" })
  expect(screen.queryByRole("note")).toBeNull()
  expect(info).toHaveAttribute("aria-expanded", "false")

  fireEvent.click(info)
  const note = screen.getByRole("note")
  expect(within(note).getByText("全部保留")).toBeInTheDocument()
  expect(
    within(note)
      .getAllByRole("listitem")
      .map((item) => item.textContent),
  ).toEqual(["職業・熟練度・奧義", "技能等級・裝備・道具", "金錢・同伴・密藥能力"])
  expect(info).toHaveAttribute("aria-expanded", "true")

  fireEvent.click(info)
  expect(screen.queryByRole("note")).toBeNull()
})

// 規格「Confirmation without inactive equipment」：一定先問、不送；開著時台詞泡泡藏起來
test("asks before sending", async () => {
  const { api } = renderTemple({ getRebirth: vi.fn().mockResolvedValue(eligiblePreview) })

  fireEvent.click(await screen.findByRole("button", { name: "轉生" }))

  const popup = screen.getByRole("dialog", { name: "轉生確認" })
  expect(popup).toHaveTextContent("轉生後回到 Lv 1，無法復原。")
  expect(within(popup).queryByText("以下裝備會失效")).toBeNull()
  expect(within(popup).getByRole("button", { name: "取消" })).toBeInTheDocument()
  expect(within(popup).getByRole("button", { name: "轉生" })).toBeInTheDocument()
  expect(screen.queryByRole("status", { name: "祭司" })).toBeNull()
  expect(api.rebirth).not.toHaveBeenCalled()
})

// 規格「Confirmation lists equipment that turns inactive」：照人偶順序，武器在頭部前面
test("lists equipment that turns inactive", async () => {
  renderTemple({
    getRebirth: vi.fn().mockResolvedValue(eligiblePreview),
    getInventory: vi.fn().mockResolvedValue(wearingSwordAndHelmet),
  })

  fireEvent.click(await screen.findByRole("button", { name: "轉生" }))

  const popup = screen.getByRole("dialog", { name: "轉生確認" })
  expect(within(popup).getByText("以下裝備會失效")).toBeInTheDocument()
  expect(
    within(popup)
      .getAllByRole("listitem")
      .map((row) => row.textContent),
  ).toEqual(["大劍武器", "鐵盔頭部"])
})

// 規格「Cancel sends nothing」
test("cancel sends nothing", async () => {
  const { api } = renderTemple({ getRebirth: vi.fn().mockResolvedValue(eligiblePreview) })

  fireEvent.click(await screen.findByRole("button", { name: "轉生" }))
  fireEvent.click(screen.getByRole("button", { name: "取消" }))

  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())
  expect(api.rebirth).not.toHaveBeenCalled()
  expect(screen.getAllByRole("listitem", { name: /→/ })).toHaveLength(6)
  expect(screen.getByRole("status", { name: "祭司" })).toBeInTheDocument()
})

// 規格「Completion for the example warrior」：數字用回應的
test("shows the completion popup from the response", async () => {
  const { api } = renderTemple(rebirthApi())

  await confirmRebirth()

  const popup = await screen.findByRole("dialog", { name: "轉生完成" })
  expect(api.rebirth).toHaveBeenCalledTimes(1)
  expect(popup).toHaveTextContent("轉生完成Reborn")
  expect(popup).toHaveTextContent("Lv 1保留 5%")
  expect(
    within(popup)
      .getAllByRole("listitem")
      .map((row) => row.textContent),
  ).toEqual(["力量+23", "智力+5", "敏捷+9", "精神+9", "HP+448", "SP+27"])
  expect(screen.queryByRole("status", { name: "祭司" })).toBeNull()
})

// 規格「After confirming」「Completion line stays」：重新要預覽、角色換成回應的
test("after confirming shows level 1 and the completion line", async () => {
  const { api, onCharacterChange } = renderTemple(rebirthApi())

  await confirmRebirth()
  const popup = await screen.findByRole("dialog", { name: "轉生完成" })
  fireEvent.click(within(popup).getByRole("button", { name: "確定" }))

  expect(await screen.findByRole("progressbar")).toHaveAttribute("aria-valuetext", "Lv 1 / 100")
  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())
  expect(api.getRebirth).toHaveBeenCalledTimes(2)
  expect(screen.getByRole("button", { name: "轉生" })).toBeDisabled()
  expect(onCharacterChange).toHaveBeenCalledWith(rebornCharacter)
  expect(screen.getByRole("status", { name: "祭司" })).toHaveTextContent(
    "星光記住你的努力了。從這裡，重新出發吧。",
  )
})

// 規格「Line follows eligibility」
test("line follows eligibility", async () => {
  renderTemple()
  expect(await screen.findByRole("status", { name: "祭司" })).toHaveTextContent(
    "星光還沒為你停下腳步。走到 Lv 100，再來找我吧。",
  )
})

test("eligible character hears the welcome line", async () => {
  renderTemple({ getRebirth: vi.fn().mockResolvedValue(eligiblePreview) })
  expect(await screen.findByRole("status", { name: "祭司" })).toHaveTextContent(
    "歡迎回來，旅人。要把這段旅程交給星光嗎？",
  )
})

// 規格「The offline report of a rebirth is kept for the adventure screen」：拿掉升級再交出去
test("keeps the offline report without its level-up", async () => {
  const { onAdventureSettled } = renderTemple(rebirthApi())

  await confirmRebirth()
  await screen.findByRole("dialog", { name: "轉生完成" })

  expect(onAdventureSettled).toHaveBeenCalledTimes(1)
  const kept = onAdventureSettled.mock.calls[0]?.[0] as typeof settledOffline
  expect(kept.levelUp).toBeNull()
  expect(kept.offline).toBe(settledOffline.offline)
  expect(kept.summary).toBe(settledOffline.summary)
  expect(screen.queryByRole("dialog", { name: /升級|離開期間/ })).toBeNull()
})

// 規格「Preview fails to load」：讀取中＋共用讀取失敗彈窗；再試一次重讀、關閉回公會前
test("load failure offers retry", async () => {
  const getRebirth = vi
    .fn()
    .mockRejectedValueOnce(new TypeError("Failed to fetch"))
    .mockResolvedValue(eligiblePreview)
  const { onBack } = renderTemple({ getRebirth })

  const popup = await screen.findByRole("alertdialog", { name: "讀取失敗" })
  expect(screen.getByRole("status", { name: "讀取中" })).toBeInTheDocument()
  fireEvent.click(within(popup).getByRole("button", { name: "再試一次" }))

  expect(await screen.findAllByRole("listitem", { name: /→/ })).toHaveLength(6)
  expect(getRebirth).toHaveBeenCalledTimes(2)
  expect(screen.queryByRole("alertdialog")).toBeNull()
  expect(onBack).not.toHaveBeenCalled()
})

test("load failure closes back to the guild square", async () => {
  const { onBack } = renderTemple({
    getRebirth: vi.fn().mockRejectedValue(new TypeError("Failed to fetch")),
  })

  const popup = await screen.findByRole("alertdialog", { name: "讀取失敗" })
  fireEvent.click(within(popup).getByRole("button", { name: "關閉" }))

  await waitFor(() => expect(onBack).toHaveBeenCalledTimes(1))
})

// 規格「Rebirth request fails」：不跳框、祭司說失敗那句（錯誤色）、數字不動、按鈕能再按
test("failed rebirth keeps the numbers and speaks the failure line", async () => {
  const { onCharacterChange, onAdventureSettled } = renderTemple({
    getRebirth: vi.fn().mockResolvedValue(eligiblePreview),
    rebirth: vi.fn().mockRejectedValue(new TypeError("Failed to fetch")),
  })

  await confirmRebirth()

  const bubble = await screen.findByText("祈禱被打斷了……稍後再來一次吧。")
  expect(bubble.closest("p")).toHaveClass("temple__bubble--failed")
  expect(screen.queryByRole("dialog")).toBeNull()
  expect(screen.queryByRole("alertdialog")).toBeNull()
  expect(screen.getAllByRole("listitem", { name: /→/ })[0]).toHaveAttribute(
    "aria-label",
    "力量 498 → 73，本輪 +448・留 +23",
  )
  expect(screen.getByRole("button", { name: "轉生" })).toBeEnabled()
  expect(onCharacterChange).not.toHaveBeenCalled()
  expect(onAdventureSettled).not.toHaveBeenCalled()
})

// 規格「Second press while sending is ignored」
test("second confirm while sending is ignored", async () => {
  const { api } = renderTemple({
    getRebirth: vi.fn().mockResolvedValue(eligiblePreview),
    rebirth: vi.fn(() => new Promise<never>(() => undefined)),
  })

  await confirmRebirth()
  await confirmRebirth()

  expect(api.rebirth).toHaveBeenCalledTimes(1)
})

// 審查：關掉完成彈窗後、新預覽還沒回來時，不留舊的 Lv 180 誓約書，也不能再按轉生
test("old oath is cleared while the fresh preview loads", async () => {
  renderTemple({
    getRebirth: vi
      .fn()
      .mockResolvedValueOnce(eligiblePreview)
      .mockImplementation(() => new Promise<never>(() => undefined)),
    rebirth: vi.fn().mockResolvedValue(rebirthResult),
  })

  await confirmRebirth()
  const popup = await screen.findByRole("dialog", { name: "轉生完成" })
  fireEvent.click(within(popup).getByRole("button", { name: "確定" }))
  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())

  expect(screen.queryByText(/Lv 180/)).toBeNull()
  expect(screen.queryByRole("button", { name: "轉生" })).toBeNull()
  expect(screen.getByRole("status", { name: "讀取中" })).toBeInTheDocument()
})
