import { act, fireEvent, render, screen, within } from "@testing-library/react"
import { afterEach, beforeEach, expect, test, vi } from "vitest"
import { ApiError } from "../../api/client"
import type { AdventureOfflineVo } from "../../game/battleEvents"
import { MovedToastMilliseconds } from "../../motion/timings"
import type { WorldAreaVo } from "../../game/world"
import { StageContext } from "../stage/stageContext"
import { AdventureMap } from "./AdventureMap"
import { renderAdventure } from "./renderAdventure"
import {
  attack,
  createAdventureApi,
  encounter,
  hunter,
  moveResponse,
  fightOnEntry,
  offlineResponse,
  openMap,
  openPlace,
  world,
} from "./testing"
import { pressBack } from "../../test/deviceBack"

beforeEach(() => {
  vi.useFakeTimers()
  vi.setSystemTime(new Date("2026-12-05T03:00:00Z"))
})

afterEach(() => {
  vi.useRealTimers()
})

// 規格 Panel of the current place
test("AdventureMap_PanelOfTheCurrentPlace_SelectsTheSubPlaceTheHeroIsIn", async () => {
  await renderAdventure()

  const panel = await openPlace(/^中央平原/)

  const here = panel.getByRole("button", { name: /香茅綠地/ })
  expect(here).toHaveAttribute("aria-pressed", "true")
  expect(here).toHaveTextContent("目前所在")
  expect(panel.getByText("目前在這裡")).toBeInTheDocument()
  expect(panel.getByRole("button", { name: "前往" })).toBeDisabled()
  expect(panel.getByRole("heading", { name: "香茅綠地・出現的怪物" })).toBeInTheDocument()
  expect(panel.getByText("史萊姆")).toBeInTheDocument()
  expect(panel.getByText("毒蜂")).toBeInTheDocument()
})

// 規格 Monsters follow the selected sub place
test("AdventureMap_MonstersFollowTheSelectedSubPlace", async () => {
  await renderAdventure()
  const panel = await openPlace(/^中央平原/)

  fireEvent.click(panel.getByRole("button", { name: /綠風草地/ }))

  expect(panel.getByRole("heading", { name: "綠風草地・出現的怪物" })).toBeInTheDocument()
  expect(panel.getByText("飛兔")).toBeInTheDocument()
  expect(panel.getByText("稀有")).toBeInTheDocument()
  expect(panel.queryByText("史萊姆")).not.toBeInTheDocument()
  expect(panel.getByRole("button", { name: "前往" })).toBeEnabled()
  expect(panel.queryByText("目前在這裡")).not.toBeInTheDocument()
})

// 規格 Moving；另含舞台清空、未播的戰鬥丟掉、「已前往 …」3 秒後消失
test("AdventureMap_Moving_ClosesTheMapClearsTheStageAndShowsWhereTheHeroWent", async () => {
  const moved = { ...hunter, subPlace: 2, subPlaceName: "綠風草地" }
  const api = createAdventureApi({
    advance: fightOnEntry({
      events: [encounter({ atSeconds: 0 }), attack({ atSeconds: 5, damage: 74 })],
    }),
    getWorld: vi.fn().mockResolvedValue(world()),
    moveTo: vi.fn().mockResolvedValue(moveResponse(moved)),
  })
  await renderAdventure({ api })
  await act(async () => {
    await vi.advanceTimersByTimeAsync(100)
  })
  expect(screen.getByRole("group", { name: "史萊姆" })).toBeInTheDocument()
  const panel = await openPlace(/^中央平原/)
  fireEvent.click(panel.getByRole("button", { name: /綠風草地/ }))

  fireEvent.click(panel.getByRole("button", { name: "前往" }))
  await act(async () => {
    await vi.advanceTimersByTimeAsync(0)
  })

  expect(api.moveTo).toHaveBeenCalledWith(1, 2)
  expect(screen.queryByRole("region", { name: "地圖" })).not.toBeInTheDocument()
  expect(screen.getByRole("button", { name: "開啟地圖" })).toHaveTextContent("中央平原・綠風草地")
  expect(screen.queryByRole("group", { name: "史萊姆" })).not.toBeInTheDocument()
  expect(screen.getByText("已前往 中央平原・綠風草地")).toBeInTheDocument()
  await act(async () => {
    await vi.advanceTimersByTimeAsync(MovedToastMilliseconds)
  })
  expect(screen.queryByText("已前往 中央平原・綠風草地")).not.toBeInTheDocument()
  // 移動前排在 5 秒的那一下不再播
  await act(async () => {
    await vi.advanceTimersByTimeAsync(3_000)
  })
  expect(
    within(screen.getByRole("region", { name: "戰報" })).queryByText(/造成 74 點傷害/),
  ).not.toBeInTheDocument()
})

// 規格 A place that used to be restricted：沒有鑰匙也照一般地點顯示、可以前往
test("AdventureMap_APlaceThatUsedToBeRestricted_IsShownAndEnteredLikeAnyOther", async () => {
  const { api } = await renderAdventure()
  const map = await openMap()
  fireEvent.click(map.getByRole("tab", { name: "禁區" }))

  fireEvent.click(map.getByRole("button", { name: /^廢棄洞窟/ }))

  const panel = within(screen.getByRole("region", { name: "地點" }))
  expect(panel.getByText("35–45")).toBeInTheDocument()
  expect(panel.getByText("偏難")).toBeInTheDocument()
  expect(panel.queryByText(/鑰匙|通行/)).not.toBeInTheDocument()
  fireEvent.click(panel.getByRole("button", { name: "前往" }))
  expect(api.moveTo).toHaveBeenCalledWith(17, 1)
})

// 規格 A place without sub places
test("AdventureMap_PlaceWithoutSubPlaces_ListsThePlaceMonsters", async () => {
  await renderAdventure()
  const map = await openMap()
  fireEvent.click(map.getByRole("tab", { name: "禁區" }))

  fireEvent.click(map.getByRole("button", { name: /^黑曜神廟/ }))

  const panel = within(screen.getByRole("region", { name: "地點" }))
  expect(panel.queryByRole("button", { pressed: true })).not.toBeInTheDocument()
  expect(panel.getByRole("heading", { name: "出現的怪物" })).toBeInTheDocument()
  expect(panel.getByText("黑曜守衛")).toBeInTheDocument()
})

test("AdventureMap_ShowsNoPinsWhileTheWorldLoads", async () => {
  await renderAdventure({ api: createAdventureApi() })

  const map = await openMap()

  expect(map.getByRole("status", { name: "讀取中" })).toBeInTheDocument()
  expect(map.queryByRole("button", { name: /Lv/ })).not.toBeInTheDocument()
})

// 規格 World list fails to load：共用的讀取失敗彈窗（關閉），背後沒有圖釘、維持讀取中；再試一次重讀
test("AdventureMap_WorldListFails_ShowsThePopupAndRetries", async () => {
  const getWorld = vi.fn().mockRejectedValueOnce(new Error("offline")).mockResolvedValue(world())
  await renderAdventure({ api: createAdventureApi({ getWorld }) })
  const map = await openMap()

  const popup = screen.getByRole("alertdialog", { name: "讀取失敗" })
  expect(
    within(popup)
      .getAllByRole("button")
      .map((button) => button.textContent),
  ).toEqual(["關閉", "再試一次"])
  expect(map.getByRole("status", { name: "讀取中" })).toBeInTheDocument()
  expect(map.queryByRole("button", { name: /Lv/ })).not.toBeInTheDocument()
  expect(screen.queryByRole("alert")).not.toBeInTheDocument()

  fireEvent.click(within(popup).getByRole("button", { name: "再試一次" }))
  await act(async () => {
    await vi.advanceTimersByTimeAsync(150)
  })

  expect(getWorld).toHaveBeenCalledTimes(2)
  expect(screen.queryByRole("alertdialog", { name: "讀取失敗" })).not.toBeInTheDocument()
  expect(map.getByRole("button", { name: /^中央平原/ })).toBeInTheDocument()
})

test("a failed world list shows the load failure popup and 關閉 closes the map", async () => {
  await renderAdventure({
    api: createAdventureApi({ getWorld: vi.fn().mockRejectedValue(new Error("offline")) }),
  })
  await openMap()

  fireEvent.click(screen.getByRole("button", { name: "關閉" }))
  await act(async () => {
    await vi.advanceTimersByTimeAsync(1000)
  })

  expect(screen.queryByRole("alertdialog", { name: "讀取失敗" })).not.toBeInTheDocument()
  expect(screen.queryByRole("region", { name: "地圖" })).not.toBeInTheDocument()
})

test("AdventureMap_MoveFails_ShowsTheFailurePopupAndKeepsTheMap", async () => {
  const api = createAdventureApi({
    getWorld: vi.fn().mockResolvedValue(world()),
    moveTo: vi.fn().mockRejectedValue(new ApiError(400, ["SUB_PLACE_REQUIRED"])),
  })
  await renderAdventure({ api })
  const panel = await openPlace(/^中央平原/)
  fireEvent.click(panel.getByRole("button", { name: /綠風草地/ }))

  fireEvent.click(panel.getByRole("button", { name: "前往" }))
  await act(async () => {
    await vi.advanceTimersByTimeAsync(0)
  })

  expect(screen.getByRole("alertdialog", { name: "失敗" })).toHaveTextContent("請選擇子地區")
  expect(screen.getByRole("region", { name: "地圖" })).toBeInTheDocument()
  expect(screen.getByRole("button", { name: "開啟地圖" })).toHaveTextContent("中央平原・香茅綠地")
})

test("AdventureMap_KeepsGoEnabledWhileMoving", async () => {
  await renderAdventure()
  const panel = await openPlace(/^中央平原/)
  fireEvent.click(panel.getByRole("button", { name: /綠風草地/ }))

  fireEvent.click(panel.getByRole("button", { name: "前往" }))
  await act(async () => {
    await vi.advanceTimersByTimeAsync(1_000)
  })

  expect(screen.getByRole("status", { name: "等待中" })).toBeInTheDocument()
  expect(panel.getByRole("button", { name: "前往" })).toBeEnabled()
})

// 讀取中就移動：離開期間的戰鬥不播，但結算照算、摘要照常跳出
test("AdventureMap_MovingWhileLoading_StillShowsTheOfflineSummary", async () => {
  let settleOffline: (response: AdventureOfflineVo) => void = () => {}
  const moved = { ...hunter, subPlace: 2, subPlaceName: "綠風草地" }
  const api = createAdventureApi({
    enterAdventure: vi.fn(
      () =>
        new Promise<AdventureOfflineVo>((resolve) => {
          settleOffline = resolve
        }),
    ),
    getWorld: vi.fn().mockResolvedValue(world()),
    moveTo: vi.fn().mockResolvedValue(moveResponse(moved)),
  })
  await renderAdventure({ api })
  const panel = await openPlace(/^中央平原/)
  fireEvent.click(panel.getByRole("button", { name: /綠風草地/ }))
  fireEvent.click(panel.getByRole("button", { name: "前往" }))
  await act(async () => {
    await vi.advanceTimersByTimeAsync(0)
  })

  await act(async () => {
    settleOffline(
      offlineResponse(
        { events: [encounter()], summary: { fights: 5, wins: 5 } },
        { awaySeconds: 720 },
      ),
    )
    await vi.advanceTimersByTimeAsync(100)
  })

  expect(screen.getByRole("dialog", { name: "離開期間" })).toBeInTheDocument()
  expect(screen.queryByRole("group", { name: "史萊姆" })).not.toBeInTheDocument()
})

// 規格「Map opened from another screen」：目前所在的地點、沒指定小地區；讀不到時「關閉」回打開它的畫面
const openFromForge = async (getWorld: () => Promise<WorldAreaVo[]>, placeId: number) => {
  const onClose = vi.fn()
  render(
    <StageContext value={{ height: 624, scale: 1 }}>
      <AdventureMap
        api={createAdventureApi({ getWorld: vi.fn(getWorld) })}
        character={hunter}
        backLabel="鐵舖"
        arrival={{ placeId, subPlace: null }}
        onClose={onClose}
        onMoved={vi.fn()}
        onBattleRestarted={vi.fn()}
        onAreaStarsChange={vi.fn()}
        onAdventureSettled={vi.fn()}
      />
    </StageContext>,
  )
  await act(async () => {
    await vi.advanceTimersByTimeAsync(0)
  })
  return onClose
}

test("AdventureMap_OpenedOnTheCurrentPlace_SelectsTheOwnSubPlace", async () => {
  await openFromForge(async () => world(), 1)

  const panel = within(screen.getByRole("region", { name: "地點" }))
  expect(panel.getByRole("button", { name: /香茅綠地/ })).toHaveAttribute("aria-pressed", "true")
  expect(panel.getByText("目前在這裡")).toBeInTheDocument()
  expect(panel.getByRole("button", { name: "前往" })).toBeDisabled()
})

test("AdventureMap_OpenedOnAPlaceOfAnotherContinent_ShowsThatContinent", async () => {
  await openFromForge(async () => world(), 20)

  expect(screen.getByRole("tab", { name: "禁區" })).toHaveAttribute("aria-selected", "true")
  expect(screen.getByRole("heading", { name: "黑曜神廟" })).toBeInTheDocument()
})

test("AdventureMap_LoadFailure_CloseReturnsToTheOpener", async () => {
  const onClose = await openFromForge(() => Promise.reject(new Error("offline")), 1)

  fireEvent.click(screen.getByRole("button", { name: "關閉" }))
  await act(async () => {
    await vi.advanceTimersByTimeAsync(1000)
  })

  expect(onClose).toHaveBeenCalledTimes(1)
})

// 規格 device-back-key：地點面板、地圖各退一步，下一次才輪到冒險頁的返回鍵
test("AdventureMap_DeviceBack_ClosesThePanelThenTheMap", async () => {
  await renderAdventure()
  await openPlace(/^中央平原/)

  pressBack()
  expect(screen.queryByRole("region", { name: "地點" })).toBeNull()
  expect(screen.getByRole("region", { name: "地圖" })).toBeInTheDocument()

  pressBack()
  expect(screen.queryByRole("region", { name: "地圖" })).toBeNull()
  expect(screen.getByRole("button", { name: "城鎮" })).toBeInTheDocument()
})
