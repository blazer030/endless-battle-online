import { act, fireEvent, screen, within } from "@testing-library/react"
import { afterEach, beforeEach, expect, test, vi } from "vitest"
import type { MissionProgressEvent } from "../../game/battleEvents"
import type { ActiveMission } from "../../game/missions"
import { renderAdventure } from "./renderAdventure"
import {
  advanceResponse,
  createAdventureApi,
  encounter,
  fightOnEntry,
  hunter,
  moveResponse,
  offlineResponse,
  openPlace,
  reward,
  world,
} from "./testing"

beforeEach(() => {
  vi.useFakeTimers()
  vi.setSystemTime(new Date("2026-12-27T00:30:00Z"))
})

afterEach(() => {
  vi.useRealTimers()
})

const settle = (milliseconds = 0) =>
  act(async () => {
    await vi.advanceTimersByTimeAsync(milliseconds)
  })

const hunt = (progress: number, overrides: Partial<ActiveMission> = {}): ActiveMission => ({
  id: "mission-1",
  title: "新人入門1",
  daily: false,
  kills: [{ monsterId: "monster-1", monsterName: "史萊姆", count: 5, progress }],
  deliver: [],
  deliverPet: null,
  requiredSkill: null,
  ready: progress >= 5,
  expiresAt: null,
  ...overrides,
})

const progressed = (progress: number): MissionProgressEvent => ({
  type: "mission",
  atSeconds: 2,
  missionId: "mission-1",
  title: "新人入門1",
  monsterId: "monster-1",
  monsterName: "史萊姆",
  progress,
  required: 5,
  requiresDelivery: false,
  completed: progress >= 5,
  skillTooLow: false,
})

const plaque = () => screen.queryByRole("button", { name: /^任務/ })
const amount = () => within(screen.getByRole("list", { name: "手邊的任務" })).getByText(/ \/ /)

const enter = async (missions: ActiveMission[], advance = vi.fn()) => {
  const enterAdventure = vi.fn().mockResolvedValue(offlineResponse({ activeMissions: missions }))
  if (advance.getMockImplementation() === undefined)
    advance.mockResolvedValue(advanceResponse({ activeMissions: missions }))
  await renderAdventure({ api: createAdventureApi({ enterAdventure, advance }) })
}

test("the first response shows the plaque at once, and none without missions", async () => {
  await enter([hunt(3)])
  expect(plaque()).toHaveAccessibleName("任務 1")
})

test("without active missions there is no plaque", async () => {
  await enter([])
  expect(plaque()).not.toBeInTheDocument()
})

// 規格 A kill advances the plaque when it is played
test("a kill advances the plaque when it is played, not when the response arrives", async () => {
  const later = { activeMissions: [hunt(4)] }
  const fight = [encounter(), reward({ atSeconds: 2 }), progressed(4)]
  await enter([hunt(3)], fightOnEntry({ events: fight, waitSecondsLeft: 5, ...later }, later))
  fireEvent.click(plaque()!)
  await settle(1_000)
  expect(amount()).toHaveTextContent("3 / 5")
  expect(screen.queryByText("+1")).not.toBeInTheDocument()

  await settle(1_100)
  expect(amount()).toHaveTextContent("4 / 5")
  expect(screen.getByText("+1")).toBeInTheDocument()

  await settle(2_000)
  expect(amount()).toHaveTextContent("4 / 5")
  expect(screen.queryByText("+1")).not.toBeInTheDocument()
})

// 規格 A response without events arrives while earlier fights are still playing（回到前景會重新結算）
test("a response without events waits for the fights still playing", async () => {
  const later = { activeMissions: [hunt(4)] }
  const fight = [encounter(), reward({ atSeconds: 2 }), progressed(4)]
  const enterAdventure = vi
    .fn()
    .mockResolvedValueOnce(offlineResponse({ activeMissions: [hunt(3)] }))
    .mockResolvedValue(offlineResponse({ waitSecondsLeft: 5, ...later }))
  const advance = fightOnEntry({ events: fight, waitSecondsLeft: 5, ...later }, later)
  await renderAdventure({ api: createAdventureApi({ enterAdventure, advance }) })
  fireEvent.click(plaque()!)
  await settle(500)

  act(() => void document.dispatchEvent(new Event("visibilitychange")))
  await settle(500)
  expect(enterAdventure).toHaveBeenCalledTimes(2)
  expect(amount()).toHaveTextContent("3 / 5")

  await settle(1_100)
  expect(amount()).toHaveTextContent("4 / 5")
})

test("the last kill flashes gold once and keeps the seal", async () => {
  const later = { activeMissions: [hunt(5)] }
  const fight = [encounter(), progressed(5)]
  await enter([hunt(4)], fightOnEntry({ events: fight, waitSecondsLeft: 5, ...later }, later))
  await settle(2_100)
  expect(screen.getByTestId("plaque-flash")).toBeInTheDocument()
  await settle(2_000)
  expect(screen.queryByTestId("plaque-flash")).not.toBeInTheDocument()
  expect(screen.getByTestId("plaque-seal")).toBeInTheDocument()
})

// 規格 Two missions turn ready from the same kill；第三張的交付是同一刻換上的現況才湊齊的
test("missions turning ready together all flash their rows in one flash", async () => {
  const second = { id: "mission-2", title: "清理草地" }
  const delivery = (owned: number) =>
    hunt(0, {
      id: "mission-3",
      title: "收集蜘蛛絲",
      kills: [],
      deliver: [{ itemId: "item-web", name: "蜘蛛絲", quantity: 3, owned }],
      ready: owned >= 3,
    })
  const later = { activeMissions: [hunt(5), hunt(5, second), delivery(3)] }
  const fight = [
    encounter(),
    progressed(5),
    { ...progressed(5), missionId: "mission-2", title: "清理草地" },
  ]
  await enter(
    [hunt(4), hunt(4, second), delivery(2)],
    fightOnEntry({ events: fight, waitSecondsLeft: 5, ...later }, later),
  )
  fireEvent.click(plaque()!)
  await settle(2_100)
  expect(screen.getAllByTestId("plaque-flash")).toHaveLength(1)
  expect(screen.getAllByTestId("row-flash")).toHaveLength(3)
  await settle(2_000)
  expect(screen.queryByTestId("plaque-flash")).not.toBeInTheDocument()
})

test("a mission ready on entry does not flash", async () => {
  await enter([hunt(5)])
  expect(screen.getByTestId("plaque-seal")).toBeInTheDocument()
  expect(screen.queryByTestId("plaque-flash")).not.toBeInTheDocument()
})

// 規格 A daily mission expires
test("the plaque goes away when its only daily mission expires", async () => {
  const daily = hunt(3, { daily: true, expiresAt: new Date("2026-12-27T00:30:03Z") })
  const advance = vi.fn(() => new Promise<never>(() => {}))
  await enter([daily], advance)
  expect(plaque()).toBeInTheDocument()
  await settle(3_000)
  expect(plaque()).not.toBeInTheDocument()
})

// 移動：舊地區沒播完的丟掉，掛牌直接換成移動時結算的現況
test("moving shows the missions settled by the move", async () => {
  const later = { activeMissions: [hunt(4)] }
  const moveTo = vi
    .fn()
    .mockResolvedValue(moveResponse(hunter, 5, null, undefined, offlineResponse(later)))
  const api = createAdventureApi({
    enterAdventure: vi.fn().mockResolvedValue(offlineResponse({ activeMissions: [hunt(3)] })),
    advance: fightOnEntry({ events: [encounter(), progressed(4)], ...later }, later),
    getWorld: vi.fn().mockResolvedValue(world()),
    moveTo,
  })
  await renderAdventure({ api })
  fireEvent.click(plaque()!)
  expect(amount()).toHaveTextContent("3 / 5")
  const place = await openPlace(/^中央平原/)
  fireEvent.click(place.getByRole("button", { name: /綠風草地/ }))
  fireEvent.click(place.getByRole("button", { name: /前往/ }))
  await settle()
  expect(moveTo).toHaveBeenCalled()
  expect(amount()).toHaveTextContent("4 / 5")
})
