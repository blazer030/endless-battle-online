import { act, fireEvent, render, screen, within } from "@testing-library/react"
import { afterEach, beforeEach, expect, test, vi } from "vitest"
import { ApiError } from "../../api/client"
import { BuffVo } from "../../game/buffs"
import type { CharacterVo } from "../../game/character"
import { StageContext } from "../stage/stageContext"
import { AdventureScreen, type AdventureApi } from "./AdventureScreen"
import { advanceResponse, createAdventureApi, hunter, offlineResponse } from "./testing"

type Options = {
  api?: AdventureApi
  character?: CharacterVo
  onCharacterChange?: (character: CharacterVo) => void
  onBack?: () => void
}

const renderAdventure = async ({
  api = createAdventureApi(),
  character = hunter,
  onCharacterChange = vi.fn(),
  onBack = vi.fn(),
}: Options = {}) => {
  render(
    <StageContext value={{ height: 624, scale: 1 }}>
      <AdventureScreen
        api={api}
        character={character}
        onCharacterChange={onCharacterChange}
        onBack={onBack}
      />
    </StageContext>,
  )
  await act(async () => {
    await vi.advanceTimersByTimeAsync(0)
  })
  return { api, onCharacterChange, onBack }
}

const advanceTime = (milliseconds: number) =>
  act(async () => {
    await vi.advanceTimersByTimeAsync(milliseconds)
  })

const never = () => new Promise<never>(() => {})

beforeEach(() => {
  vi.useFakeTimers()
  vi.setSystemTime(new Date("2026-12-05T03:00:00Z"))
})

afterEach(() => {
  vi.useRealTimers()
})

// 規格 Location bar and area pass
test("AdventureScreen_LocationBarShowsPlaceAndSubPlace", async () => {
  await renderAdventure()

  expect(screen.getByRole("button", { name: "開啟地圖" })).toHaveTextContent("中央平原・香茅綠地")
})

test("AdventureScreen_LocationBarShowsThePlaceAloneWithoutASubPlace", async () => {
  const city = { ...hunter, placeId: 7, placeName: "靜止之城", subPlace: null, subPlaceName: null }
  await renderAdventure({
    character: city,
    api: createAdventureApi({
      enterAdventure: vi.fn().mockResolvedValue(offlineResponse({ character: city })),
    }),
  })

  expect(screen.getByRole("button", { name: "開啟地圖" })).toHaveTextContent(/^靜止之城$/)
})

// 規格 Pass countdown：倒數不靠新回應
test("AdventureScreen_PassLineCountsDownWithoutANewResponse", async () => {
  const expiresAt = new Date(Date.now() + 24 * 60_000 + 10_000)
  await renderAdventure({
    api: createAdventureApi({
      enterAdventure: vi.fn().mockResolvedValue(offlineResponse({ areaPassExpiresAt: expiresAt })),
      advance: vi.fn(never),
    }),
  })
  expect(screen.getByRole("button", { name: "開啟地圖" })).toHaveTextContent("禁區通行剩 25 分")

  await advanceTime(60_000)

  expect(screen.getByRole("button", { name: "開啟地圖" })).toHaveTextContent("禁區通行剩 24 分")
})

// 規格 Pass expired
test("AdventureScreen_PassLineTellsWhenThePassHasExpired", async () => {
  await renderAdventure({
    api: createAdventureApi({
      enterAdventure: vi
        .fn()
        .mockResolvedValue(offlineResponse({ areaPassExpiresAt: new Date(Date.now() - 1000) })),
    }),
  })

  expect(screen.getByRole("button", { name: "開啟地圖" })).toHaveTextContent("通行證已到期")
})

// 規格 No second line outside restricted places
test("AdventureScreen_NoPassLineOutsideRestrictedPlaces", async () => {
  await renderAdventure()

  expect(screen.getByRole("button", { name: "開啟地圖" })).toHaveTextContent(/^中央平原・香茅綠地$/)
})

test("AdventureScreen_LocationBarOpensTheMap", async () => {
  await renderAdventure()

  fireEvent.click(screen.getByRole("button", { name: "開啟地圖" }))

  expect(screen.getByRole("region", { name: "地圖" })).toBeInTheDocument()
})

test("AdventureScreen_GearOpensTheSettings", async () => {
  await renderAdventure()

  fireEvent.click(screen.getByRole("button", { name: "冒險設定" }))

  expect(screen.getByRole("dialog", { name: "冒險設定" })).toBeInTheDocument()
})

const attackElixir = BuffVo.create({
  kind: "Attack",
  multiplier: 1.05,
  startsAt: new Date("2026-12-05T02:40:00Z"),
  endsAt: new Date("2026-12-05T04:40:00Z"),
  itemId: "item-2257",
  itemName: "神力秘藥LV1",
})

// 規格 Location bar and area pass：加成列同城鎮；開著面板時不顯示
test("AdventureScreen_ShowsTheBonusRowLikeTheTown", async () => {
  await renderAdventure({
    api: createAdventureApi({ getBuffs: vi.fn().mockResolvedValue([attackElixir]) }),
  })
  expect(screen.getByRole("button", { name: "神力秘藥LV1，剩 01:40" })).toBeInTheDocument()

  fireEvent.click(screen.getByRole("button", { name: "神力秘藥LV1，剩 01:40" }))
  expect(screen.getByRole("dialog", { name: "生效中的加成" })).toBeInTheDocument()

  fireEvent.click(screen.getByRole("button", { name: "關閉" }))
  fireEvent.click(screen.getByRole("button", { name: "冒險設定" }))
  expect(screen.queryByRole("list", { name: "加成" })).not.toBeInTheDocument()
})

// 規格 Before the first response
test("AdventureScreen_BeforeTheFirstResponseNumbersAreBlankAndBackWorks", async () => {
  const { onBack } = await renderAdventure({
    api: createAdventureApi({ enterAdventure: vi.fn(never) }),
  })

  const status = screen.getByRole("region", { name: "角色狀態" })
  expect(within(status).getByLabelText("金錢")).toHaveTextContent(/^$/)
  for (const name of ["HP", "SP", "EXP"])
    expect(within(status).getByRole("meter", { name })).toHaveTextContent(/^$/)
  expect(screen.getByRole("status", { name: "讀取中" })).toBeInTheDocument()

  fireEvent.click(screen.getByRole("button", { name: "城鎮" }))
  expect(onBack).toHaveBeenCalledOnce()
})

test("AdventureScreen_ShowsTheNumbersOnceTheFirstResponseArrives", async () => {
  await renderAdventure()

  const status = screen.getByRole("region", { name: "角色狀態" })
  expect(within(status).getByLabelText("金錢")).toHaveTextContent("12,480")
  expect(within(status).getByRole("meter", { name: "HP" })).toHaveTextContent(
    `${hunter.healthPoints} / ${hunter.stats.maxHealthPoints}`,
  )
  expect(screen.queryByRole("status", { name: "讀取中" })).not.toBeInTheDocument()
})

// 規格 Unstable connection
test("AdventureScreen_ShowsTheUnstableCapsuleUntilTheNextSuccess", async () => {
  await renderAdventure({
    api: createAdventureApi({
      advance: vi
        .fn()
        .mockRejectedValueOnce(new TypeError("Failed to fetch"))
        .mockResolvedValue(advanceResponse()),
    }),
  })

  await advanceTime(10_000)
  expect(screen.getByRole("status")).toHaveTextContent("連線不穩，稍後自動重試")

  await advanceTime(10_000)
  expect(screen.queryByText("連線不穩，稍後自動重試")).not.toBeInTheDocument()
})

// 規格 A conflict shows nothing
test("AdventureScreen_ConflictShowsNoCapsule", async () => {
  await renderAdventure({
    api: createAdventureApi({ advance: vi.fn().mockRejectedValue(new ApiError(409)) }),
  })

  await advanceTime(10_000)

  expect(screen.queryByText("連線不穩，稍後自動重試")).not.toBeInTheDocument()
})
