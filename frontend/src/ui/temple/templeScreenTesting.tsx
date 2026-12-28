import { fireEvent, render, screen, within } from "@testing-library/react"
import { vi } from "vitest"
import { RebirthPreviewVo, RebirthResultVo } from "../../game/rebirth"
import {
  makeCharacter,
  makeInventory,
  makeItem,
  makeLevelUpReport,
  makeOffline,
} from "../../test/fixtures"
import { allShown, shown, wait } from "../../test/talkScreen"
import { jobChoices, warrior } from "../character/testing"
import { StageContext } from "../stage/stageContext"
import { TempleScreen, type TempleApi } from "./TempleScreen"

export const belowPreview = RebirthPreviewVo.create({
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
export const eligiblePreview = RebirthPreviewVo.create({
  level: 180,
  requiredLevel: 100,
  available: true,
  retainPercent: 5,
  tiers: belowPreview.tiers,
  abilities: [
    { ability: "strength", current: 1240, growth: 1000, retained: 100, after: 340 },
    { ability: "intelligence", current: 112, growth: 90, retained: 5, after: 27 },
    { ability: "agility", current: 205, growth: 179, retained: 9, after: 35 },
    { ability: "spirit", current: 214, growth: 179, retained: 9, after: 44 },
    { ability: "maxHealthPoints", current: 9640, growth: 8950, retained: 448, after: 1138 },
    { ability: "maxManaPoints", current: 1205, growth: 537, retained: 27, after: 695 },
  ],
})

// 轉生後重新要的預覽：Lv 1、本輪還沒有成長
export const levelOnePreview = RebirthPreviewVo.create({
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

export const rebornCharacter = makeCharacter({
  name: "收尾者",
  jobId: "job-6",
  jobName: "戰士",
  level: 1,
})

// 先結算的兩小時 300 場、途中升過級
export const settledOffline = makeOffline({
  character: makeCharacter({ level: 180 }),
  levelUp: makeLevelUpReport(),
  offline: {
    awaySeconds: 7200,
    capped: false,
    items: [],
    discardedItems: 0,
    missions: [],
  },
})

// 規格「Result of the ceremony」：跟轉生前的預覽（5%）不同，畫面要用回應的
export const rebirthResult = RebirthResultVo.create({
  character: rebornCharacter,
  retainPercent: 10,
  retained: [
    { ability: "strength", amount: 100 },
    { ability: "intelligence", amount: 20 },
    { ability: "agility", amount: 60 },
    { ability: "spirit", amount: 20 },
    { ability: "maxHealthPoints", amount: 800 },
    { ability: "maxManaPoints", amount: 150 },
  ],
  offline: settledOffline,
})

export const ring = (overrides: { strength?: number; active?: boolean } = {}) =>
  makeInventory([], {
    equipment: [
      {
        slot: "Accessory",
        quantity: 1,
        item: makeItem({
          inventoryId: 21,
          name: "力士指環",
          category: "Accessory",
          requires: {
            strength: overrides.strength ?? 400,
            intelligence: 0,
            agility: 0,
            spirit: 0,
          },
        }),
        active: overrides.active ?? true,
      },
    ],
  })

export const createTempleApi = (overrides: Partial<TempleApi> = {}): TempleApi => ({
  getJobs: vi.fn().mockResolvedValue(jobChoices()),
  changeJob: vi.fn(),
  getRebirth: vi.fn().mockResolvedValue(eligiblePreview),
  getInventory: vi.fn().mockResolvedValue(makeInventory()),
  rebirth: vi.fn(),
  ...overrides,
})

type Options = {
  api?: TempleApi
  character?: typeof warrior
  fromCharacter?: boolean
}

export const renderTemple = async ({
  api = createTempleApi(),
  character = warrior,
  fromCharacter = false,
}: Options = {}) => {
  const onBack = vi.fn()
  const onCharacterChange = vi.fn()
  const onAdventureSettled = vi.fn()
  const { unmount } = render(
    <StageContext value={{ height: 683, scale: 1 }}>
      <TempleScreen
        api={api}
        character={character}
        fromCharacter={fromCharacter}
        onCharacterChange={onCharacterChange}
        onAdventureSettled={onAdventureSettled}
        onBack={onBack}
      />
    </StageContext>,
  )
  await wait()
  return { api, onBack, onCharacterChange, onAdventureSettled, unmount }
}

// 對話框上的字：結果那一行與台詞
export const spoken = (role: "status" | "alert" = "status") => shown(role).textContent

export const optionNames = () =>
  allShown("button")
    .filter((button) => button.closest(".group\\/talk") !== null)
    .map((button) => button.textContent)

export const panel = (name: string) => within(shown("region", name))
export const rowNames = (list: string) =>
  within(shown("list", list))
    .queryAllByRole("button")
    .map((row) => row.getAttribute("aria-label"))

export const press = async (element: HTMLElement) => {
  fireEvent.click(element)
  await wait()
}
export const openTier = (name: string) => press(shown("tab", name))
// 職業列：名稱後面接著標籤與條件
export const openRow = (name: string) => press(shown("button", new RegExp(`^${name}( |$)`)))

export const card = () => screen.getByTestId("talk-card")
