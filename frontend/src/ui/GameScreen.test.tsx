import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react"
import { afterEach, beforeEach, expect, test, vi } from "vitest"
import { ApiError, type ApiClient } from "../api/client"
import { InnBookVo, InnVo } from "../game/inn"
import type { HonourExchange } from "../game/honour"
import { MercenaryHireVo } from "../game/mercenaries"
import { RevealMilliseconds, PollIntervalMilliseconds } from "../motion/timings"
import {
  makeCharacter,
  makeInventory,
  makeLevelUpReport,
  makeMercenaryOverview,
} from "../test/fixtures"
import { pressBack } from "../test/deviceBack"
import { allShown, shown } from "../test/talkScreen"
import { createCompanionsApi, fighting } from "./companions/testing"
import { createHonourApi, demoExchanges, shopWith } from "./honour/testing"
import { MissionCompletionVo } from "../game/missions"
import { createMissionsApi, lv150Board, regular } from "./missions/testing"
import { createCharacterApi, jobChoices } from "./character/testing"
import { bagWith, createBagApi, makeBagItem } from "./bag/testing"
import { ItemUseVo } from "../game/inventory"
import { createShopApi } from "./shop/testing"
import { createForgeApi } from "./forge/testing"
import { forgeRevealOrigin } from "../game/forgeScreen"
import { adventureRevealOrigin } from "../game/adventureScreen"
import { fitStage } from "./stage/fitStage"
import { GameScreen } from "./GameScreen"
import {
  advanceResponse,
  goOn,
  heroTalk,
  moveResponse,
  offlineResponse,
  openPlace,
  world,
} from "./adventure/testing"
import type { AdventureOfflineVo } from "../game/battleEvents"

// 預載只記下被要了哪些圖；每次呼叫各自等測試放行
const preloads: { urls: readonly string[]; finish: () => void }[] = []
vi.mock("./stage/preloadImages", () => ({
  preloadImages: (urls: readonly string[]) =>
    new Promise<void>((resolve) => preloads.push({ urls, finish: resolve })),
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
    // 神殿的職業、預覽與背包一直沒回來：只看進出
    getJobs: vi.fn(() => new Promise<never>(() => undefined)),
    getRebirth: vi.fn(() => new Promise<never>(() => undefined)),
    getInventory: vi.fn(() => new Promise<never>(() => undefined)),
    rebirth: vi.fn(),
    updateSettings: vi.fn(),
    getMyCharacter: vi.fn(),
    advance: vi.fn(),
    enterAdventure: vi.fn(() => new Promise(() => {})),
    getSkills: vi.fn(() => new Promise(() => {})),
  }) as unknown as ApiClient

const renderGame = (api = createApi()) => {
  render(<GameScreen api={api} initialCharacter={character} onSignOut={vi.fn()} />)
  return api
}

const segmentOf = () => screen.getByTestId("town-world").dataset.segment
const click = (name: string) => fireEvent.click(screen.getByRole("button", { name }))

beforeEach(() => {
  preloads.length = 0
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
  expect(api.enterAdventure).not.toHaveBeenCalled()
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
  expect(preloads[1]!.urls.some((url) => url.includes("companions/barn"))).toBe(true)
  expect(preloads[1]!.urls.some((url) => url.includes("honour/hall"))).toBe(true)
  expect(preloads[1]!.urls.some((url) => url.includes("keeper-1"))).toBe(true)
  expect(preloads[1]!.urls.some((url) => url.includes("forge/workshop"))).toBe(true)

  // 七家店內的大圖最後才載
  preloads[1]!.finish()
  await act(async () => {
    await vi.advanceTimersByTimeAsync(0)
  })

  expect(preloads).toHaveLength(3)
  expect(preloads[2]!.urls.some((url) => url.includes("shop/shop-7"))).toBe(true)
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

  expect(screen.getByText(/歡迎光臨暖爐亭/)).toBeInTheDocument()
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

  click("客房")
  fireEvent.click(screen.getByRole("button", { name: /學徒閣樓/ }))
  fireEvent.click(screen.getByRole("button", { name: /^入住/ }))
  await act(async () => {
    await vi.advanceTimersByTimeAsync(0)
  })
  click("繼續")
  click("旅館")
  click("市集")
  await act(async () => {
    await vi.advanceTimersByTimeAsync(RevealMilliseconds)
  })

  expect(screen.queryByText("瑪莎")).not.toBeInTheDocument()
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

  await clickAndSettle("傭兵所")
  await clickAndSettle("傭兵名冊")
  fireEvent.click(screen.getByRole("button", { name: /^F級傭兵/ }))
  await settled()
  fireEvent.click(screen.getByRole("button", { name: /^僱用/ }))
  await settled()
  await clickAndSettle("繼續")
  await clickAndSettle("傭兵所")
  await clickAndSettle("同伴")
  click("城門")
  await act(async () => {
    await vi.advanceTimersByTimeAsync(RevealMilliseconds)
  })

  expect(screen.queryByRole("button", { name: "傭兵所" })).not.toBeInTheDocument()
  expect(segmentOf()).toBe("0")
  expect(screen.getByLabelText("金錢")).toHaveTextContent("300")
})

const revealed = () =>
  act(async () => {
    await vi.advanceTimersByTimeAsync(RevealMilliseconds)
  })
const settled = () =>
  act(async () => {
    await vi.advanceTimersByTimeAsync(0)
  })
// 勳章所還要讀背包
const createHonourVisitApi = (overrides: Partial<ApiClient> = {}) => ({
  ...createApi(),
  getInventory: vi.fn().mockResolvedValue(makeInventory()),
  ...overrides,
})
const openHonour = async (api = createHonourVisitApi()) => {
  renderGame(api)
  click("市集")
  click("公會前")
  click("勳章所")
  await revealed()
  return api
}

// 規格 honour-screen「Enter and leave the honour screen」：公會前「勳章所」展開，不呼叫推進
test("GameScreen_HonourOpensTheHonourScreen", async () => {
  const api = await openHonour()

  expect(screen.getByText(/歡迎來到勳章所/)).toBeInTheDocument()
  expect(screen.queryByTestId("town-world")).not.toBeInTheDocument()
  expect(api.advance).not.toHaveBeenCalled()
})

// 規格 honour-screen「Back during the greeting」：「公會前」收回、停在公會前
test("GameScreen_BackFromHonourShowsTheGuildSquare", async () => {
  await openHonour()

  click("公會前")
  await revealed()

  expect(screen.queryByText(/歡迎來到勳章所/)).not.toBeInTheDocument()
  expect(segmentOf()).toBe("2")
})

// 規格 honour-screen「Leaving after a failure」
test("GameScreen_LeavingHonourAfterALoadFailureShowsTheGuildSquare", async () => {
  await openHonour(
    createHonourVisitApi({ getHonourShop: vi.fn().mockRejectedValue(new Error("offline")) }),
  )

  click("回公會前")
  await revealed()

  expect(segmentOf()).toBe("2")
})

const clickAndSettle = async (name: string) => {
  click(name)
  await settled()
}
// 簽下傭兵，選「去派遣」
const signAndDeploy = async () => {
  click("繼續")
  fireEvent.click(screen.getByRole("tab", { name: "傭兵" }))
  fireEvent.click(screen.getByRole("button", { name: /^C級傭兵/ }))
  click("兌換")
  await settled()
  click("去派遣")
  await settled()
}

// 簽得下 C級傭兵、簽完傭兵所就有契約的假資料
const createSigningApi = (others: readonly HonourExchange[] = []) => {
  const signed = { ...demoExchanges[0], affordable: true }
  const exchanges = [signed, ...others.filter(({ id }) => id !== signed.id)]
  const contract = { ...fighting, name: "C級傭兵", fighting: false, placeId: null, placeName: null }
  return createHonourVisitApi({
    getHonourShop: vi.fn().mockResolvedValue(shopWith({ exchanges })),
    exchangeHonour: vi
      .fn()
      .mockResolvedValue(shopWith({ exchanges, hiredMercenaryName: "C級傭兵" })),
    getMercenaries: vi.fn().mockResolvedValue(makeMercenaryOverview({ contract })),
    getMyCharacter: vi.fn().mockResolvedValue({ ...character, money: 777 }),
  })
}

// 規格 companions-screen「From the honour screen」
test("GameScreen_DeployingFromHonourOpensTheContractWithTheWayBackToHonour", async () => {
  const api = createSigningApi()
  await openHonour(api)

  await signAndDeploy()

  expect(screen.getByText("C級傭兵")).toBeInTheDocument()
  expect(screen.getByRole("button", { name: "派遣" })).toBeInTheDocument()
  expect(screen.getByRole("button", { name: "勳章所" })).toBeInTheDocument()
  expect(screen.queryByRole("button", { name: "同伴" })).not.toBeInTheDocument()
  expect(api.getPets).not.toHaveBeenCalled()
})

// 規格 companions-screen「Back returns to the honour screen」
test("GameScreen_BackFromTheDeployedHallShowsHonourWithoutTheEntrance", async () => {
  const api = createSigningApi()
  await openHonour(api)
  await signAndDeploy()

  await clickAndSettle("勳章所")

  expect(screen.getByRole("region", { name: "勳章所" })).toBeInTheDocument()
  expect(screen.queryByRole("button", { name: "傭兵所" })).not.toBeInTheDocument()
  expect(screen.queryByTestId("town-world")).not.toBeInTheDocument()
  expect(api.getPets).not.toHaveBeenCalled()
})

// 規格 companions-screen：從勳章所開的名冊讀不到時，「回勳章所」也回勳章所
test("GameScreen_ClosingTheFailedRosterReturnsToHonour", async () => {
  const api = createSigningApi()
  vi.mocked(api.getMercenaries).mockRejectedValue(new Error("offline"))
  await openHonour(api)
  await signAndDeploy()

  click("回勳章所")
  await revealed()

  expect(shown("tab", "傭兵")).toHaveAttribute("aria-selected", "true")
  expect(api.getPets).not.toHaveBeenCalled()
})

// 規格 companions-screen「Opened from the entrance」
test("GameScreen_HallOpenedFromTheEntranceReturnsToTheEntrance", async () => {
  renderGame()
  click("同伴")
  await revealed()
  click("傭兵所")
  await settled()
  expect(screen.queryByRole("button", { name: "勳章所" })).not.toBeInTheDocument()

  await clickAndSettle("同伴")

  expect(screen.getByRole("button", { name: "傭兵所" })).toBeInTheDocument()
})

// 規格 honour-screen「Back to the mercenary tab」
test("GameScreen_ComingBackFromTheHallSkipsTheGreetingOnTheMercenaryTab", async () => {
  await openHonour(createSigningApi(demoExchanges))
  await signAndDeploy()

  await clickAndSettle("勳章所")

  expect(allShown("status")).toEqual([])
  expect(shown("tab", "傭兵")).toHaveAttribute("aria-selected", "true")
  expect(shown("button", "全部")).toHaveAttribute("aria-pressed", "true")
})

// 規格 honour-screen「Leaving afterwards」：城鎮帶著最新的角色
test("GameScreen_LeavingHonourAfterTheHallShowsTheGuildSquare", async () => {
  await openHonour(createSigningApi())
  await signAndDeploy()
  await clickAndSettle("勳章所")

  click("公會前")
  await revealed()

  expect(segmentOf()).toBe("2")
  expect(screen.getByLabelText("金錢")).toHaveTextContent("777")
})

// 回來是一次性的：之後從城鎮再打開照樣招呼
test("GameScreen_HonourOpenedAgainFromTheTownGreetsAsUsual", async () => {
  await openHonour(createSigningApi())
  await signAndDeploy()
  await clickAndSettle("勳章所")
  click("公會前")
  await revealed()

  click("勳章所")
  await revealed()

  expect(shown("status")).toHaveTextContent("歡迎來到勳章所")
})

// 規格 rebirth-screen「Back returns to the guild square」：神殿從公會前展開、收回停在公會前
test("GameScreen_BackFromTempleShowsTheGuildSquare", async () => {
  const api = renderGame()
  click("市集")
  click("公會前")
  click("神殿")
  await act(async () => {
    await vi.advanceTimersByTimeAsync(RevealMilliseconds)
  })
  expect(api.getRebirth).toHaveBeenCalledTimes(1)

  click("公會前")
  await act(async () => {
    await vi.advanceTimersByTimeAsync(RevealMilliseconds)
  })

  expect(segmentOf()).toBe("2")
})

// 規格 honour-screen：兌換後回公會前，城鎮帶著兌換後重讀的角色
test("GameScreen_BackFromHonourCarriesTheLatestCharacter", async () => {
  const shop = shopWith({ exchanges: demoExchanges })
  await openHonour(
    createHonourVisitApi({
      getHonourShop: vi.fn().mockResolvedValue(shop),
      exchangeHonour: vi.fn().mockResolvedValue(shop),
      getMyCharacter: vi.fn().mockResolvedValue({ ...character, money: 777 }),
    }),
  )

  click("繼續")
  fireEvent.click(screen.getByRole("button", { name: /^巨石槌/ }))
  click("兌換")
  await settled()
  click("繼續")
  click("公會前")
  await revealed()

  expect(segmentOf()).toBe("2")
  expect(screen.getByLabelText("金錢")).toHaveTextContent("777")
})

// 登入過期（401）：外層已經回標題，勳章所不再送請求，不然又是一次 401
test("GameScreen_ExchangeRefusedAsExpired_SendsNothingMore", async () => {
  const api = createHonourVisitApi({
    getHonourShop: vi.fn().mockResolvedValue(shopWith({ exchanges: demoExchanges })),
    exchangeHonour: vi.fn().mockRejectedValue(new ApiError(401)),
  })
  await openHonour(api)

  click("繼續")
  fireEvent.click(screen.getByRole("button", { name: /^巨石槌/ }))
  click("兌換")
  await settled()
  cleanup()
  await settled()

  expect(api.getHonourShop).toHaveBeenCalledTimes(1)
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

  expect(shown("status")).toHaveTextContent("歡迎來到任務板！")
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

  expect(screen.queryByText(/歡迎來到任務板！/)).not.toBeInTheDocument()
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
      levelUp: null,
    }),
  )
  renderGame(api)
  click("市集")
  click("公會前")
  click("任務板")
  await act(async () => {
    await vi.advanceTimersByTimeAsync(RevealMilliseconds)
  })

  await clickAndSettle("繼續")
  fireEvent.click(shown("button", /擊敗青魔導士/))
  await clickAndSettle("完成")
  await clickAndSettle("繼續")
  click("公會前")
  await act(async () => {
    await vi.advanceTimersByTimeAsync(RevealMilliseconds)
  })

  expect(segmentOf()).toBe("2")
  expect(screen.getByLabelText("金錢")).toHaveTextContent("777")
  expect(api.advance).not.toHaveBeenCalled()
})

// 規格 town-screen：Returning from the mission board——完成委託回來，紅點熄掉，回到城鎮只讀一次任務板
test("GameScreen_ReturningFromMissionsReadsTheBoardOnce", async () => {
  const api = createApi()
  const done = regular("mission-50", 1, { title: "擊敗青魔導士", ready: true })
  // 完成後沒有可交付、也沒有可接的每日委託
  const afterCompletion = lv150Board({ available: [regular("mission-1")], completed: [done] })
  vi.mocked(api.getMissions).mockResolvedValue(lv150Board({ active: [done] }))
  vi.mocked(api.completeMission).mockResolvedValue(
    MissionCompletionVo.create({
      board: afterCompletion,
      character,
      completionMessage: "",
      experience: 190,
      money: 50,
      items: [],
      skill: null,
      skillGranted: false,
      levelsGained: 0,
      pet: null,
      levelUp: null,
    }),
  )
  renderGame(api)
  click("市集")
  click("公會前")
  await act(async () => {
    await vi.advanceTimersByTimeAsync(0)
  })
  click("任務板，有委託要處理")
  await act(async () => {
    await vi.advanceTimersByTimeAsync(RevealMilliseconds)
  })
  await clickAndSettle("繼續")
  fireEvent.click(shown("button", /擊敗青魔導士/))
  await clickAndSettle("完成")
  await clickAndSettle("繼續")
  vi.mocked(api.getMissions).mockResolvedValue(afterCompletion)
  const beforeReturn = vi.mocked(api.getMissions).mock.calls.length

  click("公會前")
  await act(async () => {
    await vi.advanceTimersByTimeAsync(RevealMilliseconds + PollIntervalMilliseconds * 3)
  })

  expect(vi.mocked(api.getMissions).mock.calls.length - beforeReturn).toBe(1)
  expect(screen.getByRole("button", { name: "任務板" })).toBeInTheDocument()
  expect(document.querySelector(".town-mission-dot")).toBeNull()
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

  expect(screen.getByRole("group", { name: "角色資料" })).toBeInTheDocument()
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

  expect(screen.queryByRole("group", { name: "角色資料" })).not.toBeInTheDocument()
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

// 規格 character-screen「Character summary and portrait」：「轉職」在角色頁裡打開職業列表，不開舊外殼
test("GameScreen_JobChangeOpensTheJobList", async () => {
  renderGame(characterApi())
  await openCharacter()

  fireEvent.click(
    within(screen.getByRole("group", { name: "角色資料" })).getByRole("button", {
      name: "轉職",
    }),
  )

  expect(screen.getByRole("region", { name: "職業列表" })).toBeInTheDocument()
  expect(screen.queryByText(/舊外殼/)).toBeNull()
})

// 規格 bag-screen「Entering and leaving the bag screen」：城門口「背包」展開背包的入口，不開舊外殼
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

  expect(screen.getByRole("button", { name: "裝備" })).toBeInTheDocument()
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

  expect(screen.queryByRole("button", { name: "裝備" })).not.toBeInTheDocument()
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

  expect(screen.getByRole("region", { name: "商店街" })).toBeInTheDocument()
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

  expect(screen.queryByRole("region", { name: "商店街" })).not.toBeInTheDocument()
  expect(segmentOf()).toBe("1")
  expect(screen.getByLabelText("金錢")).toHaveTextContent("777")
})

// 規格 forge-screen「Entering and leaving the forge screen」：市集「鐵舖」展開鐵舖頁
const forgeApi = (money = 1000) =>
  ({
    ...createApi(),
    ...createForgeApi({ getMyCharacter: vi.fn().mockResolvedValue({ ...character, money }) }),
  }) as unknown as ApiClient

const openForge = async () => {
  click("市集")
  click("鐵舖")
  await act(async () => {
    await vi.advanceTimersByTimeAsync(RevealMilliseconds)
  })
}

test("GameScreen_ForgeOpensTheForgeScreen", async () => {
  const api = renderGame(forgeApi())
  click("市集")
  click("鐵舖")

  const layer = screen.getByText(/爐子剛燒旺/).closest(".reveal-layer") as HTMLElement
  const origin = forgeRevealOrigin(fitStage(window.innerWidth, window.innerHeight).stageHeight)
  expect([layer.style.getPropertyValue("--ox"), layer.style.getPropertyValue("--oy")]).toEqual([
    `${origin.x}px`,
    `${origin.y}px`,
  ])
  await act(async () => {
    await vi.advanceTimersByTimeAsync(RevealMilliseconds)
  })

  expect(screen.getByRole("button", { name: "鑲嵌" })).toBeInTheDocument()
  expect(screen.queryByText(/舊外殼/)).not.toBeInTheDocument()
  expect(screen.queryByTestId("town-world")).not.toBeInTheDocument()
  expect(api.advance).not.toHaveBeenCalled()
})

// 規格 forge-screen「Back returns to the market with the latest money」：「市集」收回、停在市集，帶回鐵舖頁讀到的角色
test("GameScreen_BackFromForgeShowsTheMarketWithTheLatestCharacter", async () => {
  renderGame(forgeApi(888))
  await openForge()

  click("市集")
  await act(async () => {
    await vi.advanceTimersByTimeAsync(RevealMilliseconds)
  })

  expect(screen.queryByText(/爐子剛燒旺/)).not.toBeInTheDocument()
  expect(segmentOf()).toBe("1")
  expect(screen.getByLabelText("金錢")).toHaveTextContent("888")
})

// 規格 Depart opens the adventure screen
test("GameScreen_DepartOpensTheAdventureScreen", async () => {
  renderGame()

  click("出發 中央平原")

  const layer = screen
    .getByRole("button", { name: "開啟地圖" })
    .closest(".reveal-layer") as HTMLElement
  const origin = adventureRevealOrigin(fitStage(window.innerWidth, window.innerHeight).stageHeight)
  expect([layer.style.getPropertyValue("--ox"), layer.style.getPropertyValue("--oy")]).toEqual([
    `${origin.x}px`,
    `${origin.y}px`,
  ])
  await act(async () => {
    await vi.advanceTimersByTimeAsync(RevealMilliseconds)
  })

  expect(screen.queryByTestId("town-world")).not.toBeInTheDocument()
  expect(screen.queryByText(/舊外殼/)).not.toBeInTheDocument()
  expect(screen.queryByRole("button", { name: "技能" })).not.toBeInTheDocument()
  expect(screen.queryByRole("button", { name: "回城鎮" })).not.toBeInTheDocument()
})

const openAdventure = async () => {
  click("出發 中央平原")
  await act(async () => {
    await vi.advanceTimersByTimeAsync(RevealMilliseconds)
  })
}

const backToTown = async () => {
  click("城鎮")
  await act(async () => {
    await vi.advanceTimersByTimeAsync(RevealMilliseconds)
  })
}

// 規格 Back returns to the gate with the latest character
test("GameScreen_BackFromAdventureShowsTheGateWithTheLatestCharacter", async () => {
  const api = createApi()
  api.enterAdventure = vi
    .fn()
    .mockResolvedValue(offlineResponse({ character: { ...character, money: 1035 } }))
  renderGame(api)
  await openAdventure()

  await backToTown()

  expect(segmentOf()).toBe("0")
  expect(screen.getByLabelText("金錢")).toHaveTextContent("1,035")
})

// 規格 Returning to the town stops polling
test("GameScreen_ReturningToTheTownStopsAdventureRequests", async () => {
  const api = createApi()
  api.enterAdventure = vi.fn().mockResolvedValue(offlineResponse({ character }))
  api.advance = vi.fn().mockResolvedValue(advanceResponse({ character }))
  renderGame(api)
  await openAdventure()
  const advancesOnTheAdventure = vi.mocked(api.advance).mock.calls.length

  await backToTown()
  await act(async () => {
    await vi.advanceTimersByTimeAsync(PollIntervalMilliseconds * 3)
  })

  expect(api.enterAdventure).toHaveBeenCalledTimes(1)
  expect(api.advance).toHaveBeenCalledTimes(advancesOnTheAdventure)
})

// 收回動畫還沒結束時回到前景，也不再結算
test("GameScreen_SendsNothingWhileTheAdventureIsClosing", async () => {
  const api = createApi()
  api.enterAdventure = vi.fn().mockResolvedValue(offlineResponse({ character }))
  renderGame(api)
  await openAdventure()

  click("城鎮")
  await act(async () => {
    document.dispatchEvent(new Event("visibilitychange"))
  })

  expect(api.enterAdventure).toHaveBeenCalledTimes(1)
})

// 規格 A response arriving after returning to the town
test("GameScreen_LateResponseAfterReturnUpdatesTheTown", async () => {
  const api = createApi()
  let resolveOffline: (response: AdventureOfflineVo) => void = () => {}
  api.enterAdventure = vi.fn(
    () =>
      new Promise<AdventureOfflineVo>((resolve) => {
        resolveOffline = resolve
      }),
  )
  renderGame(api)
  await openAdventure()
  await backToTown()

  await act(async () => {
    resolveOffline(offlineResponse({ character: { ...character, level: 19 } }))
  })

  expect(screen.getByRole("button", { name: "角色 Lv 19" })).toBeInTheDocument()
})

// 比較早打開的那次回應較晚到時，不蓋掉之後那次的角色
test("GameScreen_IgnoresResponsesFromAnEarlierOpening", async () => {
  const api = createApi()
  const resolvers: ((response: AdventureOfflineVo) => void)[] = []
  api.enterAdventure = vi.fn(
    () =>
      new Promise<AdventureOfflineVo>((resolve) => {
        resolvers.push(resolve)
      }),
  )
  renderGame(api)
  await openAdventure()
  await backToTown()
  await openAdventure()
  await act(async () => {
    resolvers[1](offlineResponse({ character: { ...character, level: 7 } }))
  })
  await backToTown()

  await act(async () => {
    resolvers[0](offlineResponse({ character: { ...character, level: 3 } }))
  })

  expect(screen.getByRole("button", { name: "角色 Lv 7" })).toBeInTheDocument()
})

// 規格 adventure-screen「An offline report from using an item is shown on entering the adventure」
const elixir = makeBagItem({
  inventoryId: 61,
  name: "經驗藥水",
  category: "Consumable",
  consumable: "Elixir",
  amount: 1,
})

const settlingBagApi = () =>
  ({
    ...createApi(),
    ...createCharacterApi({ getMyCharacter: vi.fn().mockResolvedValue(character) }),
    ...createBagApi({
      getMyCharacter: vi.fn().mockResolvedValue(character),
      getInventory: vi.fn().mockResolvedValue(bagWith([elixir])),
      useItem: vi.fn().mockResolvedValue(
        ItemUseVo.create({
          inventory: bagWith([]),
          obtained: [],
          hatchedPet: null,
          buff: null,
          levelUp: null,
          offline: offlineResponse(
            { character, summary: { fights: 300, wins: 300 } },
            { awaySeconds: 7_200 },
          ),
        }),
      ),
    }),
    enterAdventure: vi.fn().mockResolvedValue(offlineResponse({ character })),
  }) as unknown as ApiClient

// 入口 → 背包頁 → 道具分類 → 用掉 → 說完 → 回入口 → 回城鎮
const useElixirInTheBag = async () => {
  await openBag()
  click("背包")
  fireEvent.click(screen.getByRole("tab", { name: "道具" }))
  click("經驗藥水")
  click("使用")
  await act(async () => {
    await vi.advanceTimersByTimeAsync(0)
  })
  click("繼續")
  click("返回")
  await backToTown()
}

// 用完道具不等角色重讀回來就能離開：之後又打開過別的畫面，晚到的那次不蓋掉比較新的角色
test("GameScreen_AnEarlierBagAnswerArrivingLateKeepsTheLaterCharacter", async () => {
  let arriveLate: (late: typeof character) => void = () => {}
  const api = settlingBagApi()
  api.getMyCharacter = vi
    .fn()
    .mockResolvedValueOnce(character)
    .mockReturnValueOnce(new Promise((resolve) => (arriveLate = resolve)))
    .mockResolvedValue({ ...character, money: 800 })
  renderGame(api)
  await useElixirInTheBag()

  await openBag()
  arriveLate({ ...character, money: 500 })
  await act(async () => {
    await vi.advanceTimersByTimeAsync(0)
  })
  await backToTown()

  expect(screen.getByLabelText("金錢")).toHaveTextContent("800")
})

const timeAway = () => heroTalk()

// 規格情境「Elixir after two hours away」
test("GameScreen_TheTimeAwaySettledInTheBagShowsOnceInTheAdventure", async () => {
  renderGame(settlingBagApi())
  await useElixirInTheBag()

  await openAdventure()

  expect(timeAway()).toHaveTextContent("打了 300 場")
  goOn()
  await backToTown()
  await openAdventure()
  expect(timeAway()).toBeNull()
})

// 收回城鎮前沒關掉也算顯示過
test("GameScreen_TheKeptTimeAwayIsGoneAfterOneEntry", async () => {
  renderGame(settlingBagApi())
  await useElixirInTheBag()
  await openAdventure()

  await backToTown()
  await openAdventure()

  expect(timeAway()).toBeNull()
})

test("GameScreen_SigningOutClearsTheKeptTimeAway", async () => {
  renderGame(settlingBagApi())
  await useElixirInTheBag()
  await openCharacter()

  fireEvent.click(shown("button", "登出"))
  fireEvent.click(shown("button", "登出"))
  await backToTown()
  await openAdventure()

  expect(timeAway()).toBeNull()
})

// 規格「An offline report from the map is shown on entering the adventure」：從冒險畫面自己的地圖移動，
// 夠長的留到下次進冒險，「A short settlement is not kept」的 3 秒不留
test.each([
  { awaySeconds: 7_200, shown: true },
  { awaySeconds: 3, shown: false },
])(
  "GameScreen_KeepsTheTimeAwayOfAMoveFromTheAdventureMap: $awaySeconds s, shown $shown",
  async ({ awaySeconds, shown }) => {
    const settled = offlineResponse(
      { character, summary: { fights: 300, wins: 300 } },
      { awaySeconds },
    )
    renderGame({
      ...createApi(),
      enterAdventure: vi.fn().mockResolvedValue(offlineResponse({ character })),
      advance: vi.fn(() => new Promise(() => {})),
      getWorld: vi.fn().mockResolvedValue(world()),
      moveTo: vi.fn().mockResolvedValue(moveResponse(character, 0, null, undefined, settled)),
    } as unknown as ApiClient)
    await openAdventure()
    const panel = await openPlace(/^黑曜神廟|^中央平原/)
    fireEvent.click(panel.getByRole("button", { name: /綠風草地/ }))
    fireEvent.click(panel.getByRole("button", { name: "前往" }))
    await act(async () => {
      await vi.advanceTimersByTimeAsync(1000)
    })
    expect(screen.queryByRole("region", { name: "地圖" })).toBeNull()
    expect(timeAway()).toBeNull()

    await backToTown()
    await openAdventure()

    expect(timeAway() !== null).toBe(shown)
  },
)

// 規格 device-back-key：返回鍵等於最上面那一層的退回一步
const goBackByDevice = async () => {
  const outcome = pressBack()
  await revealed()
  return outcome
}
const openMercenaryConfirmation = async (api: ApiClient) => {
  await openHonour(api)
  click("繼續")
  fireEvent.click(screen.getByRole("tab", { name: "傭兵" }))
  fireEvent.click(screen.getByRole("button", { name: /^C級傭兵/ }))
}
const honourList = () => shown("tab", "傭兵")

// 「Back from a screen」
test("GameScreen_DeviceBackAtTheExchangePanel_ShowsTheGuildSquare", async () => {
  await openHonour()
  click("繼續")

  await goBackByDevice()

  expect(segmentOf()).toBe("2")
})

// 「A dialogue closes first」
test("GameScreen_DeviceBackAtAConfirmation_ShowsThePanelAndSendsNothing", async () => {
  const api = createSigningApi()
  await openMercenaryConfirmation(api)

  await goBackByDevice()

  expect(honourList()).toBeInTheDocument()
  expect(api.exchangeHonour).not.toHaveBeenCalled()
})

// 「A result with options」
test("GameScreen_DeviceBackAtASignedMercenary_ShowsThePanel", async () => {
  await openMercenaryConfirmation(createSigningApi())
  await clickAndSettle("兌換")
  expect(shown("button", "去派遣")).toBeInTheDocument()

  await goBackByDevice()

  expect(honourList()).toBeInTheDocument()
})

// 「Waiting for a result」
test("GameScreen_DeviceBackWhileWaiting_KeepsTheConfirmationUntilTheResult", async () => {
  const api = createSigningApi()
  const exchanged = await api.exchangeHonour("any")
  let answer: (shop: typeof exchanged) => void = () => {}
  vi.mocked(api.exchangeHonour).mockReturnValue(new Promise((resolve) => (answer = resolve)))
  await openMercenaryConfirmation(api)
  click("兌換")

  expect(await goBackByDevice()).toBe("blocked")
  expect(shown("button", "取消")).toBeInTheDocument()

  answer(exchanged)
  await revealed()
  expect(shown("button", "去派遣")).toBeInTheDocument()
})

// 規格 companions-screen「Opening from the bag」：獸欄已滿的「去獸欄」
const openStableFromBag = async () => {
  const egg = makeBagItem({
    name: "草原蛋",
    category: "Consumable",
    consumable: "PetEgg",
    quantity: 2,
  })
  const api = {
    ...bagApi(),
    getInventory: vi.fn().mockResolvedValue(bagWith([egg])),
    useItem: vi.fn().mockRejectedValue(new ApiError(409, ["PETS_FULL"])),
  } as unknown as ApiClient
  renderGame(api)
  await openBag()
  await clickAndSettle("背包")
  fireEvent.click(shown("tab", /^道具/))
  await clickAndSettle("草原蛋")
  await clickAndSettle("使用")
  await clickAndSettle("去獸欄")
  return api
}
test("GameScreen_StableOpenedFromTheBag_ReturnsToTheEggs", async () => {
  const api = await openStableFromBag()

  expect(shown("region", /^寵物/)).toBeInTheDocument()
  await clickAndSettle("背包")

  expect(shown("tab", /^道具/)).toHaveAttribute("aria-selected", "true")
  expect(shown("button", "草原蛋")).toHaveTextContent("×2")
  expect(api.getInventory).toHaveBeenCalledTimes(2)
})
// 規格 device-back-key「A stable opened from the bag」
test("GameScreen_DeviceBackAtTheStableOpenedFromTheBag_ShowsTheBag", async () => {
  await openStableFromBag()

  await goBackByDevice()

  expect(shown("tab", /^道具/)).toHaveAttribute("aria-selected", "true")
})

// 規格 missions-screen「Going to the stable」
test("GameScreen_StableOpenedFromTheMissions_ReturnsToTheBoardLoadedAgain", async () => {
  const pet = regular("mission-99", 20, { title: "護送小狗", ready: true, kills: [], deliver: [] })
  const api = createApi()
  vi.mocked(api.getMissions).mockResolvedValue(lv150Board({ active: [pet] }))
  vi.mocked(api.completeMission).mockRejectedValue(new ApiError(409, ["PETS_FULL"]))
  renderGame(api)
  click("市集")
  click("公會前")
  click("任務板")
  await revealed()
  await clickAndSettle("繼續")
  fireEvent.click(shown("button", /護送小狗/))
  await clickAndSettle("完成")
  await clickAndSettle("去獸欄")
  const reads = vi.mocked(api.getMissions).mock.calls.length

  await clickAndSettle("任務板")

  expect(api.getMissions).toHaveBeenCalledTimes(reads + 1)
  expect(allShown("status")).toEqual([])
  expect(shown("button", /護送小狗/)).toBeInTheDocument()
  await goBackByDevice()
  expect(segmentOf()).toBe("2")
})

const openInn = async () => {
  click("市集")
  click("旅館")
  await revealed()
}

// 「An entrance menu is not a layer」
test.each([
  { api: () => forgeApi(), open: () => openForge(), segment: "1" },
  { api: () => bagApi(), open: () => openBag(), segment: "0" },
  { api: () => createApi(), open: () => openInn(), segment: "1" },
])("GameScreen_DeviceBackAtAnEntranceMenu_ShowsTheTown (%#)", async ({ api, open, segment }) => {
  renderGame(api())
  await open()

  await goBackByDevice()

  expect(segmentOf()).toBe(segment)
})
// 規格 companions-screen「The place list fails」
test("GameScreen_DeviceBackAtAPlaceLoadFailure_ReturnsToTheContract", async () => {
  const api = createApi()
  vi.mocked(api.getMercenaries).mockResolvedValue(
    makeMercenaryOverview({ contract: { ...fighting, fighting: false } }),
  )
  api.getWorld = vi.fn().mockRejectedValue(new Error("offline"))
  renderGame(api)
  click("同伴")
  await revealed()
  await clickAndSettle("傭兵所")
  await clickAndSettle("契約")
  await clickAndSettle("派遣")
  await revealed()
  expect(screen.getByRole("alert")).toHaveTextContent("讀取失敗")

  await goBackByDevice()

  expect(allShown("alert")).toEqual([])
  expect(shown("region", "葛雷")).toBeInTheDocument()
})

// 讀取失敗的對話：裝置返回是「回公會前」
test("GameScreen_DeviceBackAtALoadFailure_LeavesWithoutRetrying", async () => {
  const api = createApi()
  vi.mocked(api.getMissions).mockRejectedValue(new Error("offline"))
  renderGame(api)
  click("市集")
  click("公會前")
  click("任務板")
  await revealed()
  expect(shown("alert")).toHaveTextContent("讀取失敗")
  const reads = vi.mocked(api.getMissions).mock.calls.length

  await goBackByDevice()

  // 城鎮自己為紅點讀一次，對話沒有重試
  expect(segmentOf()).toBe("2")
  expect(api.getMissions).toHaveBeenCalledTimes(reads + 1)
})

// 「One step per press」
test("GameScreen_DeviceBackAtAJobDetail_GoesBackOneStepPerPress", async () => {
  renderGame({ ...createApi(), getJobs: vi.fn().mockResolvedValue(jobChoices()) })
  click("市集")
  click("公會前")
  click("神殿")
  await revealed()
  click("轉職")
  fireEvent.click(shown("button", /^術士/))
  expect(shown("region", "術士")).toBeInTheDocument()

  await goBackByDevice()
  expect(shown("list", "職業")).toBeInTheDocument()

  await goBackByDevice()
  expect(shown("status")).toHaveTextContent("今天要向星光祈求什麼呢？")

  await goBackByDevice()
  expect(segmentOf()).toBe("2")
})

// 規格 temple-jobs「Round trip」：角色頁 → 神殿的職業列表 → 轉職 → 角色頁
test("GameScreen_JobChangeFromTheCharacterScreen_ComesBackWithTheNewJob", async () => {
  const swordsman = { ...character, jobId: "job-10", jobName: "劍士" }
  const api = {
    ...characterApi(),
    getInventory: vi.fn().mockResolvedValue(makeInventory()),
    getJobs: vi.fn().mockResolvedValue(jobChoices({ proficiency: { "job-6": 30_000 } })),
    changeJob: vi.fn(async () => {
      vi.mocked(api.getMyCharacter).mockResolvedValue(swordsman)
      return swordsman
    }),
  }
  renderGame(api)
  await openCharacter()
  const summary = () => within(screen.getByRole("group", { name: "角色資料" }))

  fireEvent.click(summary().getByRole("button", { name: "轉職" }))
  await settled()
  expect(allShown("status")).toHaveLength(0)
  fireEvent.click(shown("tab", "二階"))
  fireEvent.click(shown("button", /^劍士/))
  fireEvent.click(shown("button", "轉職"))
  await settled()
  fireEvent.click(shown("button", "轉職"))
  await settled()
  fireEvent.click(shown("button", "繼續"))
  click("角色")
  await settled()

  expect(summary().getByText("劍士")).toBeInTheDocument()
  click("城鎮")
  await revealed()
  expect(segmentOf()).toBe("0")
})

// 「Town」
test("GameScreen_DeviceBackInTheTown_DoesNothing", async () => {
  renderGame()
  click("市集")

  expect(await goBackByDevice()).toBe("none")

  expect(segmentOf()).toBe("1")
})

// 展開與收回的動畫中不動；讀取失敗的對話在動畫中才出現也一樣
test("GameScreen_DeviceBackDuringAReveal_DoesNothing", async () => {
  const api = createApi()
  vi.mocked(api.getMissions).mockRejectedValue(new Error("offline"))
  renderGame(api)
  click("市集")
  click("公會前")
  click("任務板")
  await settled()
  expect(shown("alert")).toHaveTextContent("讀取失敗")

  expect(pressBack()).toBe("blocked")
  await revealed()
  expect(shown("alert")).toHaveTextContent("讀取失敗")

  click("回公會前")
  expect(pressBack()).toBe("blocked")
  await revealed()
  expect(pressBack()).toBe("none")
})

test("GameScreen_DeviceBackWhileArriving_DoesNothing", async () => {
  render(
    <GameScreen
      api={createApi()}
      initialCharacter={character}
      onSignOut={vi.fn()}
      arrival={<p>歡迎回來過場</p>}
    />,
  )

  expect(pressBack()).toBe("blocked")
  await revealed()
  expect(pressBack()).toBe("none")
})

// 還在展開時按得到設施的話，離開期間的回報會延到下次回城鎮
test("GameScreen_WhileArriving_TheTownCannotBePressed", async () => {
  render(
    <GameScreen
      api={createApi()}
      initialCharacter={character}
      awayReport={eightHours}
      onSignOut={vi.fn()}
      arrival={<p>歡迎回來</p>}
    />,
  )

  expect(allShown("button")).toEqual([])
  await revealed()
  goOn()
  goOn()
  expect(allShown("button", { name: "市集" })).toHaveLength(1)
})

// 進遊戲時補算完的報告（規格 town-screen「The time away is reported on arriving in the town」）
const arriveInTown = async (awayReport: AdventureOfflineVo) => {
  const api = createApi()
  render(
    <GameScreen
      api={api}
      initialCharacter={character}
      awayReport={awayReport}
      arrival={<p>歡迎回來</p>}
      onSignOut={vi.fn()}
    />,
  )
  // 展開完才開口
  expect(heroTalk()).toBeNull()
  await act(async () => {
    await vi.advanceTimersByTimeAsync(RevealMilliseconds)
  })
  return api
}

const eightHours = offlineResponse(
  { character, summary: { fights: 2_400, wins: 2_400 }, levelUp: makeLevelUpReport() },
  { awaySeconds: 28_800 },
)

// 規格 Eight hours away
test("GameScreen_EightHoursAway_IsReportedOverTheTown", async () => {
  const api = await arriveInTown(eightHours)

  expect(heroTalk()).toHaveTextContent("打了 2,400 場， 收穫還不錯！")
  expect(heroTalk()).toHaveTextContent(character.name)
  expect(screen.getByTestId("talk-card")).toHaveTextContent("8 小時")

  await goOn()
  expect(heroTalk()).toHaveTextContent("感覺力氣變大了")

  await goOn()
  expect(heroTalk()).toBeNull()
  expect(api.enterAdventure).not.toHaveBeenCalled()
  expect(api.advance).not.toHaveBeenCalled()
  click("市集")
  expect(segmentOf()).toBe("1")
})

// 規格 A short absence
test("GameScreen_AShortAbsence_IsNotReported", async () => {
  await arriveInTown(
    offlineResponse(
      { character, summary: { fights: 13, wins: 13 }, levelUp: makeLevelUpReport() },
      { awaySeconds: 120 },
    ),
  )

  expect(heroTalk()).toBeNull()
})

// 規格 Not shown again in the adventure：冒險頁只看自己結算到的，回城鎮也不再說
test("GameScreen_TheTimeAway_IsReportedOnlyOnce", async () => {
  const api = await arriveInTown(eightHours)
  await goOn()
  await goOn()
  api.enterAdventure = vi.fn().mockResolvedValue(offlineResponse({ character }))
  api.advance = vi.fn().mockResolvedValue(advanceResponse({ character }))

  await openAdventure()
  expect(heroTalk()).toBeNull()

  await backToTown()
  expect(heroTalk()).toBeNull()
})
