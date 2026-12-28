import { act, fireEvent, render, screen, within } from "@testing-library/react"
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest"
import type { BattleSimulationVo } from "../../game/battleSimulation"
import { SimulationActionMilliseconds, SimulationExpandMilliseconds } from "../../motion/timings"
import { pressBack } from "../../test/deviceBack"
import { makeRatings, makeSide, makeSimulation, makeStatus, round } from "../../test/simulation"
import { AdventureMap } from "../adventure/AdventureMap"
import {
  attack,
  createAdventureApi,
  heroSkill,
  hunter,
  skillOverview,
  world,
} from "../adventure/testing"
import { StageFrame } from "../stage/StageFrame"

const originalSize = { width: window.innerWidth, height: window.innerHeight }

const openWindow = (width: number, height: number) => {
  Object.defineProperty(window, "innerWidth", { configurable: true, value: width })
  Object.defineProperty(window, "innerHeight", { configurable: true, value: height })
}

beforeEach(() => {
  vi.useFakeTimers()
  window.history.replaceState(null, "", "/?debug")
  openWindow(390, 780)
})

afterEach(() => {
  vi.restoreAllMocks()
  vi.useRealTimers()
  window.history.replaceState(null, "", "/")
  openWindow(originalSize.width, originalSize.height)
})

const wait = (milliseconds = 0) =>
  act(async () => {
    await vi.advanceTimersByTimeAsync(milliseconds)
  })

// 每回合一下普攻，怪物的 HP 每次少 1；遭遇加上 count − 1 下
const fightOf = (count: number) =>
  makeSimulation(
    Array.from({ length: count - 1 }, (_, index) => {
      const healthPoints = 120 - (index + 1)
      return [
        [round(index + 1, { atSeconds: index + 1 }), {}] as const,
        [
          attack({ atSeconds: index + 1, damage: 1, targetHealthPointsAfter: healthPoints }),
          { monster: { healthPoints } },
        ] as const,
      ]
    }).flat(),
  )

const reduction = (skillId: string, skillName: string) =>
  heroSkill({
    skillId,
    skillName,
    triggered: true,
    cooldownReductions: [{ slot: 1, skillId: "skill-1", rounds: 1 }],
  })

const openMap = async (simulateBattle: () => Promise<BattleSimulationVo>) => {
  const api = createAdventureApi({
    getWorld: vi.fn().mockResolvedValue(world()),
    getSkills: vi.fn().mockResolvedValue(skillOverview),
    simulateBattle: vi.fn(simulateBattle),
  })
  render(
    <StageFrame>
      <AdventureMap
        api={api}
        character={hunter}
        backLabel="冒險"
        arrival={{ placeId: 1, subPlace: 1 }}
        onClose={vi.fn()}
        onMoved={vi.fn()}
        onBattleRestarted={vi.fn()}
        onAreaStarsChange={vi.fn()}
        onAdventureSettled={vi.fn()}
      />
    </StageFrame>,
  )
  await wait()
  return api
}

const openSimulation = async (simulation: BattleSimulationVo) => {
  const api = await openMap(() => Promise.resolve(simulation))
  await press("模擬對史萊姆的戰鬥")
  return api
}

const press = async (name: string | RegExp) => {
  fireEvent.click(screen.getByRole("button", { name }))
  await wait()
}

const log = () => within(screen.getByRole("group", { name: "紀錄" }))
const listed = () => log().queryAllByRole("button")
const currentRow = () => listed().findIndex((row) => row.getAttribute("aria-current") === "step")
const position = () => screen.getByRole("group", { name: "目前的動作" }).textContent
const isOnScreen = () => screen.queryByRole("region", { name: "模擬戰鬥" }) !== null

describe("the entry on the map", () => {
  // 規格 Debug mode shows the button
  test("posts a simulation of the pressed monster for the place shown", async () => {
    const api = await openMap(() => new Promise(() => {}))

    expect(screen.getAllByRole("button", { name: /^模擬對/ })).toHaveLength(2)
    await press("模擬對毒蜂的戰鬥")

    expect(api.simulateBattle).toHaveBeenCalledExactlyOnceWith({
      placeId: 1,
      subPlace: 1,
      monsterId: "monster-毒蜂",
    })
    expect(api.moveTo).not.toHaveBeenCalled()
    expect(isOnScreen()).toBe(true)
    expect(screen.getByRole("status", { name: "讀取中" })).toBeInTheDocument()
  })

  // 規格 No button without debug mode
  test("is not there without debug mode", async () => {
    window.history.replaceState(null, "", "/")

    await openMap(() => new Promise(() => {}))

    expect(screen.getByText("史萊姆")).toBeInTheDocument()
    expect(screen.queryByRole("button", { name: /模擬/ })).not.toBeInTheDocument()
  })
})

describe("the simulation", () => {
  // 規格 The fight plays by itself and stops on a pressed row
  test("plays by itself and stops on a pressed row", async () => {
    await openSimulation(fightOf(28))

    expect(position()).toBe("開始1 / 28")
    await wait(SimulationActionMilliseconds)
    expect(position()).toBe("第 1 回合2 / 28")
    for (let step = 0; step < 18; step += 1) await wait(SimulationActionMilliseconds)
    expect(position()).toBe("第 19 回合20 / 28")

    fireEvent.click(listed()[11])
    await wait(SimulationActionMilliseconds * 3)

    expect(currentRow()).toBe(11)
    expect(position()).toBe("第 11 回合12 / 28")
    expect(screen.getByRole("button", { name: "播放" })).toBeInTheDocument()
    const monster = within(screen.getByRole("group", { name: "史萊姆" }))
    expect(monster.getByText("109 / 120")).toBeInTheDocument()
  })

  // 規格的播放：連打比一個動作的停留還久時，等最後一下播完才換
  test("plays every hit of a long action before moving on", async () => {
    await openSimulation(
      makeSimulation([
        heroSkill({ skillId: "skill-1", atSeconds: 1 }),
        ...[1, 2, 3, 4, 5].map((number) =>
          attack({ atSeconds: 1.4 + number / 10, skillId: "skill-1", damage: 10 + number }),
        ),
        attack({ atSeconds: 2.5, attacker: "Monster" }),
      ]),
    )
    await wait(SimulationActionMilliseconds)

    await wait(900)

    expect(position()).toBe("開始2 / 3")
    const numbers = [...document.querySelectorAll(".adventure-damage-line")]
    expect(numbers.map(({ textContent }) => textContent)).toContain("15")
    await wait(SimulationActionMilliseconds)
    expect(position()).toBe("開始3 / 3")
  })

  test("offers to start over once the last action has played", async () => {
    await openSimulation(fightOf(2))
    await wait(SimulationActionMilliseconds)
    await wait(SimulationActionMilliseconds)
    expect(screen.getByRole("button", { name: "下一個動作" })).toBeDisabled()

    await press("從頭播放")

    expect(position()).toBe("開始1 / 2")
    expect(screen.getByRole("button", { name: "暫停" })).toBeInTheDocument()
  })

  test("steps one action at a time", async () => {
    await openSimulation(fightOf(5))

    await press("下一個動作")
    await press("下一個動作")
    await press("上一個動作")
    await wait(SimulationActionMilliseconds * 3)

    expect(position()).toBe("第 1 回合2 / 5")
  })

  test("folds the log back when a row is pressed", async () => {
    await openSimulation(fightOf(5))

    await press("展開紀錄")
    expect(screen.getByRole("button", { name: "收起紀錄" })).toBeInTheDocument()
    fireEvent.click(listed()[2])
    await wait()

    expect(screen.getByRole("button", { name: "展開紀錄" })).toBeInTheDocument()
  })

  // 收起來之後看得到的範圍變小：按的那一列在展開時看得到，收完要再捲進來
  test("keeps the pressed row in view after the log has folded back", async () => {
    await openSimulation(fightOf(5))
    await press("展開紀錄")
    const list = screen.getByRole("group", { name: "紀錄" })
    let viewHeight = 600
    const box = (top: number, height: number) => DOMRect.fromRect({ y: top, height })
    vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (
      this: HTMLElement,
    ) {
      return this === list ? box(0, viewHeight) : box(400 - list.scrollTop, 40)
    })
    vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockImplementation(function (
      this: HTMLElement,
    ) {
      return this === list ? viewHeight : 40
    })
    vi.spyOn(list, "clientHeight", "get").mockImplementation(() => viewHeight)
    list.scrollTop = 0

    fireEvent.click(listed()[2])
    await wait()
    expect(list.scrollTop).toBe(0)
    viewHeight = 200
    await wait(SimulationExpandMilliseconds)

    expect(list.scrollTop).toBe(320)
  })

  test("stops following the current row once the player scrolls", async () => {
    await openSimulation(fightOf(5))
    expect(screen.queryByRole("button", { name: "回到目前" })).not.toBeInTheDocument()

    fireEvent.wheel(screen.getByRole("group", { name: "紀錄" }))
    await press("回到目前")

    expect(screen.queryByRole("button", { name: "回到目前" })).not.toBeInTheDocument()
  })

  // 規格 Filtering by a passive skill
  test("filters the log by the pressed skill slot", async () => {
    await openSimulation(
      makeSimulation(
        [1, 2, 3].flatMap((number) => [
          round(number, { atSeconds: number }),
          attack({ atSeconds: number }),
          { ...reduction("skill-9", "正義火雷"), atSeconds: number },
          attack({ atSeconds: number + 0.5, attacker: "Monster" }),
        ]),
      ),
    )
    expect(listed()).toHaveLength(7)

    await press("正義火雷")
    expect(listed()).toHaveLength(3)
    expect(screen.getByText("3 次")).toBeInTheDocument()

    await press("破滅一擊")
    expect(listed()).toHaveLength(0)
    expect(screen.getByText("這場沒有紀錄")).toBeInTheDocument()

    await press("全部紀錄")
    expect(listed()).toHaveLength(7)
  })

  // 規格 Fighting again keeps the monster
  test("fights the same monster again", async () => {
    const api = await openSimulation(fightOf(3))
    vi.mocked(api.simulateBattle).mockResolvedValue(makeSimulation([], { monster: { level: 16 } }))

    await press("再打一場")

    expect(api.simulateBattle).toHaveBeenCalledTimes(2)
    expect(vi.mocked(api.simulateBattle).mock.calls[1]).toEqual(
      vi.mocked(api.simulateBattle).mock.calls[0],
    )
    expect(listed()[0]).toHaveTextContent("遇到 史萊姆（Lv 16）")
    expect(position()).toBe("開始1 / 1")
  })

  // 規格 Back returns to the same detail
  test.each([
    ["地圖", () => press("地圖")],
    ["the device's back key", () => Promise.resolve(void pressBack())],
  ])("goes back to the same detail by %s", async (_, goBack) => {
    await openSimulation(fightOf(3))

    await goBack()

    expect(isOnScreen()).toBe(false)
    const place = within(screen.getByRole("region", { name: "地點" }))
    expect(place.getByRole("button", { name: /香茅綠地/ })).toHaveAttribute("aria-pressed", "true")
  })
})

// 規格 A failed request is spoken
describe("a failed request", () => {
  const fail = () => openMap(() => Promise.reject(new TypeError("offline")))

  test("is spoken by the player's character", async () => {
    const api = await fail()
    await press("模擬對史萊姆的戰鬥")

    expect(screen.getByText("這一場沒打成……")).toBeInTheDocument()
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument()
    expect(screen.queryByRole("complementary")).not.toBeInTheDocument()

    vi.mocked(api.simulateBattle).mockResolvedValue(fightOf(3))
    await press("再試一次")
    expect(position()).toBe("開始1 / 3")
  })

  test("goes back to the map", async () => {
    await fail()
    await press("模擬對史萊姆的戰鬥")

    await press("返回")

    expect(isOnScreen()).toBe(false)
  })
})

describe("beside the stage", () => {
  const lowered = () =>
    makeSimulation([
      round(1),
      [
        heroSkill({ skillId: "skill-2", skillName: "破滅一擊" }),
        {
          monster: makeSide({
            ratings: makeRatings({ physicalArmor: 51 }),
            statuses: [makeStatus({ skillId: "skill-2", skillName: "破滅一擊", added: true })],
          }),
        },
      ],
    ])

  // 規格 A wide window shows the panels
  test("shows what the current action changed", async () => {
    openWindow(1440, 720)
    await openSimulation(lowered())
    const monster = within(screen.getByRole("complementary", { name: "史萊姆的狀態" }))
    expect(monster.getByText("沒有狀態")).toBeInTheDocument()

    await wait(SimulationActionMilliseconds)

    const armor = monster.getByRole("group", { name: "護甲" })
    expect(armor).toHaveTextContent("護甲645145")
    expect(within(armor).getByText("51")).toHaveAttribute("data-change", "lower")
    expect(monster.getByRole("listitem")).toHaveAttribute("data-added")
    expect(monster.getByRole("listitem")).toHaveTextContent("破滅一擊剩 2 回合物理護甲 −20%")
    expect(screen.getByRole("complementary", { name: "收尾者的狀態" })).toBeInTheDocument()
  })

  // 規格 Window sizes
  test.each([
    [1440, 720, 2],
    [1920, 950, 2],
    [960, 950, 0],
    [844, 390, 0],
    [390, 780, 0],
  ])("in a %i×%i window there are %i panels", async (width, height, count) => {
    openWindow(width, height)

    await openSimulation(lowered())

    expect(screen.queryAllByRole("complementary")).toHaveLength(count)
  })

  // 規格 The simulation's side panels are the only content beside the stage
  test("shows nothing once the simulation is left", async () => {
    openWindow(1440, 720)
    await openSimulation(lowered())
    const beside = screen.getByRole("complementary", { name: "史萊姆的狀態" }).parentElement

    await press("地圖")

    expect(beside).toBeInTheDocument()
    expect(beside).toBeEmptyDOMElement()
  })

  test("shows nothing while the simulation is awaited", async () => {
    openWindow(1440, 720)
    await openMap(() => new Promise(() => {}))
    await press("模擬對史萊姆的戰鬥")

    expect(screen.queryByRole("complementary")).not.toBeInTheDocument()
  })
})
