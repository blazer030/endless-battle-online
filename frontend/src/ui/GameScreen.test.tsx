import { act, fireEvent, render, screen, within } from "@testing-library/react"
import { afterEach, beforeEach, expect, test, vi } from "vitest"
import type { ApiClient } from "../api/client"
import type { CharacterVo } from "../game/character"
import { InnBookVo, InnVo } from "../game/inn"
import { MercenaryHireVo } from "../game/mercenaries"
import { RevealMilliseconds, PollIntervalMilliseconds } from "../motion/timings"
import { makeCharacter, makeMercenaryOverview } from "../test/fixtures"
import { createCompanionsApi } from "./companions/testing"
import { createHonourApi, demoExchanges, shopWith } from "./honour/testing"
import { MissionCompletionVo } from "../game/missions"
import { createMissionsApi, lv150Board, regular } from "./missions/testing"
import { createCharacterApi } from "./character/testing"
import { createBagApi } from "./bag/testing"
import { createShopApi } from "./shop/testing"
import { createForgeApi } from "./forge/testing"
import { forgeRevealOrigin } from "../game/forgeScreen"
import { fitStage } from "./stage/fitStage"
import { GameScreen } from "./GameScreen"

// 舊外殼另有測試；這裡只看停在哪個分頁、回城鎮交回什麼角色
// 每個舊外殼交出的「之後才回來的角色」記在這裡，測試在回城鎮後再送
const lateReports: ((character: CharacterVo) => void)[] = []

// 預載只記下被要了哪些圖；每次呼叫各自等測試放行
const preloads: { urls: readonly string[]; finish: () => void }[] = []
vi.mock("./stage/preloadImages", () => ({
  preloadImages: (urls: readonly string[]) =>
    new Promise<void>((resolve) => preloads.push({ urls, finish: resolve })),
}))

// 鐵舖的帳簿翻書要 WebGL；這裡只看進出，換成起不來的版本
vi.mock("../render/forgeLedgerBook", () => ({ createForgeLedgerBook: async () => null }))

vi.mock("./AdventureScreen", () => ({
  AdventureScreen: ({
    initialCharacter,
    initialTab,
    onReturnToTown,
    onConfirmedCharacter,
  }: {
    initialCharacter: CharacterVo
    initialTab: string
    onReturnToTown: (character: CharacterVo) => void
    onConfirmedCharacter: (character: CharacterVo) => void
  }) => {
    lateReports.push(onConfirmedCharacter)
    return (
      <>
        <p>{`舊外殼：${initialTab}／Lv ${initialCharacter.level}`}</p>
        <button type="button" onClick={() => onReturnToTown({ ...initialCharacter, level: 7 })}>
          回城鎮
        </button>
      </>
    )
  },
}))

const character = makeCharacter({ name: "收尾者", level: 6, money: 1000 })

const loft = {
  id: "apprentice-loft",
  name: "學徒閣樓",
  kind: "Experience" as const,
  multiplier: 1.1,
  seconds: 28_800,
  price: 600,
}

const createApi = () =>
  ({
    ...createCompanionsApi(),
    ...createHonourApi(shopWith()),
    ...createMissionsApi(lv150Board()),
    getBuffs: vi.fn().mockResolvedValue([]),
    getInn: vi.fn().mockResolvedValue(InnVo.create({ rooms: [loft], lodging: null, restFee: 0 })),
    bookInn: vi.fn(),
    updateSettings: vi.fn(),
    getMyCharacter: vi.fn(),
    advance: vi.fn(),
  }) as unknown as ApiClient

const renderGame = (api = createApi()) => {
  render(<GameScreen api={api} initialCharacter={character} onSignOut={vi.fn()} />)
  return api
}

const segmentOf = () => screen.getByTestId("town-world").dataset.segment
const click = (name: string) => fireEvent.click(screen.getByRole("button", { name }))

beforeEach(() => {
  preloads.length = 0
  lateReports.length = 0
  vi.useFakeTimers()
})

afterEach(() => {
  vi.useRealTimers()
})

// 規格 Opening the game with a character／Idling in the town
test("GameScreen_StartsAtTheGateWithoutAdventureRequests", async () => {
  const api = renderGame()

  await act(async () => {
    await vi.advanceTimersByTimeAsync(PollIntervalMilliseconds * 3)
  })

  expect(segmentOf()).toBe("0")
  expect(within(screen.getByRole("region", { name: "角色狀態" })).getByText("收尾者")).toBeVisible()
  expect(api.advance).not.toHaveBeenCalled()
})

// 城鎮的圖先載完，才在背景載旅館與同伴的圖（慢網路時不跟城鎮搶頻寬）
test("GameScreen_PreloadsInnerPagesAfterTheTown", async () => {
  renderGame()
  await act(async () => {
    await vi.advanceTimersByTimeAsync(0)
  })

  expect(preloads).toHaveLength(1)
  expect(preloads[0]!.urls.some((url) => url.includes("panorama-"))).toBe(true)

  preloads[0]!.finish()
  await act(async () => {
    await vi.advanceTimersByTimeAsync(0)
  })

  expect(preloads).toHaveLength(2)
  expect(preloads[1]!.urls.some((url) => url.includes("stall-gate"))).toBe(true)
  expect(preloads[1]!.urls.some((url) => url.includes("medal-case"))).toBe(true)
  // 商店只預載店列表；菜單等店裡的圖打開商店街才載
  expect(preloads[1]!.urls.some((url) => url.includes("keeper-1"))).toBe(true)
  expect(preloads[1]!.urls.some((url) => url.includes("menu-cover"))).toBe(false)
  expect(preloads[1]!.urls.some((url) => url.includes("ledger-refine"))).toBe(true)
})

// 進城：城鎮從舞台正中間圓形展開，底下墊著過場；展開完拿掉過場，城鎮不重新掛載
test("GameScreen_ArrivalRevealsTheTownFromTheCentre", async () => {
  const api = createApi()
  render(
    <GameScreen
      api={api}
      initialCharacter={character}
      onSignOut={vi.fn()}
      arrival={<p>歡迎回來過場</p>}
    />,
  )

  const layer = screen.getByTestId("town-world").closest(".reveal-layer") as HTMLElement | null
  expect(layer).not.toBeNull()
  expect([layer!.style.getPropertyValue("--ox"), layer!.style.getPropertyValue("--oy")]).toEqual([
    "50%",
    "50%",
  ])
  expect(screen.getByText("歡迎回來過場")).toBeInTheDocument()
  const world = screen.getByTestId("town-world")

  await act(async () => {
    await vi.advanceTimersByTimeAsync(RevealMilliseconds)
  })

  expect(screen.queryByText("歡迎回來過場")).not.toBeInTheDocument()
  expect(screen.getByTestId("town-world").closest(".reveal-layer")).toBeNull()
  expect(screen.getByTestId("town-world")).toBe(world)
})

test("GameScreen_WithoutArrivalShowsTheTownDirectly", () => {
  renderGame()

  expect(screen.getByTestId("town-world").closest(".reveal-layer")).toBeNull()
})

// 規格 inn-screen：Inn opens the inn screen
test("GameScreen_InnOpensTheInnScreen", async () => {
  renderGame()

  click("市集")
  click("旅館")
  await act(async () => {
    await vi.advanceTimersByTimeAsync(RevealMilliseconds)
  })

  expect(screen.getByRole("region", { name: "旅館" })).toBeInTheDocument()
  expect(screen.queryByText(/舊外殼/)).not.toBeInTheDocument()
  expect(screen.queryByTestId("town-world")).not.toBeInTheDocument()
})

// 規格 inn-screen：Back returns to the market——入住後按「市集」，城鎮停在市集、金錢是入住後的
test("GameScreen_BackFromTheInnShowsTheMarketWithTheNewMoney", async () => {
  const api = createApi()
  vi.mocked(api.bookInn).mockResolvedValue(
    InnBookVo.create({
      character: { ...character, money: 400 },
      lodging: {
        roomId: "apprentice-loft",
        startsAt: new Date(),
        endsAt: new Date(Date.now() + 28_800_000),
      },
      cost: 600,
    }),
  )
  renderGame(api)
  click("市集")
  click("旅館")
  await act(async () => {
    await vi.advanceTimersByTimeAsync(RevealMilliseconds)
  })

  fireEvent.click(screen.getByRole("button", { name: /^學徒閣樓/ }))
  fireEvent.click(
    within(screen.getByRole("dialog", { name: "入住" })).getByRole("button", { name: "入住" }),
  )
  await act(async () => {
    await vi.advanceTimersByTimeAsync(0)
  })
  click("市集")
  await act(async () => {
    await vi.advanceTimersByTimeAsync(RevealMilliseconds)
  })

  expect(screen.queryByRole("region", { name: "旅館" })).not.toBeInTheDocument()
  expect(segmentOf()).toBe("1")
  expect(screen.getByLabelText("金錢")).toHaveTextContent("400")
})

// 規格 companions-screen：Enter and leave the companions screen——城門口「同伴」展開入口，不呼叫推進
test("GameScreen_CompanionsOpensTheCompanionsScreen", async () => {
  const api = renderGame()

  click("同伴")
  await act(async () => {
    await vi.advanceTimersByTimeAsync(RevealMilliseconds)
  })

  expect(screen.getByRole("button", { name: "獸欄" })).toBeInTheDocument()
  expect(screen.getByRole("button", { name: "傭兵所" })).toBeInTheDocument()
  expect(screen.queryByText(/舊外殼/)).not.toBeInTheDocument()
  expect(screen.queryByTestId("town-world")).not.toBeInTheDocument()
  expect(api.advance).not.toHaveBeenCalled()
})

// 規格 companions-screen：Enter and leave the companions screen——「城門」收回、停在城門口、帶著最新的金錢
test("GameScreen_BackFromCompanionsShowsTheGate", async () => {
  const api = createApi()
  const [grade] = makeMercenaryOverview().catalogue
  vi.mocked(api.getMercenaries).mockResolvedValue(
    makeMercenaryOverview({ catalogue: [{ ...grade!, price: 700 }] }),
  )
  vi.mocked(api.hireMercenary).mockResolvedValue(
    MercenaryHireVo.create({
      mercenaries: makeMercenaryOverview(),
      character: { ...character, money: 300 },
    }),
  )
  renderGame(api)
  click("同伴")
  await act(async () => {
    await vi.advanceTimersByTimeAsync(RevealMilliseconds)
  })

  click("傭兵所")
  await act(async () => {
    await vi.advanceTimersByTimeAsync(0)
  })
  fireEvent.click(screen.getByRole("button", { name: /^F級傭兵/ }))
  fireEvent.click(
    within(screen.getByRole("dialog", { name: "F級傭兵" })).getByRole("button", { name: "僱用" }),
  )
  await act(async () => {
    await vi.advanceTimersByTimeAsync(0)
  })
  click("同伴")
  click("城門")
  await act(async () => {
    await vi.advanceTimersByTimeAsync(RevealMilliseconds)
  })

  expect(screen.queryByRole("button", { name: "傭兵所" })).not.toBeInTheDocument()
  expect(segmentOf()).toBe("0")
  expect(screen.getByLabelText("金錢")).toHaveTextContent("300")
})

// 規格 honour-screen：Enter and leave the honour screen——公會前「勳章所」展開櫃檯，不呼叫推進
test("GameScreen_HonourOpensTheHonourScreen", async () => {
  const api = renderGame()

  click("市集")
  click("公會前")
  click("勳章所")
  await act(async () => {
    await vi.advanceTimersByTimeAsync(RevealMilliseconds)
  })

  expect(screen.getByRole("group", { name: "持有勳章" })).toBeInTheDocument()
  expect(screen.queryByText(/舊外殼/)).not.toBeInTheDocument()
  expect(screen.queryByTestId("town-world")).not.toBeInTheDocument()
  expect(api.advance).not.toHaveBeenCalled()
})

// 規格 honour-screen：「公會前」收回、停在公會前
test("GameScreen_BackFromHonourShowsTheGuildSquare", async () => {
  renderGame()
  click("市集")
  click("公會前")
  click("勳章所")
  await act(async () => {
    await vi.advanceTimersByTimeAsync(RevealMilliseconds)
  })

  click("公會前")
  await act(async () => {
    await vi.advanceTimersByTimeAsync(RevealMilliseconds)
  })

  expect(screen.queryByRole("group", { name: "持有勳章" })).not.toBeInTheDocument()
  expect(segmentOf()).toBe("2")
})

// 規格 honour-screen：兌換後回公會前，城鎮帶著兌換後重讀的角色
test("GameScreen_BackFromHonourCarriesTheLatestCharacter", async () => {
  const api = createApi()
  const shop = shopWith({ exchanges: demoExchanges })
  vi.mocked(api.getHonourShop).mockResolvedValue(shop)
  vi.mocked(api.exchangeHonour).mockResolvedValue(shop)
  vi.mocked(api.getMyCharacter).mockResolvedValue({ ...character, money: 777 })
  renderGame(api)
  click("市集")
  click("公會前")
  click("勳章所")
  await act(async () => {
    await vi.advanceTimersByTimeAsync(RevealMilliseconds)
  })

  fireEvent.click(
    within(screen.getByRole("group", { name: "持有勳章" })).getByRole("button", {
      name: /^大陸勳章/,
    }),
  )
  fireEvent.click(screen.getByRole("button", { name: /^巨石槌/ }))
  fireEvent.click(
    within(screen.getByRole("dialog", { name: "巨石槌" })).getByRole("button", { name: "兌換" }),
  )
  await act(async () => {
    await vi.advanceTimersByTimeAsync(0)
  })
  fireEvent.click(
    within(screen.getByRole("dialog", { name: "巨石槌" })).getByRole("button", { name: "關閉" }),
  )
  click("櫃檯")
  click("公會前")
  await act(async () => {
    await vi.advanceTimersByTimeAsync(RevealMilliseconds)
  })

  expect(segmentOf()).toBe("2")
  expect(screen.getByLabelText("金錢")).toHaveTextContent("777")
})

// 規格 missions-screen：Enter and leave the missions screen——公會前「任務板」展開佈告欄，不呼叫推進
test("GameScreen_MissionsOpensTheMissionsScreen", async () => {
  const api = renderGame()

  click("市集")
  click("公會前")
  click("任務板")
  await act(async () => {
    await vi.advanceTimersByTimeAsync(RevealMilliseconds)
  })

  expect(screen.getByRole("region", { name: "佈告欄" })).toBeInTheDocument()
  expect(screen.queryByText(/舊外殼/)).not.toBeInTheDocument()
  expect(screen.queryByTestId("town-world")).not.toBeInTheDocument()
  expect(api.advance).not.toHaveBeenCalled()
})

// 規格 missions-screen：「公會前」收回、停在公會前
test("GameScreen_BackFromMissionsShowsTheGuildSquare", async () => {
  renderGame()
  click("市集")
  click("公會前")
  click("任務板")
  await act(async () => {
    await vi.advanceTimersByTimeAsync(RevealMilliseconds)
  })

  click("公會前")
  await act(async () => {
    await vi.advanceTimersByTimeAsync(RevealMilliseconds)
  })

  expect(screen.queryByRole("region", { name: "佈告欄" })).not.toBeInTheDocument()
  expect(segmentOf()).toBe("2")
})

// 規格 missions-screen：完成委託後回公會前，城鎮帶著完成回傳的角色
test("GameScreen_BackFromMissionsCarriesTheLatestCharacter", async () => {
  const api = createApi()
  const done = regular("mission-50", 1, { title: "擊敗青魔導士", ready: true })
  vi.mocked(api.getMissions).mockResolvedValue(lv150Board({ active: [done] }))
  vi.mocked(api.completeMission).mockResolvedValue(
    MissionCompletionVo.create({
      board: lv150Board({ completed: [done] }),
      character: { ...character, money: 777 },
      completionMessage: "",
      experience: 190,
      money: 50,
      items: [],
      skill: null,
      skillGranted: false,
      levelsGained: 0,
      pet: null,
    }),
  )
  renderGame(api)
  click("市集")
  click("公會前")
  click("任務板")
  await act(async () => {
    await vi.advanceTimersByTimeAsync(RevealMilliseconds)
  })

  fireEvent.click(
    within(screen.getByRole("group", { name: "手邊的委託" })).getByRole("button", {
      name: /^擊敗青魔導士/,
    }),
  )
  click("完成")
  await act(async () => {
    await vi.advanceTimersByTimeAsync(0)
  })
  click("關閉")
  click("公會前")
  await act(async () => {
    await vi.advanceTimersByTimeAsync(RevealMilliseconds)
  })

  expect(segmentOf()).toBe("2")
  expect(screen.getByLabelText("金錢")).toHaveTextContent("777")
  expect(api.advance).not.toHaveBeenCalled()
})

// 規格 character-screen：Enter and leave the character screen——城門口「角色」展開角色頁，不呼叫推進
const characterApi = (money = 1000) =>
  ({
    ...createApi(),
    ...createCharacterApi({ getMyCharacter: vi.fn().mockResolvedValue({ ...character, money }) }),
  }) as unknown as ApiClient

const openCharacter = async () => {
  click("角色 Lv 6")
  await act(async () => {
    await vi.advanceTimersByTimeAsync(RevealMilliseconds)
  })
}

test("GameScreen_CharacterOpensTheCharacterScreen", async () => {
  const api = renderGame(characterApi())

  await openCharacter()

  expect(screen.getByRole("group", { name: "冒險者登記證" })).toBeInTheDocument()
  expect(screen.queryByText(/舊外殼/)).not.toBeInTheDocument()
  expect(screen.queryByTestId("town-world")).not.toBeInTheDocument()
  expect(api.advance).not.toHaveBeenCalled()
})

// 「城鎮」收回、停在城門口
test("GameScreen_BackFromCharacterShowsTheGate", async () => {
  renderGame(characterApi())
  await openCharacter()

  click("城鎮")
  await act(async () => {
    await vi.advanceTimersByTimeAsync(RevealMilliseconds)
  })

  expect(screen.queryByRole("group", { name: "冒險者登記證" })).not.toBeInTheDocument()
  expect(segmentOf()).toBe("0")
})

// 角色頁讀到的角色帶回城鎮
test("GameScreen_BackFromCharacterCarriesTheLatestCharacter", async () => {
  renderGame(characterApi(555))
  await openCharacter()

  click("城鎮")
  await act(async () => {
    await vi.advanceTimersByTimeAsync(RevealMilliseconds)
  })

  expect(screen.getByLabelText("金錢")).toHaveTextContent("555")
})

// 規格 character-screen「Registration card and portrait」：登記證的「轉職」在角色頁裡打開職業列表，不開舊外殼
test("GameScreen_JobChangeOpensTheJobList", async () => {
  renderGame(characterApi())
  await openCharacter()

  fireEvent.click(
    within(screen.getByRole("group", { name: "冒險者登記證" })).getByRole("button", {
      name: "轉職",
    }),
  )

  expect(screen.getByRole("region", { name: "職業列表" })).toBeInTheDocument()
  expect(screen.queryByText(/舊外殼/)).toBeNull()
})

// 規格 bag-screen「Entering and leaving the bag screen」：城門口「背包」展開背包頁，不開舊外殼
const bagApi = (money = 1000) =>
  ({
    ...createApi(),
    ...createBagApi({ getMyCharacter: vi.fn().mockResolvedValue({ ...character, money }) }),
  }) as unknown as ApiClient

const openBag = async () => {
  click("背包")
  await act(async () => {
    await vi.advanceTimersByTimeAsync(RevealMilliseconds)
  })
}

test("GameScreen_BagOpensTheBagScreen", async () => {
  const api = renderGame(bagApi())

  await openBag()

  expect(screen.getByRole("tablist", { name: "道具分類" })).toBeInTheDocument()
  expect(screen.queryByText(/舊外殼/)).not.toBeInTheDocument()
  expect(screen.queryByTestId("town-world")).not.toBeInTheDocument()
  expect(api.advance).not.toHaveBeenCalled()
})

// 「城鎮」收回、停在城門口，帶回背包頁讀到的角色
test("GameScreen_BackFromBagShowsTheGateWithTheLatestCharacter", async () => {
  renderGame(bagApi(555))
  await openBag()

  click("城鎮")
  await act(async () => {
    await vi.advanceTimersByTimeAsync(RevealMilliseconds)
  })

  expect(screen.queryByRole("tablist", { name: "道具分類" })).not.toBeInTheDocument()
  expect(segmentOf()).toBe("0")
  expect(screen.getByLabelText("金錢")).toHaveTextContent("555")
})

// 規格 shop-screen「Entering and leaving the shop screen」：市集「商店街」展開商店頁，不開舊外殼
const shopApi = (money = 1000) =>
  ({
    ...createApi(),
    ...createShopApi({ getMyCharacter: vi.fn().mockResolvedValue({ ...character, money }) }),
  }) as unknown as ApiClient

const openShop = async () => {
  click("市集")
  click("商店街")
  await act(async () => {
    await vi.advanceTimersByTimeAsync(RevealMilliseconds)
  })
}

test("GameScreen_ShopStreetOpensTheShopScreen", async () => {
  const api = renderGame(shopApi())

  await openShop()

  expect(screen.getByRole("list", { name: "商店" })).toBeInTheDocument()
  expect(screen.queryByText(/舊外殼/)).not.toBeInTheDocument()
  expect(screen.queryByTestId("town-world")).not.toBeInTheDocument()
  expect(api.advance).not.toHaveBeenCalled()
})

// 「市集」收回、停在市集，帶回商店頁讀到的角色
test("GameScreen_BackFromShopShowsTheMarketWithTheLatestCharacter", async () => {
  renderGame(shopApi(777))
  await openShop()

  click("市集")
  await act(async () => {
    await vi.advanceTimersByTimeAsync(RevealMilliseconds)
  })

  expect(screen.queryByRole("list", { name: "商店" })).not.toBeInTheDocument()
  expect(segmentOf()).toBe("1")
  expect(screen.getByLabelText("金錢")).toHaveTextContent("777")
})

// 規格 forge-screen「Entering and leaving the forge screen」：公會前「鐵舖」展開鐵舖頁，不開舊外殼
const forgeApi = (money = 1000) =>
  ({
    ...createApi(),
    ...createForgeApi({ getMyCharacter: vi.fn().mockResolvedValue({ ...character, money }) }),
  }) as unknown as ApiClient

const openForge = async () => {
  click("市集")
  click("公會前")
  click("鐵舖")
  await act(async () => {
    await vi.advanceTimersByTimeAsync(RevealMilliseconds)
  })
}

test("GameScreen_ForgeOpensTheForgeScreen", async () => {
  const api = renderGame(forgeApi())
  click("市集")
  click("公會前")
  click("鐵舖")

  const layer = screen.getByRole("group", { name: "帳簿" }).closest(".reveal-layer") as HTMLElement
  const origin = forgeRevealOrigin(fitStage(window.innerWidth, window.innerHeight).stageHeight)
  expect([layer.style.getPropertyValue("--ox"), layer.style.getPropertyValue("--oy")]).toEqual([
    `${origin.x}px`,
    `${origin.y}px`,
  ])
  await act(async () => {
    await vi.advanceTimersByTimeAsync(RevealMilliseconds)
  })

  expect(screen.getByRole("group", { name: "帳簿" })).toBeInTheDocument()
  expect(screen.queryByText(/舊外殼/)).not.toBeInTheDocument()
  expect(screen.queryByTestId("town-world")).not.toBeInTheDocument()
  expect(api.advance).not.toHaveBeenCalled()
})

// 「公會前」收回、停在公會前，帶回鐵舖頁讀到的角色
test("GameScreen_BackFromForgeShowsTheGuildSquareWithTheLatestCharacter", async () => {
  renderGame(forgeApi(888))
  await openForge()

  click("公會前")
  await act(async () => {
    await vi.advanceTimersByTimeAsync(RevealMilliseconds)
  })

  expect(screen.queryByRole("group", { name: "帳簿" })).not.toBeInTheDocument()
  expect(segmentOf()).toBe("2")
  expect(screen.getByLabelText("金錢")).toHaveTextContent("888")
})

// 規格 Facilities open the old tabbed screen 的對照表：只剩「出發」
test("GameScreen_DepartOpensTheAdventureTab", () => {
  renderGame()

  click("出發 中央平原")

  expect(screen.getByText("舊外殼：adventure／Lv 6")).toBeInTheDocument()
})

// 規格 Return to the town
test("GameScreen_ReturnToTownShowsTheGateWithTheLatestCharacter", () => {
  renderGame()
  click("出發 中央平原")

  click("回城鎮")

  expect(segmentOf()).toBe("0")
  expect(screen.getByRole("button", { name: "角色 Lv 7" })).toBeInTheDocument()
})

// 規格 A response arriving after returning to the town
test("GameScreen_LateResponseAfterReturnUpdatesTheTown", () => {
  renderGame()
  click("出發 中央平原")
  const report = lateReports[lateReports.length - 1]
  click("回城鎮")

  act(() => report({ ...character, level: 19 }))

  expect(screen.getByRole("button", { name: "角色 Lv 19" })).toBeInTheDocument()
})

// 比較早打開的舊外殼回應較晚到時，不蓋掉之後那次的角色
test("GameScreen_IgnoresResponsesFromAnEarlierShell", () => {
  renderGame()
  click("出發 中央平原")
  const earlier = lateReports[lateReports.length - 1]
  click("回城鎮")
  click("出發 中央平原")
  click("回城鎮")

  act(() => earlier({ ...character, level: 3 }))

  expect(screen.getByRole("button", { name: "角色 Lv 7" })).toBeInTheDocument()
})
