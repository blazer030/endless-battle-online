import { act, cleanup, fireEvent, screen, within } from "@testing-library/react"
import { afterEach, beforeEach, expect, test, vi } from "vitest"
import type { BattleEvent } from "../../game/battleEvents"
import { pressBack } from "../../test/deviceBack"
import { renderAdventure } from "./renderAdventure"
import {
  advanceResponse,
  attack,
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
  vi.setSystemTime(new Date("2026-12-05T03:00:00Z"))
})

afterEach(() => {
  vi.useRealTimers()
})

const advanceTime = (milliseconds: number) =>
  act(async () => {
    await vi.advanceTimersByTimeAsync(milliseconds)
  })
const open = () => fireEvent.click(screen.getByRole("button", { name: "統計" }))
const panel = () => within(screen.getByRole("region", { name: "掛機統計" }))
const close = () => fireEvent.click(panel().getByRole("button", { name: "關閉" }))
const values = () =>
  panel()
    .getAllByRole("definition")
    .map((value) => value.textContent)
const empty = ["—", "—", "—", "—"]
const round = (number: number): BattleEvent => ({
  type: "round",
  atSeconds: 0,
  round: number,
  skillCooldowns: [],
})
// 兩回合 2469 傷害：每回合 1234.5
const win: BattleEvent[] = [
  encounter(),
  round(1),
  attack({ damage: 69, targetHealthPointsAfter: 51 }),
  round(2),
  attack({ damage: 2400, targetHealthPointsAfter: 0 }),
  { type: "defeat", loser: "Monster", atSeconds: 1 },
  reward({ experience: 20, money: 10 }),
  { type: "interval", atSeconds: 5, waitSeconds: 5 },
]

// spectra-scenario: idle-statistics / Inspect and return
// spectra-scenario: idle-statistics / Inspect and return / Preserve the filter
test("戰鬥播完才顯示本次線上統計", async () => {
  const api = createAdventureApi({ advance: fightOnEntry({ events: win }) })
  await renderAdventure({ api })
  fireEvent.click(screen.getByRole("tab", { name: "掉落" }))
  open()
  await advanceTime(1500)
  expect(values()).toEqual(empty)
  expect(
    panel()
      .getAllByRole("term")
      .map((name) => name.textContent),
  ).toEqual(["每回合傷害", "每小時經驗", "每小時金錢", "勝率"])
  await advanceTime(3600)
  expect(values()).toEqual(["1,235", "7,200", "3,600", "100%"])
  expect(api.advance).toHaveBeenCalledTimes(1)
  pressBack()
  expect(screen.queryByRole("region", { name: "掛機統計" })).toBeNull()
  expect(screen.getByRole("tab", { name: "掉落" })).toHaveAttribute("aria-selected", "true")
  open()
  expect(values()).toEqual(["1,235", "7,200", "3,600", "100%"])
  close()
  expect(screen.getByRole("button", { name: "統計" })).toBeEnabled()
})

// spectra-scenario: idle-statistics / Mixed response
// spectra-scenario: idle-statistics / Mixed response / Ignore other totals
test("進場的等待、離線補算、略過的四勝和傭兵兩勝都不併入唯一的線上敗場", async () => {
  const api = createAdventureApi({
    enterAdventure: vi.fn().mockResolvedValue(
      offlineResponse({
        summary: { fights: 8, wins: 8, experience: 500, money: 200 },
        eventsCoverAll: false,
        waitSecondsLeft: 1,
        waitEvent: { type: "interval", atSeconds: 0, waitSeconds: 5 },
      }),
    ),
    advance: fightOnEntry({
      summary: { fights: 5, wins: 4, losses: 1, experience: 400, money: 100 },
      eventsCoverAll: false,
      mercenary: {
        name: "巴頓",
        fights: 2,
        wins: 2,
        experience: 40,
        money: 7,
        levelsGained: 0,
        remaining: 97,
        dismissed: false,
        recent: [],
      },
      events: [
        encounter(),
        round(1),
        attack(),
        { type: "defeat", loser: "Player", atSeconds: 2 },
        {
          type: "rest",
          atSeconds: 3,
          waitSeconds: 10,
          cost: 10,
          experiencePenalty: false,
          defeated: true,
        },
      ],
    }),
  })
  await renderAdventure({ api })
  await advanceTime(4200)
  open()
  expect(values()).toEqual(["74", "0", "0", "0%"])
})

// spectra-scenario: idle-statistics / Move during a battle
// spectra-scenario: idle-statistics / Move during a battle / Discard a queued hit
// spectra-scenario: idle-statistics / Start over
// spectra-scenario: idle-statistics / Start over / Fresh panel
test("換圖捨棄進行中戰鬥、保留完場統計，回城重進時清空", async () => {
  const moved = { ...hunter, subPlace: 2, subPlaceName: "綠風草地" }
  const api = createAdventureApi({
    advance: vi
      .fn()
      .mockResolvedValueOnce(advanceResponse({ events: win }))
      .mockResolvedValueOnce(
        advanceResponse({
          events: [
            encounter(),
            round(1),
            attack({ damage: 30, targetHealthPointsAfter: 90 }),
            { type: "escape", atSeconds: 2 },
            { type: "interval", atSeconds: 3, waitSeconds: 5 },
          ],
        }),
      )
      .mockResolvedValue(advanceResponse()),
    getWorld: vi.fn().mockResolvedValue(world()),
    moveTo: vi.fn().mockResolvedValue(moveResponse(moved)),
  })
  await renderAdventure({ api })
  await advanceTime(11200)
  const place = await openPlace(/^中央平原/)
  fireEvent.click(place.getByRole("button", { name: /綠風草地/ }))
  fireEvent.click(place.getByRole("button", { name: "前往" }))
  await advanceTime(2200)
  open()
  expect(values()).toEqual(["1,235", "7,200", "3,600", "100%"])
  close()
  fireEvent.click(screen.getByRole("button", { name: "城鎮" }))
  cleanup()
  await renderAdventure({ api })
  open()
  expect(values()).toEqual(empty)
})

// spectra-scenario: idle-statistics / Clear the sample
// spectra-scenario: idle-statistics / Clear the sample / Mid-fight reset
test("歸零後從下一場完整戰鬥重算", async () => {
  const advance = vi
    .fn()
    .mockResolvedValueOnce(advanceResponse({ events: win }))
    .mockResolvedValueOnce(advanceResponse({ events: win }))
    .mockResolvedValueOnce(
      advanceResponse({
        events: [
          encounter(),
          round(1),
          attack({ damage: 40, targetHealthPointsAfter: 80 }),
          { type: "timeout", atSeconds: 5, rounds: 100, damageDealt: 40 },
          reward({ atSeconds: 5, experience: 5 }),
          { type: "interval", atSeconds: 5, waitSeconds: 5 },
        ],
      }),
    )
    .mockResolvedValue(advanceResponse())
  await renderAdventure({ api: createAdventureApi({ advance }) })
  await advanceTime(10500)
  const log = screen.getByRole("region", { name: "戰報" })
  const before = log.textContent
  open()
  expect(values()).toEqual(["1,235", "7,200", "3,600", "100%"])
  fireEvent.click(panel().getByRole("button", { name: "歸零" }))
  expect(values()).toEqual(empty)
  expect(log.textContent).toBe(before)
  await advanceTime(5000)
  expect(values()).toEqual(empty)
  expect(log.textContent).not.toBe(before)
  await advanceTime(10000)
  expect(values()).toEqual(["40", "1,800", "0", "0%"])
  expect(advance).toHaveBeenCalledTimes(3)
})
