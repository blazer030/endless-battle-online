import { act, fireEvent, render, screen } from "@testing-library/react"
import { afterEach, beforeEach, expect, test, vi } from "vitest"
import type { ApiClient } from "../../api/client"
import { PollIntervalMilliseconds } from "../../motion/timings"
import { makeCharacter, makeMercenaryOverview, makePets } from "../../test/fixtures"
import { StageContext } from "../stage/stageContext"
import { CompanionsScreen } from "./CompanionsScreen"
import { createCompanionsApi } from "./testing"

const flush = () =>
  act(async () => {
    await vi.advanceTimersByTimeAsync(0)
  })

const renderCompanions = async (api = createCompanionsApi(), onBack = vi.fn()) => {
  render(
    <StageContext value={{ height: 624, scale: 1 }}>
      <CompanionsScreen
        api={api}
        character={makeCharacter({ money: 1000 })}
        onCharacterChange={vi.fn()}
        onBack={onBack}
      />
    </StageContext>,
  )
  await flush()
  return { api, onBack }
}

const door = (name: "獸欄" | "傭兵所") =>
  screen.getByRole("button", { name: new RegExp(`^${name}`) })

beforeEach(() => {
  vi.useFakeTimers({ shouldAdvanceTime: false })
})

afterEach(() => {
  vi.useRealTimers()
})

// 規格 companions-screen：Entrance with a carried pet and a fighting mercenary
test("EntranceShowsTheKeepersLinesAndChips", async () => {
  await renderCompanions()

  expect(screen.getByTestId("mira-line")).toHaveTextContent(
    "小風今天也很有精神喔！要來看看牠們嗎？",
  )
  expect(door("獸欄")).toHaveTextContent("寵物 2 / 10・小風 攜帶中")
  expect(screen.getByTestId("barton-line")).toHaveTextContent(
    "葛雷還在迷霧森林幹活，契約我幫你顧著。",
  )
  expect(door("傭兵所")).toHaveTextContent("葛雷・戰鬥中")
})

test("EntranceWithoutPetsOrContract", async () => {
  await renderCompanions(
    createCompanionsApi(makePets([]), makeMercenaryOverview({ contract: null })),
  )

  expect(screen.getByTestId("mira-line")).toHaveTextContent(
    "獸欄空蕩蕩的……抓到寵物就帶來給我照顧吧！",
  )
  expect(door("獸欄")).toHaveTextContent("寵物 0 / 10")
  expect(screen.getByTestId("barton-line")).toHaveTextContent("想找人手？名冊上的傢伙個個都能打。")
  expect(door("傭兵所")).toHaveTextContent("沒有契約")
})

// 規格 companions-screen：Back from the stable／Back from the entrance
test("DoorOpensTheStableAndBackReturns", async () => {
  const { onBack } = await renderCompanions()

  fireEvent.click(door("獸欄"))
  await flush()
  expect(screen.getByRole("region", { name: "獸欄" })).toBeInTheDocument()

  fireEvent.click(screen.getByRole("button", { name: "同伴" }))
  expect(screen.queryByRole("region", { name: "獸欄" })).not.toBeInTheDocument()
  expect(door("傭兵所")).toBeInTheDocument()

  fireEvent.click(screen.getByRole("button", { name: "城門" }))
  expect(onBack).toHaveBeenCalledTimes(1)
})

// 回入口時重讀；讀到之前不留上一次的台詞與小籤（剛在傭兵所簽了約，不能還說「沒有契約」）
test("ReturningClearsTheOldLinesUntilReloaded", async () => {
  const api = createCompanionsApi(makePets([]), makeMercenaryOverview({ contract: null }))
  await renderCompanions(api)
  fireEvent.click(door("傭兵所"))
  await flush()
  vi.mocked(api.getMercenaries).mockReturnValueOnce(new Promise(() => {}))

  fireEvent.click(screen.getByRole("button", { name: "同伴" }))
  await flush()

  expect(screen.getByTestId("barton-line")).toHaveTextContent(/^$/)
  expect(door("傭兵所")).not.toHaveTextContent("沒有契約")
})

const closePopup = () =>
  act(async () => {
    await vi.advanceTimersByTimeAsync(150)
  })

// 規格 companions-screen：Companions load failure（入口）——共用的讀取失敗彈窗，背後維持讀取中
test("a failed load at the entrance shows the load failure popup", async () => {
  const api = createCompanionsApi()
  vi.mocked(api.getMercenaries).mockRejectedValue(new TypeError("Failed to fetch"))
  const { onBack } = await renderCompanions(api)

  expect(screen.getByRole("alertdialog", { name: "讀取失敗" })).toBeInTheDocument()
  expect(screen.getByRole("status", { name: "讀取中" })).toBeInTheDocument()
  expect(screen.queryByTestId("mira-line")).not.toBeInTheDocument()
  expect(screen.queryByTestId("barton-line")).not.toBeInTheDocument()
  expect(screen.queryByRole("alert")).not.toBeInTheDocument()
  expect(door("獸欄")).not.toHaveTextContent("寵物")

  fireEvent.click(screen.getByRole("button", { name: "回城鎮" }))
  await closePopup()
  expect(onBack).toHaveBeenCalledTimes(1)
})

test("the doors do not respond until a load succeeds", async () => {
  const api = createCompanionsApi()
  vi.mocked(api.getMercenaries).mockReturnValueOnce(new Promise(() => {}))
  await renderCompanions(api)

  expect(door("獸欄")).toBeDisabled()
  expect(door("傭兵所")).toBeDisabled()
  fireEvent.click(door("獸欄"))
  await flush()
  expect(screen.queryByRole("region", { name: "獸欄" })).not.toBeInTheDocument()
})

test("the doors stay disabled behind the load failure popup", async () => {
  const api = createCompanionsApi()
  vi.mocked(api.getMercenaries).mockRejectedValueOnce(new TypeError("Failed to fetch"))
  await renderCompanions(api)

  expect(door("獸欄")).toBeDisabled()
  expect(door("傭兵所")).toBeDisabled()
})

// 規格 companions-screen：Retry at the entrance
test("EntranceRetryRestoresTheGreetings", async () => {
  const api = createCompanionsApi()
  vi.mocked(api.getMercenaries).mockRejectedValueOnce(new TypeError("Failed to fetch"))
  await renderCompanions(api)

  fireEvent.click(screen.getByRole("button", { name: "再試一次" }))
  await closePopup()
  await flush()

  expect(screen.getByTestId("mira-line")).toHaveTextContent(
    "小風今天也很有精神喔！要來看看牠們嗎？",
  )
  expect(screen.getByTestId("barton-line")).toHaveTextContent(
    "葛雷還在迷霧森林幹活，契約我幫你顧著。",
  )
  expect(door("傭兵所")).toHaveTextContent("葛雷・戰鬥中")
  expect(door("傭兵所")).toBeEnabled()
  expect(screen.queryByRole("alertdialog", { name: "讀取失敗" })).not.toBeInTheDocument()
})

// 規格 companions-screen：Enter and leave（不呼叫冒險推進）
test("MakesNoAdventureRequests", async () => {
  const { api } = await renderCompanions()

  await act(async () => {
    await vi.advanceTimersByTimeAsync(PollIntervalMilliseconds * 5)
  })

  expect((api as unknown as Pick<ApiClient, "advance">).advance).not.toHaveBeenCalled()
})

// 規格 companions-screen：獸欄頁讀不到時按「關閉」回到入口
test("關閉 on the stable's load failure popup returns to the entrance", async () => {
  const api = createCompanionsApi()
  await renderCompanions(api)
  vi.mocked(api.getPets).mockRejectedValueOnce(new TypeError("Failed to fetch"))

  fireEvent.click(door("獸欄"))
  await flush()
  expect(screen.getByRole("alertdialog", { name: "讀取失敗" })).toBeInTheDocument()

  fireEvent.click(screen.getByRole("button", { name: "關閉" }))
  await closePopup()
  await flush()

  expect(screen.queryByRole("region", { name: "獸欄" })).not.toBeInTheDocument()
  expect(screen.queryByRole("alertdialog", { name: "讀取失敗" })).not.toBeInTheDocument()
  expect(door("獸欄")).toHaveTextContent("寵物 2 / 10")
})
