import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react"
import { afterEach, beforeEach, expect, test, vi } from "vitest"
import type { ApiClient } from "../../api/client"
import { BuffVo } from "../../game/buffs"
import { InnVo } from "../../game/inn"
import { BuffTickMilliseconds, PollIntervalMilliseconds } from "../../motion/timings"
import { MissionAttention } from "../../game/missionAttention"
import type { MissionBoardVo } from "../../game/missions"
import { makeCharacter, makeMission, makeMissionBoard } from "../../test/fixtures"
import { StageContext } from "../stage/stageContext"
import { TownScreen, type TownApi } from "./TownScreen"
import roomBadgesPlaceholder from "../../assets/placeholders/room-badges.svg"
import { pressBack } from "../../test/deviceBack"

const character = makeCharacter({
  name: "收尾者",
  jobId: "job-7",
  jobName: "術士",
  sex: 2,
  level: 6,
  healthPoints: 317,
  manaPoints: 88,
  money: 12345,
  stats: { ...makeCharacter().stats, maxHealthPoints: 600, maxManaPoints: 106 },
})

const createApi = (): TownApi & Pick<ApiClient, "advance"> => ({
  getBuffs: vi.fn().mockResolvedValue([]),
  getInn: vi.fn().mockResolvedValue({ rooms: [], lodging: null, restFee: 0 }),
  getMissions: vi.fn().mockResolvedValue(makeMissionBoard()),
  advance: vi.fn(),
})

const renderTown = ({
  scale = 1,
  api = createApi(),
  onOpen = vi.fn(),
  initialSegment = 0 as 0 | 1 | 2,
  missionAttention = new MissionAttention(),
} = {}) => {
  const view = render(
    <StageContext value={{ height: 624, scale }}>
      <TownScreen
        api={api}
        character={character}
        onOpen={onOpen}
        initialSegment={initialSegment}
        missionAttention={missionAttention}
      />
    </StageContext>,
  )
  return { api, onOpen, unmount: view.unmount, container: view.container }
}

const world = () => screen.getByTestId("town-world")
const segmentOf = () => world().dataset.segment

const swipe = (target: Element, fromX: number, toX: number, deltaY = 0) => {
  fireEvent.pointerDown(target, { clientX: fromX, clientY: 300 })
  fireEvent.pointerUp(target, { clientX: toX, clientY: 300 + deltaY })
}

beforeEach(() => {
  vi.useFakeTimers()
  vi.setSystemTime(new Date("2026-11-12T08:00:00Z"))
})

afterEach(() => {
  vi.useRealTimers()
})

// 佔位圖沒有量過的身體中心，載入失敗時要回到框裡置中
test("TownScreen_WhenThePortraitFailsToLoad_CentersThePlaceholder", () => {
  const { container } = renderTown()
  const hero = container.querySelector<HTMLElement>(".town-hero")!
  expect(hero.style.left).not.toBe("")

  fireEvent.error(within(hero).getByRole("img"))

  expect(within(hero).getByRole("img")).toHaveAttribute("data-placeholder")
  expect(hero.style.left).toBe("")
  expect(hero.style.justifyContent).toBe("")
})

// 規格 Status shows the entered character
test("TownScreen_ShowsTheGateWithTheEnteredCharacter", () => {
  renderTown()

  const status = screen.getByRole("region", { name: "角色狀態" })
  expect(within(status).getByText("收尾者")).toBeInTheDocument()
  expect(within(status).getByText("術士")).toBeInTheDocument()
  expect(within(status).getByText("Lv 6")).toBeInTheDocument()
  expect(within(status).getByRole("progressbar", { name: "HP" })).toHaveStyle({ width: "53%" })
  expect(within(status).getByRole("progressbar", { name: "SP" })).toHaveStyle({ width: "83%" })
  expect(screen.getByText("12,345")).toBeInTheDocument()
  expect(segmentOf()).toBe("0")
  expect(screen.getByRole("button", { name: "角色 Lv 6" })).toBeInTheDocument()
  expect(screen.getByRole("button", { name: "背包" })).toHaveTextContent(/^背包$/)
  expect(screen.getByRole("button", { name: "同伴" })).toHaveTextContent(/^同伴$/)
})

test("TownScreen_SignMovesToTheMarket", () => {
  renderTown()

  fireEvent.click(screen.getByRole("button", { name: "市集" }))

  expect(segmentOf()).toBe("1")
  // 624 高時市集平移 412
  expect(world()).toHaveStyle({ transform: "translateX(-412px)" })
  expect(screen.getByRole("button", { name: "旅館" })).toBeInTheDocument()
})

// 規格 Swipe moves one segment；位移以舞台 px 計
test("TownScreen_SwipeLeftMovesOneSegment", () => {
  renderTown({ scale: 2 })

  swipe(world(), 300, 240)
  expect(segmentOf()).toBe("0")

  swipe(world(), 300, 200)
  expect(segmentOf()).toBe("1")

  swipe(world(), 300, 200)
  swipe(world(), 300, 200)
  expect(segmentOf()).toBe("2")

  swipe(world(), 200, 300)
  expect(segmentOf()).toBe("1")
})

// 規格 Sign click after a swipe is ignored
test("TownScreen_ClickRightAfterSwipeIsIgnored", () => {
  renderTown()
  fireEvent.click(screen.getByRole("button", { name: "市集" }))
  const toGate = screen.getByRole("button", { name: "城門口" })

  swipe(toGate, 300, 240)
  fireEvent.click(toGate)

  expect(segmentOf()).toBe("2")

  act(() => vi.advanceTimersByTime(300))
  fireEvent.click(screen.getByRole("button", { name: "市集" }))
  expect(segmentOf()).toBe("1")
})

// 規格 Other segments' signs are inactive
test("TownScreen_OtherSegmentsSignsAreInactive", () => {
  const { onOpen } = renderTown()

  expect(screen.queryByRole("button", { name: "旅館" })).not.toBeInTheDocument()
  fireEvent.click(screen.getByText("旅館"))
  expect(onOpen).not.toHaveBeenCalled()

  fireEvent.click(screen.getByRole("button", { name: "市集" }))
  expect(screen.queryByRole("button", { name: "角色 Lv 6" })).not.toBeInTheDocument()
  fireEvent.click(screen.getByText("角色"))
  expect(onOpen).not.toHaveBeenCalled()
})

test("TownScreen_FacilitySignsReportTheirFacility", () => {
  const { onOpen } = renderTown()

  fireEvent.click(screen.getByRole("button", { name: "出發 中央平原" }))
  fireEvent.click(screen.getByRole("button", { name: "市集" }))
  fireEvent.click(screen.getByRole("button", { name: "旅館" }))
  fireEvent.click(screen.getByRole("button", { name: "公會前" }))
  fireEvent.click(screen.getByRole("button", { name: "任務板" }))

  expect(onOpen.mock.calls.map(([facility]) => facility)).toEqual(["adventure", "inn", "missions"])
})

// 規格 Town panorama segments「The forge sign belongs to the market」
test("forge sign belongs to the market", () => {
  const { onOpen } = renderTown()

  fireEvent.click(screen.getByRole("button", { name: "市集" }))
  fireEvent.click(screen.getByRole("button", { name: "公會前" }))
  expect(screen.queryByRole("button", { name: "鐵舖" })).not.toBeInTheDocument()
  fireEvent.click(screen.getByText("鐵舖"))
  expect(onOpen).not.toHaveBeenCalled()
  expect(screen.getByRole("button", { name: "勳章所" })).toBeInTheDocument()
  expect(screen.getByRole("button", { name: "任務板" })).toBeInTheDocument()

  fireEvent.click(screen.getByRole("button", { name: "市集" }))
  fireEvent.click(screen.getByRole("button", { name: "鐵舖" }))
  expect(onOpen.mock.calls.map(([facility]) => facility)).toEqual(["forge"])
})

// 規格 rebirth-screen「Open the temple」「Sign is inactive on other segments」
test("opens the temple from the guild square", () => {
  const { onOpen } = renderTown()

  fireEvent.click(screen.getByRole("button", { name: "市集" }))
  expect(screen.queryByRole("button", { name: "神殿" })).not.toBeInTheDocument()
  fireEvent.click(screen.getByRole("button", { name: "公會前" }))
  const sign = screen.getByRole("button", { name: "神殿" })
  expect(sign).toHaveTextContent("神殿轉職・轉生")
  fireEvent.click(sign)

  expect(onOpen.mock.calls.map(([facility]) => facility)).toEqual(["temple"])
})

// 從旅館回來停在市集
test("TownScreen_StartsAtTheGivenSegment", () => {
  renderTown({ initialSegment: 1 })

  expect(segmentOf()).toBe("1")
})

// 規格 Portrait key
test("TownScreen_PortraitUsesJobAndSex", () => {
  renderTown()

  expect(screen.getByRole("img", { name: "收尾者（術士）" })).toHaveAttribute(
    "data-asset",
    "portraits/job-7-female",
  )
})

// 規格 Idling in the town
test("TownScreen_MakesNoAdventureRequests", async () => {
  const { api } = renderTown()

  await act(async () => {
    await vi.advanceTimersByTimeAsync(PollIntervalMilliseconds * 5)
  })

  expect(api.advance).not.toHaveBeenCalled()
})

const readyBoard = makeMissionBoard({ active: [makeMission({ ready: true })] })
const quietBoard = makeMissionBoard({ active: [makeMission({ ready: false })] })

// 規格 Mission board sign shows a dot：城鎮顯示出來讀一次任務板，停留期間不重送
test("TownScreen_ReadsTheMissionBoardOncePerShowing", async () => {
  const { api } = renderTown()

  await act(async () => {
    await vi.advanceTimersByTimeAsync(PollIntervalMilliseconds * 5)
  })

  expect(api.getMissions).toHaveBeenCalledTimes(1)
})

// 前一次顯示時送出、晚回來的結果不蓋掉這次的
test("TownScreen_IgnoresAMissionReadFromAnEarlierShowing", async () => {
  const missionAttention = new MissionAttention()
  let resolveEarlier: (board: MissionBoardVo) => void = () => {}
  let resolveLater: (board: MissionBoardVo) => void = () => {}
  const api = createApi()
  vi.mocked(api.getMissions)
    .mockReturnValueOnce(new Promise((resolve) => (resolveEarlier = resolve)))
    .mockReturnValueOnce(new Promise((resolve) => (resolveLater = resolve)))

  renderTown({ api, missionAttention }).unmount()
  renderTown({ api, missionAttention })
  await act(async () => {
    resolveLater(readyBoard)
    await vi.advanceTimersByTimeAsync(0)
    resolveEarlier(quietBoard)
    await vi.advanceTimersByTimeAsync(0)
  })

  expect(missionAttention.shown).toBe(true)
})

// 規格 The read fails：不顯示錯誤，保存的結果也一併視為沒有
test("TownScreen_MissionReadFailureShowsNoError", async () => {
  const missionAttention = new MissionAttention()
  missionAttention.read(readyBoard)
  const api = createApi()
  vi.mocked(api.getMissions).mockRejectedValue(new Error("boom"))

  renderTown({ api, missionAttention })
  await act(async () => {
    await vi.advanceTimersByTimeAsync(0)
  })

  expect(missionAttention.shown).toBe(false)
  expect(screen.queryByRole("alert")).not.toBeInTheDocument()
})

const missionDots = () => document.querySelectorAll(".town-mission-dot")

const showGuildWith = async (board: MissionBoardVo) => {
  const api = createApi()
  vi.mocked(api.getMissions).mockResolvedValue(board)
  renderTown({ api, initialSegment: 2 })
  await act(async () => {
    await vi.advanceTimersByTimeAsync(0)
  })
}

// 規格 A mission is ready to complete／A daily mission can be accepted／Hands are full／Nothing to do
test.each([
  ["ready", makeMissionBoard({ active: [makeMission({ ready: true })] }), true],
  [
    "daily with room",
    makeMissionBoard({
      available: [makeMission({ id: "daily", daily: true })],
      active: [makeMission({ id: "a" }), makeMission({ id: "b" })],
      activeLimit: 3,
    }),
    true,
  ],
  [
    "hands full",
    makeMissionBoard({
      available: [makeMission({ id: "daily", daily: true })],
      active: [makeMission({ id: "a" }), makeMission({ id: "b" }), makeMission({ id: "c" })],
      activeLimit: 3,
    }),
    false,
  ],
  [
    "nothing to do",
    makeMissionBoard({
      available: [makeMission({ id: "regular", daily: false })],
      active: [makeMission({ id: "a", ready: false })],
    }),
    false,
  ],
])("TownScreen_MissionDot_%s", async (_case, board, shown) => {
  await showGuildWith(board)

  expect(
    screen.getByRole("button", { name: shown ? "任務板，有委託要處理" : "任務板" }),
  ).toBeInTheDocument()
  expect(missionDots()).toHaveLength(shown ? 1 : 0)
})

// 第一次讀取中不亮；之後的讀取中沿用上一次的結果
test("TownScreen_MissionDotWhileReading", () => {
  const api = createApi()
  vi.mocked(api.getMissions).mockReturnValue(new Promise(() => {}))
  renderTown({ api, initialSegment: 2 })
  expect(missionDots()).toHaveLength(0)
  cleanup()

  const missionAttention = new MissionAttention()
  missionAttention.read(readyBoard)
  renderTown({ api, initialSegment: 2, missionAttention })
  expect(screen.getByRole("button", { name: "任務板，有委託要處理" })).toBeInTheDocument()
  expect(missionDots()).toHaveLength(1)
})

// 規格 The read fails：上次亮著也一併熄掉
test("TownScreen_MissionDotGoesOutWhenTheReadFails", async () => {
  const missionAttention = new MissionAttention()
  missionAttention.read(readyBoard)
  const api = createApi()
  vi.mocked(api.getMissions).mockRejectedValue(new Error("boom"))

  renderTown({ api, initialSegment: 2, missionAttention })
  await act(async () => {
    await vi.advanceTimersByTimeAsync(0)
  })

  expect(screen.getByRole("button", { name: "任務板" })).toBeInTheDocument()
  expect(missionDots()).toHaveLength(0)
})

const at = (seconds: number) => new Date(Date.parse("2026-11-12T08:00:00Z") + seconds * 1000)

const attackElixir = BuffVo.create({
  kind: "Attack",
  multiplier: 1.05,
  startsAt: at(-1200),
  endsAt: at(6000),
  itemId: "item-2257",
  itemName: "神力秘藥LV1",
})
const legacyDefense = BuffVo.create({
  kind: "Defense",
  multiplier: 1.05,
  startsAt: at(-6900),
  endsAt: at(300),
  itemId: null,
  itemName: null,
})
const loft = {
  id: "apprentice-loft",
  name: "學徒閣樓",
  kind: "Experience" as const,
  multiplier: 1.1,
  seconds: 28800,
  price: 100,
}
const innWithLodging = InnVo.create({
  rooms: [loft],
  lodging: { roomId: "apprentice-loft", startsAt: at(-3600), endsAt: at(25200) },
  restFee: 0,
})

const bonusApi = (buffs: BuffVo[] = [attackElixir, legacyDefense]) => {
  const api = createApi()
  vi.mocked(api.getBuffs).mockResolvedValue(buffs)
  vi.mocked(api.getInn).mockResolvedValue(innWithLodging)
  return api
}

const flush = () =>
  act(async () => {
    await vi.advanceTimersByTimeAsync(0)
  })

const badges = () =>
  within(screen.getByRole("list", { name: "加成" }))
    .getAllByRole("button")
    .map((badge) => badge.getAttribute("aria-label"))

test("TownScreen_BonusRowShowsLodgingThenElixirs", async () => {
  renderTown({ api: bonusApi() })
  await flush()

  expect(badges()).toEqual([
    "學徒閣樓，剩 07:00",
    "神力秘藥LV1，剩 01:40",
    "物理護甲 ×1.05，剩 05:00",
  ])
})

const lodgingBadge = () =>
  screen.getByRole("button", { name: /^鬥士通鋪|^後花園/ }).querySelector("img")!

// 規格 town-screen：Lodging badge for a booked room
test("TownScreen_LodgingBadgeUsesTheRoomBadgeImage", async () => {
  const api = bonusApi([])
  const bunk = { ...loft, id: "fighters-bunk", name: "鬥士通鋪", kind: "Attack" as const }
  vi.mocked(api.getInn).mockResolvedValue(
    InnVo.create({
      ...innWithLodging,
      rooms: [bunk],
      lodging: { ...innWithLodging.lodging!, roomId: "fighters-bunk" },
    }),
  )
  renderTown({ api })
  await flush()

  expect(lodgingBadge()).toHaveAttribute("data-asset", "room-badges/fighters-bunk")
  expect(lodgingBadge().getAttribute("src")).toContain("room-badges/fighters-bunk.")
})

// 規格 town-screen：Lodging badge without an image——清單沒有這間的徽章時用房型徽章佔位圖
test("TownScreen_LodgingBadgeFallsBackToThePlaceholder", async () => {
  const api = bonusApi([])
  const garden = { ...loft, id: "garden-room", name: "後花園" }
  vi.mocked(api.getInn).mockResolvedValue(
    InnVo.create({
      ...innWithLodging,
      rooms: [garden],
      lodging: { ...innWithLodging.lodging!, roomId: "garden-room" },
    }),
  )
  renderTown({ api })
  await flush()

  expect(lodgingBadge()).toHaveAttribute("src", roomBadgesPlaceholder)
})

test("TownScreen_BonusListOpensAndClosesOnOutsideClick", async () => {
  renderTown({ api: bonusApi() })
  await flush()

  fireEvent.click(screen.getByRole("button", { name: "神力秘藥LV1，剩 01:40" }))
  const list = screen.getByRole("dialog", { name: "生效中的加成" })
  expect(within(list).getByText("住宿 1・密藥 2")).toBeInTheDocument()
  expect(within(list).getByText("神力秘藥LV1")).toBeInTheDocument()
  expect(within(list).getByText("物理傷害 ×1.05")).toBeInTheDocument()
  // 舊資料：名稱就是「種類 ×倍率」，沒有第二行
  expect(within(list).getAllByText("物理護甲 ×1.05")).toHaveLength(1)

  fireEvent.click(screen.getByRole("button", { name: "關閉" }))
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument()
})

test("TownScreen_ChangingSegmentClosesTheBonusList", async () => {
  renderTown({ api: bonusApi() })
  await flush()

  fireEvent.click(screen.getByRole("button", { name: "神力秘藥LV1，剩 01:40" }))
  fireEvent.click(screen.getByRole("button", { name: "市集" }))

  expect(screen.queryByRole("dialog")).not.toBeInTheDocument()
})

// 規格 town-screen：Remaining time text——不到 1 小時每秒倒數
test("TownScreen_CountsSecondsUnderAnHour", async () => {
  renderTown({ api: bonusApi() })
  await flush()

  expect(screen.getByRole("button", { name: "物理護甲 ×1.05，剩 05:00" })).toBeInTheDocument()
  await act(async () => {
    await vi.advanceTimersByTimeAsync(1000)
  })

  expect(screen.getByRole("button", { name: "物理護甲 ×1.05，剩 04:59" })).toBeInTheDocument()
})

// review 補修：剛入住、本機時鐘比伺服器慢 90 秒時，圓章跟旅館一樣顯示 08:00
test("TownScreen_JustBookedLodgingMatchesTheInn", async () => {
  const api = bonusApi([])
  vi.mocked(api.getInn).mockResolvedValue(
    InnVo.create({
      rooms: [loft],
      lodging: { roomId: "apprentice-loft", startsAt: at(90), endsAt: at(90 + 28_800) },
      restFee: 0,
    }),
  )
  renderTown({ api })
  await flush()

  expect(badges()).toEqual(["學徒閣樓，剩 08:00"])
})

test("TownScreen_EndingSoonBadgeIsMarked", async () => {
  renderTown({ api: bonusApi() })
  await flush()

  expect(screen.getByRole("button", { name: "物理護甲 ×1.05，剩 05:00" })).toHaveAttribute(
    "data-ending-soon",
    "true",
  )
  expect(screen.getByRole("button", { name: "神力秘藥LV1，剩 01:40" })).toHaveAttribute(
    "data-ending-soon",
    "false",
  )
})

// 規格 A bonus runs out in the town
test("TownScreen_ExpiredBonusTriggersOneRefresh", async () => {
  const api = bonusApi()
  renderTown({ api })
  await flush()
  vi.mocked(api.getBuffs).mockResolvedValue([attackElixir])

  await act(async () => {
    await vi.advanceTimersByTimeAsync(BuffTickMilliseconds * 11)
  })

  expect(api.getBuffs).toHaveBeenCalledTimes(2)
  expect(api.getInn).toHaveBeenCalledTimes(2)
  expect(screen.queryByRole("button", { name: /物理護甲/ })).not.toBeInTheDocument()
})

test("TownScreen_BonusRowHiddenWhenLoadingFails", async () => {
  const api = bonusApi()
  vi.mocked(api.getBuffs).mockRejectedValue(new Error("boom"))
  renderTown({ api })
  await flush()

  expect(screen.queryByRole("list", { name: "加成" })).not.toBeInTheDocument()
  expect(screen.queryByRole("alert")).not.toBeInTheDocument()
})

// 規格 device-back-key：加成清單蓋在城鎮上，返回鍵先收清單；清單收著時城鎮沒有上一步
test("TownScreen_DeviceBack_ClosesTheBonusListAndThenDoesNothing", async () => {
  renderTown({ api: bonusApi() })
  await flush()
  fireEvent.click(screen.getByRole("button", { name: "神力秘藥LV1，剩 01:40" }))

  expect(pressBack()).toBe("done")

  expect(screen.queryByRole("dialog")).not.toBeInTheDocument()
  expect(pressBack()).toBe("none")
})
