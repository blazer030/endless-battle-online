import { act, fireEvent, render, screen, within, type ByRoleOptions } from "@testing-library/react"
import { expect, vi } from "vitest"
import type { ApiClient } from "../../api/client"
import type { CharacterVo } from "../../game/character"
import { RecipeVo, type DropPlace, type ItemSources } from "../../game/forge"
import type { InventoryItem, InventoryVo } from "../../game/inventory"
import { makeItem, noSources, plainResult } from "../../test/fixtures"
import { ForgeTalkScreen, type ForgeScreenApi } from "./ForgeTalkScreen"
import { createForgeApi, forgeInventoryWith, smithy } from "./testing"

// 收起的前層與後面的面板都還在 DOM 裡、是 inert 的：只算按得到、看得到的
const isShown = (element: Element) => element.closest("[inert]") === null

export const allShown = (role: string, options: ByRoleOptions = {}) =>
  screen.queryAllByRole(role, options).filter(isShown)
export const shown = (role: string, name?: string | RegExp): HTMLElement => {
  const found = allShown(role, name === undefined ? {} : { name })
  expect(found, `${role} ${name}`).toHaveLength(1)
  return found[0]
}
export const click = (name: string | RegExp, role = "button") => {
  const element = shown(role, name)
  expect(element).toBeEnabled()
  fireEvent.click(element)
}
export const clickAndWait = async (name: string | RegExp) => {
  click(name)
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 0))
  })
}

// 正在用的面板、前層的對話框、點一下繼續的背景
export const panel = () => {
  const found = allShown("region")
  expect(found).toHaveLength(1)
  return found[0]
}
// 配方頁的「合成」跟返回同名，要指名是面板裡的
export const clickInPanel = (name: string) =>
  fireEvent.click(within(panel()).getByRole("button", { name }))
export const rows = () => [...panel().querySelectorAll("li")].map((row) => row.textContent)
export const optionNames = () => allShown("button").map((button) => button.textContent)

export type ForgeApiOverrides = Partial<ForgeScreenApi & Pick<ApiClient, "getStoneRecipes">>
export const createTalkApi = (overrides: ForgeApiOverrides = {}): ForgeScreenApi => ({
  ...createForgeApi(),
  getStoneRecipes: vi.fn().mockResolvedValue([]),
  ...overrides,
})

export const inventoryOf = (worn: InventoryItem[], bag: InventoryItem[] = []): InventoryVo =>
  forgeInventoryWith({ worn, bag })

type Options = {
  inventory?: InventoryVo
  character?: CharacterVo
  recipes?: readonly RecipeVo[]
  api?: ForgeApiOverrides
}

export const renderTalkForge = async ({ inventory, character, recipes, api }: Options = {}) => {
  const talkApi = createTalkApi({
    ...(inventory && { getInventory: vi.fn().mockResolvedValue(inventory) }),
    ...(character && { getMyCharacter: vi.fn().mockResolvedValue(character) }),
    ...(recipes && { getRecipes: vi.fn().mockResolvedValue(recipes) }),
    ...api,
  })
  const handlers = { onBack: vi.fn(), onOpenSource: vi.fn(), onCharacterChange: vi.fn() }
  const screenOf = (away: boolean) => (
    <ForgeTalkScreen api={talkApi} character={smithy} away={away} {...handlers} />
  )
  const { rerender } = render(screenOf(false))
  await act(async () => {})
  return { api: talkApi, ...handlers, setAway: (away: boolean) => rerender(screenOf(away)) }
}

export const drop = (
  placeId: number,
  placeName: string,
  recommendedMinimum: number,
  subPlace: number | null = null,
): DropPlace => ({ placeId, placeName, areaId: "central", subPlace, recommendedMinimum })

export const weaponRecipe = (
  id: string,
  resultName: string,
  sources: Partial<ItemSources> = {},
  overrides: Partial<Parameters<typeof RecipeVo.create>[0]> = {},
) =>
  RecipeVo.create({
    id,
    resultItemId: `item-${id}`,
    resultName,
    resultCategory: "Weapon",
    resultQuantity: 1,
    materials: [
      { itemId: "fang", name: "獠牙", quantity: 1, sources: { ...noSources, ...sources } },
    ],
    result: plainResult,
    successRate: 60,
    costPerAttempt: 1000,
    requiredMission: null,
    ...overrides,
  })

export const fangs = (quantity: number) =>
  makeItem({ inventoryId: 60, itemId: "fang", name: "獠牙", category: "Material", quantity })
