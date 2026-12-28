import { act, fireEvent, screen, within } from "@testing-library/react"
import { afterEach, beforeEach, expect, test, vi } from "vitest"
import { ApiError } from "../../api/client"
import { renderAdventure } from "./renderAdventure"
import {
  createAdventureApi,
  encounter,
  fightOnEntry,
  goOn,
  hunter,
  makeLiberation,
  moveResponse,
  openMap,
  saying,
  starWorld,
} from "./testing"
import { CapsuleMilliseconds } from "../../motion/timings"
import { pressBack } from "../../test/deviceBack"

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

const nextStar = () => screen.getByRole("button", { name: /^\d 星，未解放$/ })
const panel = () => within(screen.getByRole("region", { name: "解放任務" }))
const isOpen = () => {
  const region = screen.queryByRole("region", { name: "解放任務" })
  return region !== null && !region.hasAttribute("inert")
}

const openWith = async (...areas: Parameters<typeof starWorld>) => {
  const getWorld = vi.fn().mockResolvedValue(starWorld(...areas))
  const { api } = await renderAdventure({ api: createAdventureApi({ getWorld }) })
  return { api, map: await openMap() }
}

// 規格 A liberation mission in progress
test("the panel lists the targets of the next star and refuses until they are full", async () => {
  const { map } = await openWith(
    {},
    {
      selected: 2,
      liberation: makeLiberation({
        stars: 3,
        title: "解放魔法王國・3 星",
        kills: [
          {
            monsterId: "monster-20",
            monsterName: "黑沼法師",
            count: 30,
            minimumMonsterLevel: 46,
            placeName: "黑暗沼澤",
            progress: 12,
          },
        ],
        deliver: [{ itemId: "item-1", itemName: "藥草", quantity: 5, owned: 7 }],
      }),
    },
  )
  fireEvent.click(map.getByRole("tab", { name: "魔法王國" }))

  fireEvent.click(nextStar())

  expect(panel().getByRole("heading", { name: "解放 3 星" })).toBeInTheDocument()
  const [kill, delivery] = panel().getAllByRole("listitem")
  expect(kill).toHaveTextContent("擊敗 黑沼法師")
  expect(within(kill).getByText(/以上/).textContent).toBe("Lv 46 以上　黑暗沼澤")
  expect(kill).toHaveTextContent("12 / 30")
  expect(kill).toHaveAttribute("data-met", "false")
  expect(delivery.textContent).toBe("交付 藥草5 / 5")
  expect(delivery).toHaveAttribute("data-met", "true")
  expect(panel().getByRole("button", { name: "解放" })).toBeDisabled()

  fireEvent.click(panel().getByRole("button", { name: "關閉" }))
  expect(isOpen()).toBe(false)
  expect(screen.getByLabelText("大陸與星數")).not.toHaveAttribute("inert")
})

// 規格 A target without a minimum level and a large count
test("a target without a minimum level shows only the place and thousands separators", async () => {
  await openWith({
    liberation: makeLiberation({
      kills: [
        {
          monsterId: "monster-9",
          monsterName: "飛兔",
          count: 1200,
          minimumMonsterLevel: null,
          placeName: "中央平原",
          progress: 1200,
        },
      ],
    }),
  })

  fireEvent.click(nextStar())

  const row = panel().getByRole("listitem")
  expect(row.textContent).toBe("擊敗 飛兔中央平原1,200 / 1,200")
  expect(row).toHaveAttribute("data-met", "true")
})

test("a press outside the panel only closes it", async () => {
  const { api } = await openWith({ selected: 2, unlocked: 3 })
  fireEvent.click(nextStar())
  expect(screen.getByLabelText("大陸與星數")).toHaveAttribute("inert")

  fireEvent.click(screen.getByTestId("map-outside"))
  await settle()

  expect(isOpen()).toBe(false)
  expect(screen.queryByTestId("map-outside")).not.toBeInTheDocument()
  expect(screen.getByLabelText("大陸與星數")).not.toHaveAttribute("inert")
  expect(api.selectStars).not.toHaveBeenCalled()
  expect(api.liberate).not.toHaveBeenCalled()
})

// 規格 Ready marks
test("a continent that can be liberated is marked on its star or its tab", async () => {
  const { map } = await openWith(
    { liberation: makeLiberation({ ready: true }) },
    { liberation: makeLiberation({ ready: true }) },
  )

  expect(nextStar()).toHaveAccessibleDescription("可以解放")
  expect(map.getByRole("tab", { name: "魔法王國" })).toHaveAccessibleDescription("可以解放")
  expect(map.getByRole("tab", { name: "中央大陸" })).not.toHaveAccessibleDescription()
})

test("a continent that cannot be liberated yet carries no mark", async () => {
  const { map } = await openWith()

  expect(nextStar()).not.toHaveAccessibleDescription()
  expect(map.getByRole("tab", { name: "魔法王國" })).not.toHaveAccessibleDescription()
})

// 規格 Completing from the map
test("liberating closes the panel and shows the new stars and a capsule", async () => {
  const getWorld = vi
    .fn()
    .mockResolvedValueOnce(starWorld({ liberation: makeLiberation({ ready: true }) }))
    .mockResolvedValue(starWorld({ selected: 1, unlocked: 2 }))
  const liberate = vi.fn().mockResolvedValue(moveResponse(hunter))
  await renderAdventure({
    api: createAdventureApi({
      advance: fightOnEntry({ events: [encounter({ atSeconds: 0 })] }),
      getWorld,
      liberate,
    }),
  })
  await settle(100)
  const map = await openMap()
  fireEvent.click(nextStar())

  fireEvent.click(panel().getByRole("button", { name: "解放" }))
  await settle()

  expect(liberate.mock.calls).toEqual([["central"]])
  expect(isOpen()).toBe(false)
  expect(getWorld).toHaveBeenCalledTimes(2)
  expect(screen.getByRole("group", { name: "星數 1，已解放到 2" })).toBeInTheDocument()
  expect(map.getByRole("button", { name: "2 星" })).toHaveAttribute("data-state", "liberated")
  expect(nextStar()).toHaveAccessibleName("3 星，未解放")
  expect(screen.getByText("解放了 2 星")).toBeInTheDocument()
  expect(screen.getByRole("group", { name: "史萊姆" })).toBeInTheDocument()
  await settle(CapsuleMilliseconds)
  expect(screen.queryByText("解放了 2 星")).not.toBeInTheDocument()
})

// 規格 Liberating the last star
test("liberating the last star leaves no next star", async () => {
  const getWorld = vi
    .fn()
    .mockResolvedValueOnce(
      starWorld({
        selected: 1,
        unlocked: 4,
        liberation: makeLiberation({ stars: 5, ready: true }),
      }),
    )
    .mockResolvedValue(starWorld({ selected: 1, unlocked: 5 }))
  const liberate = vi.fn().mockResolvedValue(moveResponse(hunter))
  await renderAdventure({ api: createAdventureApi({ getWorld, liberate }) })
  const map = await openMap()
  fireEvent.click(nextStar())

  fireEvent.click(panel().getByRole("button", { name: "解放" }))
  await settle()

  expect(map.getByRole("button", { name: "5 星" })).toHaveAttribute("data-state", "liberated")
  expect(screen.queryByRole("button", { name: /未解放/ })).not.toBeInTheDocument()
})

// 規格 Every star is liberated（解放任務）
test("a continent without a liberation has no next star and no panel", async () => {
  const { map } = await openWith({ selected: 5 })

  expect(map.queryByRole("button", { name: /未解放/ })).not.toBeInTheDocument()
  fireEvent.click(map.getByRole("button", { name: "5 星" }))
  expect(isOpen()).toBe(false)
  expect(map.queryByRole("button", { name: "解放" })).not.toBeInTheDocument()
})

// 規格 The completion is refused
test.each([
  ["ITEMS_MISSING", "道具不夠"],
  ["OBJECTIVE_INCOMPLETE", "目標還沒達成"],
  ["STARS_ALL_LIBERATED", "已經全部解放"],
])("a completion refused with %s keeps the panel and the stars", async (reason, text) => {
  const getWorld = vi
    .fn()
    .mockResolvedValue(starWorld({ liberation: makeLiberation({ ready: true }) }))
  const liberate = vi.fn().mockRejectedValue(new ApiError(400, [reason]))
  await renderAdventure({ api: createAdventureApi({ getWorld, liberate }) })
  await openMap()
  fireEvent.click(nextStar())

  fireEvent.click(panel().getByRole("button", { name: "解放" }))
  await settle()

  expect(saying().getByRole("alert")).toHaveTextContent(`${text}剛才沒有換好`)
  goOn()
  expect(isOpen()).toBe(true)
  expect(panel().getByRole("heading", { name: "解放 2 星" })).toBeInTheDocument()
  expect(panel().getByRole("button", { name: "解放" })).toBeEnabled()
  expect(getWorld).toHaveBeenCalledTimes(1)
  expect(screen.getByRole("group", { name: "星數 1，已解放到 1" })).toBeInTheDocument()
})

// 規格 device-back-key
test("the device's back key closes only the panel", async () => {
  await openWith({ selected: 2, unlocked: 3 })
  fireEvent.click(nextStar())

  pressBack()

  expect(isOpen()).toBe(false)
  expect(screen.getByRole("region", { name: "地圖" })).toBeInTheDocument()
})
