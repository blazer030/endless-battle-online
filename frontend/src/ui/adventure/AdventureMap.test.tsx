import { act, fireEvent, render, screen, within } from "@testing-library/react"
import { afterEach, beforeEach, expect, test, vi } from "vitest"
import { ApiError } from "../../api/client"
import type { AdventureOfflineVo } from "../../game/battleEvents"
import { CapsuleMilliseconds } from "../../motion/timings"
import type { WorldAreaVo } from "../../game/world"
import { StageContext } from "../stage/stageContext"
import { AdventureMap } from "./AdventureMap"
import { renderAdventure } from "./renderAdventure"
import {
  attack,
  createAdventureApi,
  encounter,
  goOn,
  heroTalk,
  hunter,
  moveResponse,
  fightOnEntry,
  offlineResponse,
  openMap,
  openPlace,
  saying,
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
  expect(panel.getByRole("button", { name: "目前在這裡" })).toBeDisabled()
  expect(panel.getByText("史萊姆")).toBeInTheDocument()
  expect(panel.getByText("毒蜂")).toBeInTheDocument()
})

// 規格 Monsters follow the selected sub place
test("AdventureMap_MonstersFollowTheSelectedSubPlace", async () => {
  await renderAdventure()
  const panel = await openPlace(/^中央平原/)

  fireEvent.click(panel.getByRole("button", { name: /綠風草地/ }))

  expect(panel.getByRole("listitem")).toHaveTextContent(/^飛兔稀有Lv 6$/)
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
    await vi.advanceTimersByTimeAsync(CapsuleMilliseconds)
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
  expect(panel.getByText("建議 Lv 35–45")).toBeInTheDocument()
  // 規格 No difficulty labels
  expect(screen.queryByText(/推薦|偏難|偏易/)).not.toBeInTheDocument()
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
  expect(panel.getByText("黑曜守衛")).toBeInTheDocument()
})

test("AdventureMap_ShowsNoPinsWhileTheWorldLoads", async () => {
  await renderAdventure({ api: createAdventureApi() })

  const map = await openMap()

  expect(map.getByRole("status", { name: "讀取中" })).toBeInTheDocument()
  expect(map.queryByRole("button", { name: /建議/ })).not.toBeInTheDocument()
})

// 規格 The world list cannot be read：主角說話，背後沒有圖釘，也不再是讀取中；再試一次重讀
test("AdventureMap_WorldListFails_TheHeroSaysSoAndRetries", async () => {
  const getWorld = vi.fn().mockRejectedValueOnce(new Error("offline")).mockResolvedValue(world())
  await renderAdventure({ api: createAdventureApi({ getWorld }) })
  const map = await openMap()

  expect(saying().getByRole("alert")).toHaveTextContent("讀取失敗奇怪，地圖攤不開……")
  expect(
    saying()
      .getAllByRole("button")
      .map((button) => button.textContent),
  ).toEqual(["再試一次", "返回"])
  expect(map.queryByRole("status", { name: "讀取中" })).not.toBeInTheDocument()
  expect(map.queryByRole("button", { name: /建議/ })).not.toBeInTheDocument()

  fireEvent.click(saying().getByRole("button", { name: "再試一次" }))
  await act(async () => {
    await vi.advanceTimersByTimeAsync(0)
  })

  expect(getWorld).toHaveBeenCalledTimes(2)
  expect(heroTalk()).toBeNull()
  expect(map.getByRole("button", { name: /^中央平原/ })).toBeInTheDocument()
})

test.each([
  ["返回", () => fireEvent.click(saying().getByRole("button", { name: "返回" }))],
  ["手機返回鍵", pressBack],
])("AdventureMap_WorldListFails_GoingBackClosesTheMap %s", async (_, goBack) => {
  await renderAdventure({
    api: createAdventureApi({ getWorld: vi.fn().mockRejectedValue(new Error("offline")) }),
  })
  await openMap()

  goBack()

  expect(heroTalk()).toBeNull()
  expect(screen.queryByRole("region", { name: "地圖" })).not.toBeInTheDocument()
})

// 規格 A move refused with a reason
test("AdventureMap_MoveFails_TheHeroSaysSoAndTheMapStays", async () => {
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

  expect(saying().getByRole("alert")).toHaveTextContent("請選擇子地區路好像不通…… 我等一下再出發。")
  goOn()
  expect(heroTalk()).toBeNull()
  expect(screen.getByRole("region", { name: "地圖" })).toBeInTheDocument()
  expect(screen.getByRole("button", { name: "開啟地圖" })).toHaveTextContent("中央平原・香茅綠地")
})

const menu = () => screen.getByLabelText("大陸與星數")
const placePanel = () => screen.getByRole("region", { name: "地點" })

// 規格 Opening a place、Closing the place panel：選單讓位，關掉再出來；不送請求
test.each([
  ["同一個圖釘", () => fireEvent.click(screen.getByRole("button", { name: /^中央平原 / }))],
  ["✕", () => fireEvent.click(within(placePanel()).getByRole("button", { name: "關閉" }))],
  ["手機返回鍵", pressBack],
])("AdventureMap_ClosingThePlace_ShowsTheMenuAgain %s", async (_, close) => {
  const { api } = await renderAdventure()
  await openMap()
  expect(menu()).not.toHaveAttribute("inert")

  fireEvent.click(screen.getByRole("button", { name: /^中央平原 / }))
  expect(menu()).toHaveAttribute("inert")
  expect(placePanel()).not.toHaveAttribute("inert")

  close()
  expect(menu()).not.toHaveAttribute("inert")
  expect(placePanel()).toHaveAttribute("inert")
  expect(api.moveTo).not.toHaveBeenCalled()
})

test("AdventureMap_AnotherPin_SwitchesThePlace", async () => {
  await renderAdventure()
  const map = await openMap()
  fireEvent.click(map.getByRole("tab", { name: "禁區" }))
  fireEvent.click(map.getByRole("button", { name: /^廢棄洞窟/ }))

  fireEvent.click(map.getByRole("button", { name: /^黑曜神廟/ }))

  expect(placePanel()).not.toHaveAttribute("inert")
  expect(within(placePanel()).getByRole("heading", { name: "黑曜神廟" })).toBeInTheDocument()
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

  expect(heroTalk()).toHaveTextContent("打了 5 場")
  expect(screen.queryByRole("group", { name: "史萊姆" })).not.toBeInTheDocument()
})

// 規格「Map opened from another screen」：目前所在的地點、沒指定小地區；讀不到時「返回」回打開它的畫面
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
  expect(panel.getByRole("button", { name: "目前在這裡" })).toBeDisabled()
})

test("AdventureMap_OpenedOnAPlaceOfAnotherContinent_ShowsThatContinent", async () => {
  await openFromForge(async () => world(), 20)

  expect(screen.getByRole("tab", { name: "禁區" })).toHaveAttribute("aria-selected", "true")
  expect(screen.getByRole("heading", { name: "黑曜神廟" })).toBeInTheDocument()
})

test("AdventureMap_LoadFailure_BackReturnsToTheOpener", async () => {
  const onClose = await openFromForge(() => Promise.reject(new Error("offline")), 1)

  fireEvent.click(saying().getByRole("button", { name: "返回" }))

  expect(onClose).toHaveBeenCalledTimes(1)
})

// 規格 device-back-key：地點面板、地圖各退一步，下一次才輪到冒險頁的返回鍵
test("AdventureMap_DeviceBack_ClosesThePanelThenTheMap", async () => {
  await renderAdventure()
  await openPlace(/^中央平原/)

  pressBack()
  expect(placePanel()).toHaveAttribute("inert")
  expect(screen.getByRole("region", { name: "地圖" })).toBeInTheDocument()

  pressBack()
  expect(screen.queryByRole("region", { name: "地圖" })).toBeNull()
  expect(screen.getByRole("button", { name: "城鎮" })).toBeInTheDocument()
})
