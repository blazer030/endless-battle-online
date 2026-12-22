import { act, fireEvent, screen, within } from "@testing-library/react"
import { afterEach, beforeEach, expect, test, vi } from "vitest"
import type { CurrentAreaStars } from "../../game/world"
import { renderAdventure } from "./renderAdventure"
import {
  advanceResponse,
  createAdventureApi,
  hunter,
  makeLiberation,
  moveResponse,
  offlineResponse,
  openMap,
  starWorld,
} from "./testing"

beforeEach(() => {
  vi.useFakeTimers()
  vi.setSystemTime(new Date("2026-12-23T03:00:00Z"))
})

afterEach(() => {
  vi.useRealTimers()
})

const settle = () =>
  act(async () => {
    await vi.advanceTimersByTimeAsync(0)
  })

const stars = (selected: number, liberationReady = false, total = 5): CurrentAreaStars => ({
  selected,
  total,
  liberationReady,
})

const settledApi = (areaStars: CurrentAreaStars, overrides = {}) =>
  createAdventureApi({
    enterAdventure: vi.fn().mockResolvedValue(offlineResponse({ areaStars })),
    advance: vi.fn().mockResolvedValue(advanceResponse({ areaStars })),
    ...overrides,
  })

const bar = () => screen.getByRole("button", { name: "開啟地圖" })
const barStars = () => within(bar()).getByRole("img", { name: /星/ })

// 規格 Stars on the bar
test("the location bar shows the selected stars after the location", async () => {
  await renderAdventure({ api: settledApi(stars(2)) })

  expect(bar()).toHaveTextContent(/^中央平原・香茅綠地2$/)
  expect(barStars()).toHaveAccessibleName("2 星")
})

// 規格 One selected star of five
test("one selected star of five is shown as 1", async () => {
  await renderAdventure({ api: settledApi(stars(1)) })

  expect(barStars()).toHaveTextContent("1")
})

// 規格 The bar follows a change of stars
test("the location bar follows a change of stars on the map", async () => {
  const getWorld = vi.fn().mockResolvedValue(starWorld({ selected: 2, unlocked: 3 }))
  const selectStars = vi.fn().mockResolvedValue(moveResponse(hunter, 5, null, stars(3)))
  await renderAdventure({ api: settledApi(stars(2), { getWorld, selectStars }) })
  const map = await openMap()

  fireEvent.click(map.getByRole("button", { name: "3 星" }))
  await settle()

  expect(barStars()).toHaveAccessibleName("3 星")
})

// 換別的大區的星數也會先結算：剛打滿的話，地點條要跟著亮
test("the location bar takes the settled stars after changing another continent", async () => {
  const getWorld = vi.fn().mockResolvedValue(starWorld({}, { selected: 1, unlocked: 2 }))
  const selectStars = vi.fn().mockResolvedValue(moveResponse(hunter, 5, null, stars(1, true)))
  await renderAdventure({ api: settledApi(stars(1), { getWorld, selectStars }) })
  const map = await openMap()
  fireEvent.click(map.getByRole("tab", { name: "魔法王國" }))

  fireEvent.click(map.getByRole("button", { name: "2 星" }))
  await settle()

  expect(barStars()).toHaveAccessibleName("1 星，可以解放")
})

// 規格 An area with one star
test("an area with one star shows no star on the bar", async () => {
  await renderAdventure({ api: settledApi(stars(1, false, 1)) })

  expect(bar()).toHaveTextContent(/^中央平原・香茅綠地$/)
  expect(within(bar()).queryByRole("img")).not.toBeInTheDocument()
})

// 規格 The area can be liberated
test("the star on the bar is marked when the area can be liberated", async () => {
  await renderAdventure({ api: settledApi(stars(1, true)) })

  expect(barStars()).toHaveAccessibleName("1 星，可以解放")
})

// 規格 The mark goes after liberating
test("the mark on the bar goes once the area is liberated", async () => {
  const getWorld = vi
    .fn()
    .mockResolvedValue(starWorld({ liberation: makeLiberation({ ready: true }) }))
  const liberate = vi.fn().mockResolvedValue(moveResponse(hunter, 5, null, stars(1)))
  await renderAdventure({ api: settledApi(stars(1, true), { getWorld, liberate }) })
  const map = await openMap()
  fireEvent.click(map.getByRole("button", { name: "2 星，未解放" }))

  fireEvent.click(map.getByRole("button", { name: "解放" }))
  await settle()

  expect(barStars()).toHaveAccessibleName("1 星")
})

// 移動到別的大區：換成那個大區的星數
test("the location bar follows a move to another continent", async () => {
  const getWorld = vi.fn().mockResolvedValue(starWorld())
  const moved = { ...hunter, placeId: 2, placeName: "試鍊洞窟" }
  const moveTo = vi.fn().mockResolvedValue(moveResponse(moved, 5, null, stars(4)))
  await renderAdventure({ api: settledApi(stars(1), { getWorld, moveTo }) })
  const map = await openMap()
  fireEvent.click(map.getByRole("tab", { name: "魔法王國" }))
  fireEvent.click(map.getByRole("button", { name: /^試鍊洞窟/ }))

  fireEvent.click(map.getByRole("button", { name: "前往" }))
  await settle()

  expect(barStars()).toHaveAccessibleName("4 星")
})
