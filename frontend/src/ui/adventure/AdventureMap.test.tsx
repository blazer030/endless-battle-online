import { act, fireEvent, render, screen, within } from "@testing-library/react"
import { afterEach, beforeEach, expect, test, vi } from "vitest"
import { ApiError } from "../../api/client"
import type { AdventureOfflineVo } from "../../game/battleEvents"
import type { CharacterVo } from "../../game/character"
import type { PlaceMonster, WorldAreaVo } from "../../game/world"
import { makePlace } from "../../test/fixtures"
import { StageContext } from "../stage/stageContext"
import { AdventureScreen, type AdventureApi } from "./AdventureScreen"
import { MovedToastMilliseconds } from "../../motion/timings"
import { attack, createAdventureApi, encounter, hunter, offlineResponse } from "./testing"

const monster = (name: string, level: number, frequency: PlaceMonster["frequency"] = "Common") => ({
  monsterId: `monster-${name}`,
  name,
  level,
  frequency,
})

// 中央平原四個小地區（香茅綠地＝1、綠風草地＝2）；禁區有靜止之城與黑曜神廟（沒有小地區）
const world = (): WorldAreaVo[] => [
  {
    id: "central",
    name: "中央大陸",
    places: [
      makePlace({
        id: 1,
        name: "中央平原",
        current: true,
        recommendation: "Recommended",
        subPlaces: [
          { index: 1, name: "香茅綠地", monsters: [monster("史萊姆", 2), monster("毒蜂", 1)] },
          { index: 2, name: "綠風草地", monsters: [monster("飛兔", 6, "Rare")] },
          { index: 3, name: "白沙海灣", monsters: [] },
          { index: 4, name: "眠獸洞穴", monsters: [] },
        ],
      }),
    ],
  },
  {
    id: "restricted",
    name: "禁區",
    places: [
      makePlace({ id: 17, name: "廢棄洞窟", restricted: true, keys: 0 }),
      makePlace({
        id: 20,
        name: "黑曜神廟",
        restricted: false,
        subPlaces: [],
        monsters: [monster("黑曜守衛", 140)],
      }),
    ],
  },
]

const renderAdventure = async ({
  api = createAdventureApi({ getWorld: vi.fn().mockResolvedValue(world()) }),
  character = hunter,
}: { api?: AdventureApi; character?: CharacterVo } = {}) => {
  render(
    <StageContext value={{ height: 624, scale: 1 }}>
      <AdventureScreen
        api={api}
        character={character}
        onCharacterChange={vi.fn()}
        onBack={vi.fn()}
      />
    </StageContext>,
  )
  await act(async () => {
    await vi.advanceTimersByTimeAsync(0)
  })
  return { api }
}

const openMap = async () => {
  fireEvent.click(screen.getByRole("button", { name: "開啟地圖" }))
  await act(async () => {
    await vi.advanceTimersByTimeAsync(0)
  })
  return within(screen.getByRole("region", { name: "地圖" }))
}

const openPlace = async (name: RegExp) => {
  const map = await openMap()
  fireEvent.click(map.getByRole("button", { name }))
  return within(screen.getByRole("region", { name: "地點" }))
}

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
    enterAdventure: vi.fn().mockResolvedValue(
      offlineResponse({
        events: [encounter({ atSeconds: 0 }), attack({ atSeconds: 5, damage: 74 })],
      }),
    ),
    getWorld: vi.fn().mockResolvedValue(world()),
    moveTo: vi.fn().mockResolvedValue(moved),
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

// 規格 Restricted place without a key
test("AdventureMap_RestrictedPlaceWithoutAKey_IsLocked", async () => {
  await renderAdventure()
  const map = await openMap()
  fireEvent.click(map.getByRole("tab", { name: "禁區" }))

  fireEvent.click(map.getByRole("button", { name: /^廢棄洞窟/ }))

  const panel = within(screen.getByRole("region", { name: "地點" }))
  expect(panel.getByText("沒有禁區鑰匙")).toBeInTheDocument()
  expect(panel.getByRole("button", { name: "鎖住了" })).toBeDisabled()
})

// 規格 Re-entering after the pass expired
test("AdventureMap_ReEnteringAfterThePassExpired_IsAllowedForTheSubPlaceTheHeroIsIn", async () => {
  const inside = {
    ...hunter,
    placeId: 19,
    placeName: "靜止之城",
    subPlace: 1,
    subPlaceName: "無聲大街",
  }
  const restricted = (): WorldAreaVo[] => [
    {
      id: "restricted",
      name: "禁區",
      places: [
        makePlace({
          id: 19,
          name: "靜止之城",
          restricted: true,
          current: true,
          keys: 2,
          passExpiresAt: new Date("2026-12-05T02:30:00Z"),
          subPlaces: [{ index: 1, name: "無聲大街", monsters: [] }],
        }),
      ],
    },
  ]
  await renderAdventure({
    character: inside,
    api: createAdventureApi({
      enterAdventure: vi.fn().mockResolvedValue(offlineResponse({ character: inside })),
      getWorld: vi.fn().mockResolvedValue(restricted()),
    }),
  })

  const panel = await openPlace(/^靜止之城/)

  expect(panel.getByText("通行證已到期・鑰匙 2 把")).toBeInTheDocument()
  expect(panel.getByRole("button", { name: /無聲大街/ })).toHaveAttribute("aria-pressed", "true")
  expect(panel.getByRole("button", { name: "前往" })).toBeEnabled()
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

// 規格 World list fails to load
test("AdventureMap_WorldListFails_ShowsTheMessageAndRetries", async () => {
  const getWorld = vi.fn().mockRejectedValueOnce(new Error("offline")).mockResolvedValue(world())
  await renderAdventure({ api: createAdventureApi({ getWorld }) })
  const map = await openMap()
  expect(map.getByText("地圖的資料讀不到。")).toBeInTheDocument()

  fireEvent.click(map.getByRole("button", { name: "再試一次" }))
  await act(async () => {
    await vi.advanceTimersByTimeAsync(0)
  })

  expect(getWorld).toHaveBeenCalledTimes(2)
  expect(map.queryByText("地圖的資料讀不到。")).not.toBeInTheDocument()
  expect(map.getByRole("button", { name: /^中央平原/ })).toBeInTheDocument()
})

test("AdventureMap_MoveFails_ShowsTheFailurePopupAndKeepsTheMap", async () => {
  const api = createAdventureApi({
    getWorld: vi.fn().mockResolvedValue(world()),
    moveTo: vi.fn().mockRejectedValue(new ApiError(400, ["RESTRICTED"])),
  })
  await renderAdventure({ api })
  const panel = await openPlace(/^中央平原/)
  fireEvent.click(panel.getByRole("button", { name: /綠風草地/ }))

  fireEvent.click(panel.getByRole("button", { name: "前往" }))
  await act(async () => {
    await vi.advanceTimersByTimeAsync(0)
  })

  expect(screen.getByRole("alertdialog", { name: "失敗" })).toHaveTextContent("需用鑰匙開啟地區")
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
    moveTo: vi.fn().mockResolvedValue(moved),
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
