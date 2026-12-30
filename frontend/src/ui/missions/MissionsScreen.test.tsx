import { cleanup, fireEvent, screen, within } from "@testing-library/react"
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest"
import { ApiError } from "../../api/client"
import {
  MissionCompletionVo,
  type Mission,
  type MissionBoardVo,
  type MissionDeliver,
} from "../../game/missions"
import { pressBack } from "../../test/deviceBack"
import {
  makeCharacter,
  makeLevelUpReport,
  makeMission,
  makeMissionBoard,
  noSources,
} from "../../test/fixtures"
import { allShown, click, pressBackground, shown, wait } from "../../test/talkScreen"
import { renderMissions, renderPanel, spoken } from "./missionScreenTesting"
import { createMissionsApi, daily, regular } from "./testing"

beforeEach(() => {
  vi.useFakeTimers({ shouldAdvanceTime: false })
})

afterEach(() => {
  cleanup()
  vi.useRealTimers()
})

const makeDeliver = (name: string, quantity: number, owned = 0): MissionDeliver => ({
  itemId: `item-${name}`,
  name,
  quantity,
  owned,
  category: "Material",
  sources: noSources,
})
const panelShown = () => allShown("region", { name: "進行中" }).length > 0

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

const rowsShown = () =>
  allShown("list")
    .filter((list) => ["每日", "一般"].includes(list.getAttribute("aria-label") ?? ""))
    .flatMap((list) => within(list).getAllByRole("button"))
const cards = () => within(shown("list", "手邊的委託")).getAllByRole("listitem")
const tabText = () => allShown("tab").map(({ textContent }) => textContent)

// 規格 missions-screen「Mission panel」
describe("panel", () => {
  const dailies = [daily("mission-1", 50), daily("mission-3", 60)]

  test("an empty board", async () => {
    await renderPanel()

    expect(shown("heading", "進行中 0 / 3")).toBeInTheDocument()
    expect(cards()).toHaveLength(3)
    expect(allShown("button").map(({ textContent }) => textContent)).toEqual(["公會前"])
    expect(tabText()).toEqual(["每日", "一般"])
    expect(shown("tab", "一般")).toHaveAttribute("aria-selected", "true")
    expect(screen.getByText("沒有可以接的委託")).toBeInTheDocument()

    fireEvent.click(shown("tab", "每日"))
    expect(screen.getByText("今天沒有每日委託")).toBeInTheDocument()
    expect(screen.queryByText(/重置/)).toBeNull()
  })

  test("the daily tab says when it opens", async () => {
    await renderPanel({ board: makeMissionBoard({ firstDailyLevel: 50 }), level: 20 })

    fireEvent.click(shown("tab", "每日"))

    expect(screen.getByText("Lv 50 開放")).toBeInTheDocument()
  })

  test("a daily mission completed today stays, marked as completed", async () => {
    await renderPanel({
      board: makeMissionBoard({ available: dailies, completed: [daily("mission-2", 50)] }),
    })

    expect(shown("tab", "每日 2")).toHaveAttribute("aria-selected", "true")
    expect(rowsShown()).toHaveLength(3)
    expect(rowsShown()[1]).toHaveAccessibleDescription(/完成/)
    expect(rowsShown()[0]).not.toHaveAccessibleDescription(/完成/)
    expect(screen.getByText(/^\d+ 小時後重置$/)).toBeInTheDocument()

    fireEvent.click(rowsShown()[1])
    await wait()

    // 沒有「接取」那一列，只剩返回鈕
    expect(shown("region", "委託mission-2")).toHaveTextContent("完成")
    expect(allShown("heading", { name: "目標" })).toHaveLength(0)
    expect(allShown("button").map(({ textContent }) => textContent)).toEqual(["任務板"])
  })

  test("swiping does not change the tab", async () => {
    await renderPanel({ board: makeMissionBoard({ available: dailies }) })
    const list = rowsShown()[0]

    fireEvent.pointerDown(list, { clientX: 200 })
    fireEvent.pointerMove(list, { clientX: 140 })
    fireEvent.pointerUp(list, { clientX: 140 })

    expect(shown("tab", /每日/)).toHaveAttribute("aria-selected", "true")
  })
})

// 規格 missions-screen「Missions in hand cards」
describe("missions in hand", () => {
  test("one card per place in hand", async () => {
    await renderPanel({
      board: makeMissionBoard({ active: [regular("mission-1"), regular("mission-2")] }),
    })

    expect(shown("heading", "進行中 2 / 3")).toBeInTheDocument()
    expect(cards().map((card) => within(card).queryAllByRole("button").length)).toEqual([1, 1, 0])
  })

  test("MissionProgress_LockedPetIsNotReady", async () => {
    const mission = daily("mission-1", 1, {
      kills: [],
      deliverPet: { ...makePet(true), locked: true },
    })
    const { api } = await renderPanel({ board: makeMissionBoard({ active: [mission] }) })

    const card = within(cards()[0]).getByRole("button")
    expect(card).toHaveTextContent("寵物 已鎖定")
    expect(card).not.toHaveAttribute("data-ready")
    await pressCard()
    const objective = within(shown("list", "目標"))
    expect(objective.getByText("已鎖定")).toHaveAttribute("data-tone", "bad")
    expect(objective.queryByText(/解鎖/)).not.toBeInTheDocument()
    expect(shown("button", "交付")).toBeDisabled()
    expect(api.completeMission).not.toHaveBeenCalled()
  })

  test("only the skill is missing", async () => {
    const mission = regular("mission-1", 30, {
      kills: [],
      requiredSkill: { skillId: "s", name: "爆氣", level: 3, met: false, learnedLevel: 2 },
    })
    await renderPanel({ board: makeMissionBoard({ active: [mission] }) })

    const [card] = within(cards()[0]).getAllByRole("button")
    expect(card).toHaveTextContent("爆氣 Lv2/3")
    expect(card).not.toHaveAttribute("data-ready")
  })
})

const pressCard = (index = 0) => {
  fireEvent.click(within(cards()[index]).getByRole("button"))
  return wait()
}
const pressRow = (name: string) => click(name)
const objectives = () =>
  within(shown("list", "目標"))
    .getAllByRole("listitem")
    .map(({ textContent }) => textContent)

// 規格 missions-screen「Mission page」
describe("page", () => {
  const hand = (count: number) =>
    Array.from({ length: count }, (_, index) => regular(`mission-9${index}`))
  const limited = regular("mission-1", 30, {
    title: "收集月光花",
    kills: [],
    deliver: [makeDeliver("月光花", 2)],
    requirements: {
      ...makeMission().requirements,
      jobName: "戰士",
      prerequisiteId: "mission-3",
      prerequisiteTitle: "收集木材",
    },
  })

  test("an available mission", async () => {
    await renderPanel({ board: makeMissionBoard({ available: [limited], active: hand(2) }) })

    await pressRow("收集月光花")

    const page = shown("region", "收集月光花")
    for (const text of ["委託者 村長", "限戰士", "先完成「收集木材」", "手邊 2 / 3"])
      expect(within(page).getByText(text)).toBeInTheDocument()
    expect(objectives()).toEqual([expect.stringMatching(/^交付 月光花.*×2/)])
    expect(shown("button", "接取")).toBeEnabled()

    await click("任務板")
    expect(shown("heading", "進行中 2 / 3")).toBeInTheDocument()
  })

  test("a full hand", async () => {
    await renderPanel({ board: makeMissionBoard({ available: [limited], active: hand(3) }) })

    await pressRow("收集月光花")

    expect(shown("button", "接取")).toBeDisabled()
    expect(screen.getByText("手邊已有 3 張")).toBeInTheDocument()
  })

  test("an active mission that is not ready", async () => {
    const mission = regular("mission-1", 1, {
      title: "清除泥蟾",
      kills: [{ ...makeMission().kills[0], monsterName: "泥蟾", count: 10, progress: 4 }],
      requirements: limited.requirements,
    })
    await renderPanel({ board: makeMissionBoard({ active: [mission] }) })

    await pressCard()

    expect(screen.getByText("4 / 10")).toHaveAttribute("data-tone", "bad")
    expect(screen.queryByText("限戰士")).toBeNull()
    expect(shown("button", "完成")).toBeDisabled()
    expect(shown("button", "放棄")).toBeEnabled()
  })

  test("a daily mission shows its reset", async () => {
    vi.setSystemTime(new Date("2026-10-22T19:50:00Z"))
    const board = makeMissionBoard({
      active: [daily("mission-1", 50, { ready: true })],
      nextDailyReset: new Date("2026-10-23T01:00:00Z"),
    })
    await renderPanel({ board })

    await pressCard()

    const page = within(shown("region", "委託mission-1"))
    for (const text of ["每日", "6 小時後重置", "達成"])
      expect(page.getByText(text)).toBeInTheDocument()
  })
})

// 規格 missions-screen「Completed list」
describe("completed list", () => {
  const completed = [
    regular("mission-3", 3, { completionMessage: "謝謝你！" }),
    regular("mission-2"),
    regular("mission-1"),
  ]

  test("opens, shows a completed mission and returns", async () => {
    await renderPanel({ board: makeMissionBoard({ completed }) })

    await click("已完成 3")
    const names = () =>
      within(shown("list", "已完成"))
        .getAllByRole("button")
        .map(
          (row) =>
            row.getAttribute("aria-labelledby") && within(row).getByText(/^委託/).textContent,
        )
    expect(names()).toEqual(["委託mission-3", "委託mission-2", "委託mission-1"])

    await pressRow("委託mission-3")
    expect(screen.getByText("謝謝你！")).toBeInTheDocument()
    expect(shown("heading", "報酬")).toBeInTheDocument()
    expect(allShown("button").map(({ textContent }) => textContent)).toEqual(["已完成"])

    await click("已完成")
    expect(names()).toHaveLength(3)
    await click("任務板")
    expect(shown("button", "已完成 3")).toBeInTheDocument()
  })

  test("no completed mission, no button", async () => {
    await renderPanel({ board: makeMissionBoard({ completed: [daily("mission-1", 50)] }) })

    expect(allShown("button", { name: /^已完成/ })).toHaveLength(0)
  })

  test("the device back key goes back one step at a time", async () => {
    const { onBack } = await renderPanel({ board: makeMissionBoard({ completed }) })
    await click("已完成 3")
    await pressRow("委託mission-3")

    pressBack()
    expect(shown("list", "已完成")).toBeInTheDocument()
    pressBack()
    expect(shown("heading", "進行中 0 / 3")).toBeInTheDocument()
    expect(onBack).not.toHaveBeenCalled()
    pressBack()
    expect(onBack).toHaveBeenCalledTimes(1)
  })
})

const makePet = (carried: boolean) => ({
  monsterId: "monster-1",
  name: "草原飛兔",
  carried,
  locked: false,
  eggPlaces: [],
})
const cardLines = (name: string) =>
  within(shown("list", name))
    .getAllByRole("listitem")
    .map(({ textContent }) => textContent)

// 規格 missions-screen「Accept, abandon and complete are answered by Lise」
describe("actions", () => {
  const hunt = regular("mission-1", 5, { title: "討伐沼原惡狼" })
  const ready = { ...hunt, ready: true }
  const completion = (overrides: Partial<Parameters<typeof MissionCompletionVo.create>[0]> = {}) =>
    MissionCompletionVo.create({
      board: makeMissionBoard({ completed: [hunt] }),
      character: makeCharacter({ level: 50 }),
      completionMessage: "",
      experience: 500,
      money: 0,
      items: [],
      skill: null,
      skillGranted: false,
      levelsGained: 0,
      pet: null,
      levelUp: null,
      ...overrides,
    })
  // 手邊只有這一張、詳情開著
  const openActive = async (mission: Mission) => {
    const api = createMissionsApi(makeMissionBoard({ active: [mission] }))
    const rendered = await renderPanel({ api })
    await pressCard()
    return rendered
  }

  test("accepting returns to the panel", async () => {
    const api = createMissionsApi(makeMissionBoard({ available: [hunt, regular("mission-2")] }))
    vi.mocked(api.acceptMission).mockResolvedValue(
      makeMissionBoard({ active: [hunt], available: [regular("mission-2")] }),
    )
    await renderPanel({ api })
    await pressRow("討伐沼原惡狼")

    await click("接取")
    expect(api.acceptMission).toHaveBeenCalledWith("mission-1")
    expect(spoken()).toBe("接下委託「討伐沼原惡狼」就拜託您了，\n路上小心！")
    expect(allShown("button", { name: "公會前" })).toHaveLength(0)

    await pressBackground()
    expect(within(cards()[0]).getByText("討伐沼原惡狼")).toBeInTheDocument()
    expect(rowsShown()).toHaveLength(1)
  })

  test("the panel shows the tab the mission belongs to", async () => {
    const board = { available: [daily("mission-9", 50)], active: [ready] }
    const api = createMissionsApi(makeMissionBoard(board))
    vi.mocked(api.completeMission).mockResolvedValue(
      completion({ board: makeMissionBoard({ available: board.available }) }),
    )
    await renderPanel({ api })
    expect(shown("tab", /每日/)).toHaveAttribute("aria-selected", "true")
    await pressCard()

    await click("完成")
    await pressBackground()

    expect(shown("tab", "一般")).toHaveAttribute("aria-selected", "true")
  })

  test("abandoning asks first", async () => {
    const { api } = await openActive({
      ...hunt,
      kills: [{ ...hunt.kills[0], monsterName: "沼原惡狼", count: 6, progress: 2 }],
    })
    vi.mocked(api.abandonMission).mockResolvedValue(makeMissionBoard({ available: [hunt] }))

    await click("放棄")
    expect(spoken()).toBe("要放回佈告欄嗎？\n討伐的數量會重新算喔。")
    expect(cardLines("目標")).toEqual(["沼原惡狼 2 / 6"])
    await pressBackground()
    expect(shown("button", "取消")).toBeInTheDocument()

    await click("取消")
    expect(api.abandonMission).not.toHaveBeenCalled()
    expect(shown("region", "討伐沼原惡狼")).toBeInTheDocument()

    await click("放棄")
    await click("放棄")
    expect(api.abandonMission).toHaveBeenCalledWith("mission-1")
    expect(spoken()).toBe("放棄委託好的，這張先放回佈告欄囉。")
  })

  test("handing over a pet asks first", async () => {
    const { api } = await openActive({ ...ready, kills: [], deliverPet: makePet(true) })
    vi.mocked(api.completeMission).mockResolvedValue(completion())

    await click("交付")
    expect(spoken()).toBe("要把草原飛兔交給委託者嗎？\n交出去就不會回來了喔。")
    await click("取消")
    expect(shown("button", "交付")).toBeInTheDocument()
    expect(api.completeMission).not.toHaveBeenCalled()

    await click("交付")
    await click("交出去")
    expect(api.completeMission).toHaveBeenCalledWith("mission-1")
  })

  test("a stale hand-in explains the lock, reloads the board and never resends", async () => {
    const mission = { ...ready, kills: [], deliverPet: makePet(true) }
    const { api } = await openActive(mission)
    await click("交付")
    vi.mocked(api.completeMission).mockRejectedValue(new ApiError(400, ["PET_LOCKED"]))
    vi.mocked(api.getMissions).mockResolvedValue(
      makeMissionBoard({
        active: [{ ...mission, ready: false, deliverPet: { ...mission.deliverPet, locked: true } }],
      }),
    )

    await click("交出去")

    expect(spoken("alert")).toBe("寵物已鎖定這隻寵物無法交付。")
    expect(api.getMissions).toHaveBeenCalledTimes(2)
    await pressBackground()
    expect(shown("button", "交付")).toBeDisabled()
    expect(api.completeMission).toHaveBeenCalledTimes(1)
  })

  test("a stale hand-in cannot be repeated while the board is being reloaded", async () => {
    const mission = { ...ready, kills: [], deliverPet: makePet(true) }
    const { api } = await openActive(mission)
    vi.mocked(api.completeMission).mockRejectedValue(new ApiError(400, ["PET_LOCKED"]))
    let arrive: (board: MissionBoardVo) => void = () => {}
    vi.mocked(api.getMissions).mockReturnValueOnce(new Promise((resolve) => (arrive = resolve)))
    await click("交付")
    await click("交出去")
    await pressBackground()
    expect(shown("button", "交付")).toBeEnabled()
    expect(document.querySelector(".action-wait")).toBeInTheDocument()
    await click("交付")
    expect(allShown("button", { name: "交出去" })).toHaveLength(0)

    arrive(
      makeMissionBoard({
        active: [{ ...mission, ready: false, deliverPet: { ...mission.deliverPet, locked: true } }],
      }),
    )
    await wait()

    expect(document.querySelector(".action-wait")).not.toBeInTheDocument()
    expect(allShown("button", { name: "交出去" })).toHaveLength(0)
    expect(shown("button", "交付")).toBeDisabled()
    expect(api.completeMission).toHaveBeenCalledTimes(1)
  })

  test("item hand-in keeps its look and ignores activation until the board returns", async () => {
    const sword = { ...makeDeliver("鐵劍", 1, 1), category: "Weapon" as const }
    const mission = { ...ready, kills: [], deliver: [sword] }
    const { api } = await openActive(mission)
    vi.mocked(api.completeMission).mockRejectedValueOnce(new ApiError(400, ["ITEMS_MISSING"]))
    let arrive: (board: MissionBoardVo) => void = () => {}
    vi.mocked(api.getMissions).mockReturnValueOnce(new Promise((resolve) => (arrive = resolve)))
    await click("交付")
    await pressBackground()
    expect(document.querySelector(".action-wait")).toBeInTheDocument()
    await click("交付")
    expect(api.completeMission).toHaveBeenCalledOnce()
    arrive(makeMissionBoard({ active: [mission] }))
    await wait()
    expect(document.querySelector(".action-wait")).not.toBeInTheDocument()
    expect(shown("button", "交付")).toBeEnabled()
    expect(api.completeMission).toHaveBeenCalledOnce()
  })

  test("the completed result lists the rewards and hands back the character", async () => {
    const { api, onCharacterChange } = await openActive(ready)
    const character = makeCharacter({ level: 50 })
    vi.mocked(api.completeMission).mockResolvedValue(
      completion({
        character,
        completionMessage: "謝謝你。",
        items: [{ itemId: "flower", name: "月光花", quantity: 2, category: "Material" }],
        skill: { skillId: "s", name: "連擊", level: 1 },
      }),
    )

    await click("完成")

    expect(spoken()).toBe("完成委託辛苦了！\n委託者的謝禮已經幫您收好了。")
    expect(screen.getByText("謝謝你。")).toBeInTheDocument()
    expect(cardLines("報酬")).toEqual(["經驗 500", "月光花 ×2", "連擊 Lv1 已經學會"])
    expect(onCharacterChange).toHaveBeenCalledWith(character)
  })

  test("the level-up popup waits until the result is dismissed", async () => {
    const { api } = await openActive(ready)
    vi.mocked(api.completeMission).mockResolvedValue(
      completion({ levelsGained: 1, levelUp: makeLevelUpReport() }),
    )

    await click("完成")
    expect(screen.queryByRole("dialog", { name: "升級" })).toBeNull()

    await pressBackground()
    expect(screen.getByRole("dialog", { name: "升級" })).toBeInTheDocument()
    expect(shown("heading", "進行中 0 / 3")).toBeInTheDocument()
  })

  test("a full bag names the category and stays on the page", async () => {
    const items = [{ itemId: "ore", name: "鐵礦石", quantity: 2, category: "Material" as const }]
    const { api } = await openActive({ ...ready, rewards: { ...ready.rewards, items } })
    vi.mocked(api.completeMission).mockRejectedValue(new ApiError(409, ["BAG_FULL"]))

    await click("完成")
    expect(spoken("alert")).toBe("背包滿了哎呀，材料的格子已經滿了……\n先整理一下再來吧。")
    expect(api.getMissions).toHaveBeenCalledTimes(2)

    await pressBackground()
    expect(shown("button", "完成")).toBeEnabled()
  })

  test("no response is spoken without reading the board again", async () => {
    const api = createMissionsApi(makeMissionBoard({ available: [hunt] }))
    vi.mocked(api.acceptMission).mockRejectedValue(new TypeError("offline"))
    await renderPanel({ api })
    await pressRow("討伐沼原惡狼")

    await click("接取")
    expect(spoken("alert")).toBe("沒有送出咦，剛剛沒送出去……\n再試一次吧？")
    expect(api.getMissions).toHaveBeenCalledTimes(1)

    await pressBackground()
    expect(shown("button", "接取")).toBeEnabled()
  })

  test("a board that cannot be read after a refusal is spoken after the refusal", async () => {
    const { api } = await openActive(ready)
    vi.mocked(api.completeMission).mockRejectedValue(new ApiError(409, ["OBJECTIVE_INCOMPLETE"]))
    vi.mocked(api.getMissions).mockRejectedValueOnce(new ApiError(500, []))

    await click("完成")
    expect(spoken("alert")).toContain("還沒達成")
    await pressBackground()
    expect(spoken("alert")).toContain("讀取失敗")

    await click("再試一次")
    expect(allShown("alert")).toHaveLength(0)
    expect(shown("button", "完成")).toBeEnabled()
  })

  // 任務板重讀還沒回來就問：問的是目前的任務板，不是按下去那時的
  const askWhileReading = async () => {
    let answer: (board: MissionBoardVo) => void = () => {}
    const { api } = await openActive(ready)
    vi.mocked(api.completeMission).mockRejectedValue(new ApiError(409, ["OBJECTIVE_INCOMPLETE"]))
    vi.mocked(api.getMissions).mockReturnValueOnce(
      new Promise((resolve) => {
        answer = resolve
      }),
    )
    await click("完成")
    await pressBackground()
    await click("放棄")
    return async (board: MissionBoardVo) => {
      answer(board)
      await wait()
    }
  }

  test("a question shows the progress of the board that arrives", async () => {
    const arrive = await askWhileReading()
    const [kill] = ready.kills

    await arrive(
      makeMissionBoard({ active: [{ ...ready, kills: [{ ...kill, progress: 1 }], ready: false }] }),
    )

    expect(spoken()).toContain("要放回佈告欄嗎？")
    expect(screen.getByTestId("talk-card")).toHaveTextContent(`1 / ${kill.count}`)
  })

  test("a question about a mission that is no longer in hand goes away", async () => {
    const arrive = await askWhileReading()

    await arrive(makeMissionBoard())

    expect(allShown("status")).toHaveLength(0)
    expect(shown("heading", "進行中 0 / 3")).toBeInTheDocument()
  })

  // 對話框只在換了一次結果時才晃：兩種失敗接著說，也要算不同次
  test("a failed read after a failed action shakes again", async () => {
    const { api } = await openActive(ready)
    vi.mocked(api.completeMission)
      .mockRejectedValueOnce(new Error("offline"))
      .mockRejectedValueOnce(new ApiError(409, ["OBJECTIVE_INCOMPLETE"]))
    vi.mocked(api.getMissions).mockRejectedValueOnce(new ApiError(500, []))
    await click("完成")
    await pressBackground()
    await click("完成")
    const shaking = () => shown("alert").closest("[data-shaking]")?.getAttribute("data-shaking")
    const refused = shaking()

    await pressBackground()

    expect(spoken("alert")).toContain("讀取失敗")
    expect(shaking()).not.toBe(refused)
  })

  test("a failed read is not spoken once the board is being read again", async () => {
    const { api } = await openActive(ready)
    let failOlder = () => {}
    vi.mocked(api.completeMission).mockRejectedValue(new ApiError(409, ["OBJECTIVE_INCOMPLETE"]))
    vi.mocked(api.getMissions)
      .mockReturnValueOnce(
        new Promise((_, reject) => {
          failOlder = () => reject(new Error("offline"))
        }),
      )
      .mockReturnValueOnce(new Promise(() => {}))
    await click("完成")
    await pressBackground()
    await click("完成")
    await pressBackground()

    failOlder()
    await wait()

    expect(allShown("alert")).toHaveLength(0)
  })

  test("a mission that is no longer in hand leaves its page", async () => {
    const { api } = await openActive(ready)
    vi.mocked(api.completeMission).mockRejectedValue(new ApiError(409, ["MISSION_NOT_ACTIVE"]))
    vi.mocked(api.getMissions).mockResolvedValue(makeMissionBoard())

    await click("完成")
    expect(spoken("alert")).toContain("委託不在手邊")
    await pressBackground()

    expect(shown("heading", "進行中 0 / 3")).toBeInTheDocument()
  })

  test("an expired login says nothing", async () => {
    const { api } = await openActive(ready)
    vi.mocked(api.completeMission).mockRejectedValue(new ApiError(401, []))

    await click("完成")

    expect(allShown("alert")).toHaveLength(0)
    expect(api.getMissions).toHaveBeenCalledTimes(1)
  })

  test("a slow request keeps the page and shows the shared waiting", async () => {
    const { api } = await openActive(ready)
    let answer: (value: MissionCompletionVo) => void = () => {}
    vi.mocked(api.completeMission).mockReturnValue(new Promise((resolve) => (answer = resolve)))

    await click("完成")
    await wait(450)
    expect(screen.getByRole("status", { name: "等待中" })).toBeInTheDocument()
    await click("完成")
    expect(api.completeMission).toHaveBeenCalledTimes(1)

    answer(completion())
    await wait(1000)
    expect(spoken()).toContain("完成委託")
  })
})

// 規格 missions-screen「Stable full on completion」
describe("a full stable", () => {
  const gift = regular("mission-1", 30, {
    title: "牧場的謝禮",
    ready: true,
    rewards: { ...makeMission().rewards, pet: { monsterId: "m", name: "草原飛兔", level: 5 } },
  })
  const completeWithFullStable = async () => {
    const api = createMissionsApi(makeMissionBoard({ active: [gift] }))
    vi.mocked(api.completeMission).mockRejectedValue(new ApiError(409, ["PETS_FULL"]))
    const rendered = await renderPanel({ api })
    await pressCard()
    await click("完成")
    return rendered
  }

  test("not now keeps the page", async () => {
    const { onOpenStable } = await completeWithFullStable()
    expect(spoken("alert")).toBe("獸欄已滿獸欄已經住滿了，\n新夥伴沒地方住呢……")

    await pressBackground()
    expect(allShown("button").map(({ textContent }) => textContent)).toEqual(["去獸欄", "先不要"])

    await click("先不要")
    expect(shown("region", "牧場的謝禮")).toBeInTheDocument()
    expect(shown("button", "完成")).toBeEnabled()
    expect(onOpenStable).not.toHaveBeenCalled()
  })

  test("going to the stable", async () => {
    const { onOpenStable } = await completeWithFullStable()

    await click("去獸欄")

    expect(onOpenStable).toHaveBeenCalledTimes(1)
  })

  test("coming back shows the panel without a greeting", async () => {
    await renderMissions({ board: makeMissionBoard({ active: [gift] }), greets: false })

    expect(allShown("status")).toHaveLength(0)
    expect(within(cards()[0]).getByText("牧場的謝禮")).toBeInTheDocument()
  })
})

// 規格 missions-screen「Where objectives come from」
describe("where objectives come from", () => {
  const place = (placeId: number, placeName: string) => ({ placeId, placeName })
  const openOnly = async (overrides: Partial<Mission>) => {
    const only = regular("mission-1", 1, { title: "採集", kills: [], ...overrides })
    const rendered = await renderPanel({ board: makeMissionBoard({ active: [only] }) })
    await pressCard()
    return rendered
  }
  const sourceGroup = () => shown("group", /的取得方式$/)

  // 「An item nobody gives」
  test("an item without a source says so", async () => {
    await openOnly({ deliver: [makeDeliver("曲柳枝", 1)] })

    expect(sourceGroup()).toHaveTextContent("目前沒有取得方式")
    expect(within(sourceGroup()).queryAllByRole("button")).toHaveLength(0)
  })

  // 「Egg places of a pet objective」
  test("a pet lists the places of its eggs", async () => {
    const eggPlaces = [place(1, "中央平原"), place(2, "迷霧森林")]
    const { onOpenSource } = await openOnly({
      deliverPet: { ...makePet(false), eggPlaces },
    })
    expect(sourceGroup()).toHaveTextContent(/^寵物蛋中央平原迷霧森林$/)

    await click("迷霧森林")

    expect(onOpenSource).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({ kind: "place", placeId: 2 }),
    )
  })

  // 「Sources of a delivery item」
  test("an item lists its drops and its shop", async () => {
    const sources = {
      ...noSources,
      drops: [{ ...place(3, "黑暗沼澤"), areaId: "a", subPlace: null, recommendedMinimum: 12 }],
      shop: { level: 2, price: 1200 },
    }
    await openOnly({ deliver: [{ ...makeDeliver("曲柳枝", 1), sources }] })

    expect(sourceGroup()).toHaveTextContent(/掉落黑暗沼澤 Lv 12商店Lv 21,200 金錢/)
  })
})
