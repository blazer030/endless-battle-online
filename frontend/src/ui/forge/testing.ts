import { vi } from "vitest"
import { RecipeVo } from "../../game/forge"
import { makeCharacter, makeInventory, makeItem } from "../../test/fixtures"
import type { ForgeScreenApi } from "./ForgeScreen"

// 示範角色：錢 52,300（同 ForgeFit）
export const smithy = makeCharacter({ name: "收尾者", money: 52_300 })

export const ironSword = makeItem({
  inventoryId: 1,
  itemId: "item-10",
  name: "鐵劍",
  refineMax: 5,
  holes: 1,
  contentOrder: 10,
})

export const forgeInventory = () => makeInventory([ironSword])

export const shieldRecipe = RecipeVo.create({
  id: "recipe-1",
  resultItemId: "item-308",
  resultName: "鋼鐵圓桌盾",
  resultCategory: "Hand",
  resultQuantity: 1,
  materials: [{ itemId: "item-125", name: "圓桌盾", quantity: 1 }],
  successRate: 100,
  costPerAttempt: 1000,
  requiredMission: null,
})

export const createForgeApi = (overrides: Partial<ForgeScreenApi> = {}): ForgeScreenApi => ({
  getMyCharacter: vi.fn().mockResolvedValue(smithy),
  getInventory: vi.fn().mockResolvedValue(forgeInventory()),
  getRecipes: vi.fn().mockResolvedValue([shieldRecipe]),
  ...overrides,
})

// 翻書動畫的替身：open／close／turn 掛著，finish() 才播完
export const fakeLedgerBook = () => {
  const pending: (() => void)[] = []
  const play = () => new Promise<void>((resolve) => pending.push(resolve))
  const book = { open: vi.fn(play), close: vi.fn(play), turn: vi.fn(play), dispose: vi.fn() }
  return {
    book,
    create: vi.fn(async () => book),
    finish: () => pending.shift()?.(),
  }
}
