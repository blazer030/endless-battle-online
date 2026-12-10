import { fireEvent, render, screen, waitFor, within } from "@testing-library/react"
import { expect, test, vi } from "vitest"
import { RebirthPreviewVo } from "../../game/rebirth"
import { makeCharacter, makeInventory, makeItem } from "../../test/fixtures"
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

const renderTemple = (api: Partial<TempleApi> = {}) => {
  const fullApi: TempleApi = {
    getRebirth: vi.fn().mockResolvedValue(belowPreview),
    getInventory: vi.fn().mockResolvedValue(makeInventory()),
    rebirth: vi.fn(),
    ...api,
  }
  const onBack = vi.fn()
  render(
    <TempleScreen
      api={fullApi}
      character={makeCharacter({
        name: "收尾者",
        jobName: "戰士",
        baseStats: { strength: 498, intelligence: 112, agility: 205, spirit: 214 },
      })}
      onCharacterChange={vi.fn()}
      onAdventureSettled={vi.fn()}
      onBack={onBack}
    />,
  )
  return { api: fullApi, onBack }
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
