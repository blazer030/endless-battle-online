import { screen } from "@testing-library/react"
import { afterEach, beforeEach, expect, test, vi } from "vitest"
import { PollIntervalMilliseconds } from "../../motion/timings"
import { allShown, click, pressBackground, shown, wait } from "../../test/talkScreen"
import { demoApi, renderHonour, spoken } from "./honourScreenTesting"
import { medals } from "./testing"
import { pressBack } from "../../test/deviceBack"

const welcome = "歡迎來到勳章所！\n今天想兌換些什麼呢？"

beforeEach(() => {
  vi.useFakeTimers()
})
afterEach(() => {
  vi.useRealTimers()
})

const panelShown = () => allShown("region", { name: "勳章所" }).length > 0
const never = () => new Promise<never>(() => {})
const offline = () => vi.fn().mockRejectedValue(new Error("offline"))

// 規格 honour-screen「Clerk greeting and layers」
test("Opening_FromTheTown_ShowsTheGreetingBeforeTheList", async () => {
  await renderHonour()

  expect(screen.getByText("莉瑟")).toBeInTheDocument()
  expect(spoken()).toBe(welcome)
  expect(allShown("button").map((button) => button.textContent)).toEqual(["公會前", ""])
  expect(panelShown()).toBe(false)
  expect(screen.queryByLabelText("金錢")).toBeNull()
})

test("Greeting_PressingTheBackground_ShowsThePanel", async () => {
  await renderHonour()

  await pressBackground()

  expect(allShown("status")).toEqual([])
  expect(panelShown()).toBe(true)
})

test.each(["getHonourShop", "getInventory"] as const)(
  "Greeting_PressedBefore%sAnswers_Stays",
  async (request) => {
    await renderHonour({ api: { ...demoApi(), [request]: vi.fn(never) } })

    await click("繼續")

    expect(screen.getByText(/今天想兌換些什麼呢/)).toBeInTheDocument()
    expect(panelShown()).toBe(false)
  },
)

test("Greeting_WithoutAnyMedal_TellsToComeBack", async () => {
  await renderHonour({
    api: demoApi({ medals: medals.map((medal) => ({ ...medal, owned: 0 })) }),
  })

  expect(spoken()).toBe("啊，您還沒有勳章呢……\n有了再來找我喔！")
})

// 規格「Enter and leave the honour screen」
test("Back_DuringTheGreetingAndFromTheList_LeavesTheScreen", async () => {
  const { onBack } = await renderHonour()

  await click("公會前")
  expect(onBack).toHaveBeenCalledTimes(1)
  await pressBackground()
  await click("公會前")
  expect(onBack).toHaveBeenCalledTimes(2)
})

test("HonourScreen_WhileOpen_SendsNoAdventureRequests", async () => {
  const { api } = await renderHonour()

  await wait(PollIntervalMilliseconds * 3)

  expect(api.advance).not.toHaveBeenCalled()
})

// 規格「Loading the honour screen」
test("Opening_RequestsTheHonourDataAndTheInventoryOnce", async () => {
  const { api } = await renderHonour()

  expect(api.getHonourShop).toHaveBeenCalledTimes(1)
  expect(api.getInventory).toHaveBeenCalledTimes(1)
})

test.each(["getHonourShop", "getInventory"] as const)(
  "Opening_When%sFails_LiseSpeaksTheFailureWithoutAPopup",
  async (request) => {
    const { onBack } = await renderHonour({ api: { ...demoApi(), [request]: offline() } })

    expect(spoken("alert")).toBe("讀取失敗咦，帳冊翻不到了……\n我再找找看喔。")
    expect(allShown("button").map((button) => button.textContent)).toEqual(["再試一次", "回公會前"])
    expect(screen.queryByRole("alertdialog")).toBeNull()

    await click("回公會前")
    expect(onBack).toHaveBeenCalledTimes(1)
  },
)

test("Retry_SendsOnlyTheFailedRequestAndShowsThePanel", async () => {
  const api = demoApi()
  vi.mocked(api.getHonourShop).mockRejectedValueOnce(new Error("offline"))
  await renderHonour({ api })

  await click("再試一次")

  expect(api.getHonourShop).toHaveBeenCalledTimes(2)
  expect(api.getInventory).toHaveBeenCalledTimes(1)
  expect(allShown("alert")).toEqual([])
  expect(panelShown()).toBe(true)
  expect(shown("button", "公會前")).toBeEnabled()
})

// 規格「Arriving from the forge」
test("FromTheForge_OpensTheConfirmationOfTheExchange", async () => {
  const api = demoApi()
  let answer = () => {}
  const shop = await api.getHonourShop()
  vi.mocked(api.getHonourShop).mockReturnValue(
    new Promise((resolve) => {
      answer = () => resolve(shop)
    }),
  )
  await renderHonour({ api, arrival: { exchangeId: "133", visitor: "鐵舖" } })
  expect(screen.queryByText(/歡迎來到勳章所/)?.closest("[inert]")).not.toBeNull()
  expect(shown("button", "鐵舖")).toBeEnabled()

  answer()
  await wait()

  expect(spoken()).toBe("要換這個嗎？\n我馬上幫您準備。")
  expect(screen.getByTestId("talk-card")).toHaveTextContent("90000HP回復劑 ×10")
  expect(screen.getByRole("button", { name: "鐵舖" })).toBeInTheDocument()
})

test("FromTheForge_AfterCancelling_ShowsItsTabAndGoesBackToTheForge", async () => {
  const { onBack } = await renderHonour({ arrival: { exchangeId: "133", visitor: "鐵舖" } })

  await click("取消")

  expect(shown("tab", "道具")).toHaveAttribute("aria-selected", "true")
  await click("鐵舖")
  expect(onBack).toHaveBeenCalledTimes(1)
})

test("FromTheForge_WhenTheLoadFails_OffersTheForge", async () => {
  const api = { ...demoApi(), getHonourShop: offline() }
  const { onBack } = await renderHonour({ api, arrival: { exchangeId: "133", visitor: "鐵舖" } })

  expect(allShown("button").map((button) => button.textContent)).toEqual(["再試一次", "回鐵舖"])
  await click("回鐵舖")
  expect(onBack).toHaveBeenCalledTimes(1)
})

test("FromTheForge_RetryingTheLoad_OpensTheConfirmation", async () => {
  const api = demoApi()
  vi.mocked(api.getHonourShop).mockRejectedValueOnce(new Error("offline"))
  await renderHonour({ api, arrival: { exchangeId: "133", visitor: "鐵舖" } })

  await click("再試一次")

  expect(spoken()).toBe("要換這個嗎？\n我馬上幫您準備。")
})

// 規格 device-back-key「A dialogue closes first」：招呼與從鐵舖來的確認一打開就在
test("Greeting_DeviceBack_ShowsThePanelBeforeLeaving", async () => {
  const { onBack } = await renderHonour()

  pressBack()
  expect(panelShown()).toBe(true)
  expect(onBack).not.toHaveBeenCalled()

  pressBack()
  expect(onBack).toHaveBeenCalledTimes(1)
})

test("FromTheForge_DeviceBackAtTheConfirmation_ShowsItsTabBeforeLeaving", async () => {
  const { onBack } = await renderHonour({ arrival: { exchangeId: "133", visitor: "鐵舖" } })

  pressBack()
  expect(shown("tab", "道具")).toHaveAttribute("aria-selected", "true")
  expect(onBack).not.toHaveBeenCalled()

  pressBack()
  expect(onBack).toHaveBeenCalledTimes(1)
})

// 規格「Opened from the missions screen」
test("FromTheMissions_AfterCancelling_GoesBackToThem", async () => {
  const { onBack } = await renderHonour({ arrival: { exchangeId: "133", visitor: "任務板" } })
  expect(spoken()).toBe("要換這個嗎？\n我馬上幫您準備。")

  await click("取消")
  await click("任務板")

  expect(onBack).toHaveBeenCalledTimes(1)
})

// 規格「Load failure from the missions screen」
test("FromTheMissions_WhenTheLoadFails_OffersThem", async () => {
  const api = { ...demoApi(), getHonourShop: offline() }
  await renderHonour({ api, arrival: { exchangeId: "133", visitor: "任務板" } })

  expect(allShown("button").map((button) => button.textContent)).toEqual(["再試一次", "回任務板"])
})
