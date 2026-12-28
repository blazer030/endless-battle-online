import { act, fireEvent, screen, within } from "@testing-library/react"
import { afterEach, beforeEach, expect, test, vi } from "vitest"
import { ApiError } from "../../api/client"
import { renderAdventure } from "./renderAdventure"
import {
  advanceResponse,
  createAdventureApi,
  encounter,
  fightOnEntry,
  attack,
  hunter,
  moveResponse,
  openMap,
  saying,
  starWorld,
} from "./testing"

beforeEach(() => {
  vi.useFakeTimers()
  vi.setSystemTime(new Date("2026-12-23T03:00:00Z"))
})

afterEach(() => {
  vi.useRealTimers()
})

const settle = (milliseconds = 0) =>
  act(async () => {
    await vi.advanceTimersByTimeAsync(milliseconds)
  })

const starRow = () => within(screen.getByRole("group", { name: /^星數/ }))

// 規格 The four states of the stars
test("the stars of a continent are selected, liberated, next or locked", async () => {
  const getWorld = vi.fn().mockResolvedValue(starWorld({ selected: 2, unlocked: 3 }))
  await renderAdventure({ api: createAdventureApi({ getWorld }) })

  await openMap()

  const stars = within(screen.getByRole("group", { name: "星數 2，已解放到 3" }))
  expect(stars.getAllByRole("button").map((star) => star.getAttribute("aria-label"))).toEqual([
    "1 星",
    "2 星",
    "3 星",
    "4 星，未解放",
  ])
  expect(stars.getByRole("button", { pressed: true })).toHaveAccessibleName("2 星")
  expect(stars.getByRole("img", { name: "5 星，未解放" })).toBeInTheDocument()
  const states = [...screen.getByRole("group", { name: /^星數/ }).children].map((star) =>
    star.getAttribute("data-state"),
  )
  expect(states).toEqual(["selected", "selected", "liberated", "next", "locked"])
})

// 規格 Raising the stars of the current continent
test("raising the stars shows the new levels and keeps the map open", async () => {
  const getWorld = vi
    .fn()
    .mockResolvedValueOnce(starWorld({ selected: 1, unlocked: 2 }))
    .mockResolvedValue(starWorld({ selected: 2, unlocked: 2 }))
  const selectStars = vi.fn().mockResolvedValue(moveResponse(hunter))
  await renderAdventure({ api: createAdventureApi({ getWorld, selectStars }) })
  const map = await openMap()
  fireEvent.click(starRow().getByRole("button", { name: "2 星" }))
  await settle()

  expect(selectStars.mock.calls).toEqual([["central", 2]])
  expect(screen.getByRole("group", { name: "星數 2，已解放到 2" })).toBeInTheDocument()
  expect(screen.getByText("Lv +12")).toBeInTheDocument()
  expect(screen.getByText("×1.2")).toBeInTheDocument()
  fireEvent.click(map.getByRole("button", { name: /^中央平原 建議 13–17/ }))
  const panel = within(screen.getByRole("region", { name: "地點" }))
  expect(panel.getByText("建議 Lv 13–17")).toBeInTheDocument()
  expect(panel.getByText("Lv 14")).toBeInTheDocument()
})

// 規格 Lowering the stars and pressing the selected star
test("pressing the selected star does nothing and a lower one lowers the stars", async () => {
  const getWorld = vi.fn().mockResolvedValue(starWorld({ selected: 3, unlocked: 3 }))
  const selectStars = vi.fn().mockResolvedValue(moveResponse(hunter))
  await renderAdventure({ api: createAdventureApi({ getWorld, selectStars }) })
  await openMap()

  fireEvent.click(starRow().getByRole("button", { name: "3 星" }))
  await settle()
  expect(selectStars).not.toHaveBeenCalled()

  fireEvent.click(starRow().getByRole("button", { name: "1 星" }))
  await settle()
  expect(selectStars.mock.calls).toEqual([["central", 1]])
})

// 規格 Battles not yet played are discarded：換星數前排好的那一下不再播，下一隻怪來自之後的請求
test("changing the stars of the current continent discards the unplayed battle", async () => {
  const advance = fightOnEntry({
    events: [encounter({ atSeconds: 0 }), attack({ atSeconds: 5, damage: 74 })],
  })
  const getWorld = vi.fn().mockResolvedValue(starWorld({ selected: 1, unlocked: 2 }))
  const selectStars = vi.fn().mockResolvedValue(moveResponse(hunter, 2))
  await renderAdventure({ api: createAdventureApi({ advance, getWorld, selectStars }) })
  await settle(100)
  expect(screen.getByRole("group", { name: "史萊姆" })).toBeInTheDocument()
  await openMap()
  advance.mockResolvedValue(
    advanceResponse({ events: [encounter({ monsterName: "飛兔", monsterLevel: 18 })] }),
  )

  fireEvent.click(starRow().getByRole("button", { name: "2 星" }))
  await settle()

  expect(screen.getByRole("region", { name: "地圖" })).toBeInTheDocument()
  expect(screen.queryByRole("group", { name: "史萊姆" })).not.toBeInTheDocument()
  await settle(2_100)
  expect(screen.getByRole("group", { name: "飛兔" })).toBeInTheDocument()
  await settle(5_000)
  expect(screen.queryByText(/造成 74 點傷害/)).not.toBeInTheDocument()
})

// 規格 The map shows and changes the stars：換別的大區的星數不影響戰鬥
test("changing the stars of another continent keeps the battle", async () => {
  const getWorld = vi.fn().mockResolvedValue(starWorld({}, { selected: 1, unlocked: 2 }))
  const selectStars = vi.fn().mockResolvedValue(moveResponse(hunter))
  await renderAdventure({
    api: createAdventureApi({
      advance: fightOnEntry({ events: [encounter({ atSeconds: 0 })] }),
      getWorld,
      selectStars,
    }),
  })
  await settle(100)
  const map = await openMap()
  fireEvent.click(map.getByRole("tab", { name: "魔法王國" }))

  fireEvent.click(starRow().getByRole("button", { name: "2 星" }))
  await settle()

  expect(selectStars.mock.calls).toEqual([["magic", 2]])
  expect(screen.getByRole("group", { name: "史萊姆" })).toBeInTheDocument()
})

// 規格 Stars that are not liberated cannot be selected
test("a star that is not liberated is never selected", async () => {
  const getWorld = vi.fn().mockResolvedValue(starWorld({ selected: 1, unlocked: 2 }))
  const { api } = await renderAdventure({ api: createAdventureApi({ getWorld }) })
  await openMap()

  fireEvent.click(starRow().getByRole("button", { name: "3 星，未解放" }))
  await settle()

  expect(api.selectStars).not.toHaveBeenCalled()
  expect(screen.getByRole("group", { name: "星數 1，已解放到 2" })).toBeInTheDocument()
  expect(starRow().queryByRole("button", { name: /^[45] 星/ })).not.toBeInTheDocument()
})

// 規格 Every star is liberated
test("a continent with every star liberated has no locked star", async () => {
  const getWorld = vi.fn().mockResolvedValue(starWorld({ selected: 2, unlocked: 5 }))
  await renderAdventure({ api: createAdventureApi({ getWorld }) })

  await openMap()

  expect(starRow().getAllByRole("button")).toHaveLength(5)
  expect(starRow().queryByLabelText(/未解放/)).not.toBeInTheDocument()
})

// 規格 A continent with one star
test("a continent with one star shows its tab and no stars", async () => {
  const getWorld = vi.fn().mockResolvedValue(starWorld({ total: 1 }))
  await renderAdventure({ api: createAdventureApi({ getWorld }) })
  const map = await openMap()

  expect(screen.queryByRole("group", { name: /^星數/ })).not.toBeInTheDocument()

  fireEvent.click(map.getByRole("tab", { name: "魔法王國" }))
  expect(screen.getByRole("group", { name: "星數 1，已解放到 1" })).toBeInTheDocument()
})

// 規格 The change fails
test("a refused change keeps the stars and levels", async () => {
  const getWorld = vi.fn().mockResolvedValue(starWorld({ selected: 1, unlocked: 2 }))
  const selectStars = vi.fn().mockRejectedValue(new ApiError(409, ["CONCURRENT_UPDATE"]))
  await renderAdventure({ api: createAdventureApi({ getWorld, selectStars }) })
  const map = await openMap()

  fireEvent.click(starRow().getByRole("button", { name: "2 星" }))
  await settle()

  expect(saying().getByRole("alert")).toHaveTextContent(
    "資料正被其他請求使用，請重試剛才沒有換好…… 我再試一次。",
  )
  expect(getWorld).toHaveBeenCalledTimes(1)
  expect(screen.getByRole("group", { name: "星數 1，已解放到 2" })).toBeInTheDocument()
  expect(map.getByRole("button", { name: /^中央平原 建議 1–5/ })).toBeInTheDocument()
})
