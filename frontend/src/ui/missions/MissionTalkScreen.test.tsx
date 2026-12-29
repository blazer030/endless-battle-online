import { cleanup, screen } from "@testing-library/react"
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest"
import { ApiError } from "../../api/client"
import { makeMissionBoard } from "../../test/fixtures"
import { allShown, click, pressBackground, shown, wait } from "../../test/talkScreen"
import { renderMissions, spoken } from "./missionScreenTesting"
import { createMissionsApi, regular } from "./testing"

beforeEach(() => {
  vi.useFakeTimers({ shouldAdvanceTime: false })
})

afterEach(() => {
  cleanup()
  vi.useRealTimers()
})

const panelShown = () => allShown("region", { name: "任務板" }).length > 0

// 規格 missions-screen「Clerk greeting and layers」
describe("greeting", () => {
  test("Lise greets first, and pressing the dialogue shows the panel", async () => {
    await renderMissions({
      board: makeMissionBoard({ available: [regular("mission-1"), regular("mission-2")] }),
    })

    expect(spoken()).toBe("歡迎來到任務板！\n今天也有不少委託喔。")
    expect(panelShown()).toBe(false)

    await pressBackground()
    expect(panelShown()).toBe(true)
    expect(allShown("status")).toHaveLength(0)
  })

  test("an empty board is greeted without a promise", async () => {
    await renderMissions()

    expect(spoken()).toBe("佈告欄現在是空的呢……\n有新的委託會貼在這裡喔。")
  })

  test("pressing before the board arrives does nothing", async () => {
    const api = createMissionsApi()
    vi.mocked(api.getMissions).mockReturnValue(new Promise(() => {}))
    await renderMissions({ api })

    await pressBackground()

    expect(shown("button", "繼續")).toBeInTheDocument()
    expect(screen.getByText("歡迎來到任務板！")).toBeInTheDocument()
    expect(panelShown()).toBe(false)
  })

  test("the back control leaves during the greeting", async () => {
    const { onBack } = await renderMissions()

    await click("公會前")

    expect(onBack).toHaveBeenCalledTimes(1)
  })
})

// 規格 missions-screen「Loading the missions screen」
describe("loading", () => {
  const failingOnce = () => {
    const api = createMissionsApi(makeMissionBoard({ available: [regular("mission-1")] }))
    vi.mocked(api.getMissions).mockRejectedValueOnce(new ApiError(500, []))
    return api
  }

  test("Lise speaks a failed load as an alert, without the shared popup", async () => {
    await renderMissions({ api: failingOnce() })

    expect(spoken("alert")).toBe("讀取失敗咦，委託單找不到了……\n我再找找看喔。")
    expect(allShown("button").map(({ textContent }) => textContent)).toEqual([
      "再試一次",
      "回公會前",
    ])
    expect(screen.queryByRole("dialog")).toBeNull()
  })

  test("a retry that succeeds is greeted", async () => {
    const { api } = await renderMissions({ api: failingOnce() })

    await click("再試一次")

    expect(api.getMissions).toHaveBeenCalledTimes(2)
    expect(spoken()).toBe("歡迎來到任務板！\n今天也有不少委託喔。")
    await pressBackground()
    expect(panelShown()).toBe(true)
  })

  test("leaving goes back to the guild square", async () => {
    const { onBack } = await renderMissions({ api: failingOnce() })

    await click("回公會前")

    expect(onBack).toHaveBeenCalledTimes(1)
  })

  test("the board is requested once", async () => {
    const { api } = await renderMissions()
    await pressBackground()
    await wait(60_000)

    expect(api.getMissions).toHaveBeenCalledTimes(1)
    expect(api.advance).not.toHaveBeenCalled()
  })
})
