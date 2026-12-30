import { act, fireEvent, render, screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, beforeEach, expect, test, vi } from "vitest"
import { ApiError, type ApiClient } from "../api/client"
import { readAccessToken, saveAccessToken } from "../api/authStorage"
import type { CharacterVo } from "../game/character"
import {
  FailureRetryMilliseconds,
  OpeningRequestAttempts,
  RevealMilliseconds,
  WarmLightFadeMilliseconds,
  WelcomeBackMilliseconds,
} from "../motion/timings"
import {
  makeCharacter,
  makeCreationOptions,
  makeInfoGuide,
  makeInfoItems,
  makeInfoJobs,
  makeInfoMonsters,
  makeOffline,
  makePublicJobs,
  makeSummary,
} from "../test/fixtures"
import { pressDeviceBack, startAtTheEndOfHistory } from "../test/deviceBack"
import type { AdventureOfflineVo } from "../game/battleEvents"
import { App, type SessionExpiryListener } from "./App"

// 登出在角色頁（從城門口「角色」打開）；角色頁本身另有測試
vi.mock("./character/CharacterScreen", () => ({
  CharacterScreen: ({ onSignOut }: { onSignOut: () => void }) => (
    <button type="button" onClick={onSignOut}>
      登出
    </button>
  ),
}))

vi.mock("./create/CreateScreen", () => ({
  CreateScreen: ({
    onLeave,
    onCreated,
  }: {
    onLeave: () => void
    onCreated: (character: CharacterVo) => void
  }) => (
    <>
      <p>建立角色</p>
      <button type="button" onClick={onLeave}>
        先離開
      </button>
      <button
        type="button"
        onClick={() => onCreated(makeCharacter({ name: "新人", jobName: "見習魔法師", level: 1 }))}
      >
        建好了
      </button>
    </>
  ),
}))

const character = makeCharacter({ name: "青衣" })

const createFakeApi = (overrides: Partial<ApiClient> = {}): ApiClient => ({
  register: vi.fn(),
  login: vi.fn(),
  getMyCharacter: vi.fn().mockResolvedValue(null),
  getAccount: vi.fn().mockResolvedValue({ accountId: 1, username: "tester" }),
  createCharacter: vi.fn(),
  advance: vi.fn(),
  getAdventurePotions: vi.fn(),
  enterAdventure: vi.fn(),
  catchUp: vi.fn().mockResolvedValue(makeOffline({ character })),
  getPublicJobs: vi.fn().mockResolvedValue(makePublicJobs()),
  getInfoJobs: vi.fn().mockResolvedValue(makeInfoJobs()),
  getInfoMonsters: vi.fn().mockResolvedValue(makeInfoMonsters()),
  getInfoItems: vi.fn().mockResolvedValue(makeInfoItems()),
  getInfoGuide: vi.fn().mockResolvedValue(makeInfoGuide()),
  getCreationOptions: vi.fn().mockResolvedValue(makeCreationOptions()),
  getJobs: vi.fn(),
  changeJob: vi.fn(),
  getSkills: vi.fn(),
  learnSkill: vi.fn(),
  setSkillSlots: vi.fn(),
  getWorld: vi.fn(),
  moveTo: vi.fn(),
  simulateBattle: vi.fn(),
  selectStars: vi.fn(),
  liberate: vi.fn(),
  getInventory: vi.fn(),
  setEquipmentLocked: vi.fn(),
  equip: vi.fn(),
  unequip: vi.fn(),
  useItem: vi.fn(),
  getShopGoods: vi.fn(),
  buy: vi.fn(),
  sell: vi.fn(),
  sellBatch: vi.fn(),
  expandBag: vi.fn(),
  refine: vi.fn(),
  socket: vi.fn(),
  unsocket: vi.fn(),
  drill: vi.fn(),
  getRecipes: vi.fn().mockResolvedValue([]),
  getRefineStones: vi.fn().mockResolvedValue([]),
  getStoneRecipes: vi.fn().mockResolvedValue([]),
  synthesize: vi.fn(),
  getMissions: vi.fn().mockReturnValue(new Promise(() => {})),
  acceptMission: vi.fn(),
  abandonMission: vi.fn(),
  completeMission: vi.fn(),
  getPets: vi.fn(),
  setPetLocked: vi.fn(),
  carryPet: vi.fn(),
  storePet: vi.fn(),
  releasePet: vi.fn(),
  renamePet: vi.fn(),
  feedPet: vi.fn(),
  absorbPets: vi.fn(),
  getMercenaries: vi.fn(),
  hireMercenary: vi.fn(),
  deployMercenary: vi.fn(),
  restMercenary: vi.fn(),
  renameMercenary: vi.fn(),
  dismissMercenary: vi.fn(),
  getHonourShop: vi.fn(),
  exchangeHonour: vi.fn(),
  updateSettings: vi.fn(),
  getStatBreakdown: vi.fn(),
  getBuffs: vi.fn().mockResolvedValue([]),
  getInn: vi.fn().mockResolvedValue({ rooms: [], lodging: null }),
  bookInn: vi.fn(),
  getRebirth: vi.fn(),
  rebirth: vi.fn(),
  ...overrides,
})

beforeEach(() => {
  localStorage.clear()
  vi.useFakeTimers({ shouldAdvanceTime: true })
})
afterEach(() => {
  vi.useRealTimers()
  localStorage.clear()
  Reflect.deleteProperty(document, "visibilityState")
  window.history.replaceState(null, "", "/")
})

const setupUser = () => userEvent.setup({ advanceTimers: vi.advanceTimersByTime })

const renderApp = (
  api: ApiClient,
  subscribeToSessionExpiry: SessionExpiryListener = () => () => {},
) => render(<App api={api} subscribeToSessionExpiry={subscribeToSessionExpiry} />)

const panel = () => within(screen.getByRole("region", { name: "登入" }))
const isShown = (element: Element) => element.closest("[inert]") === null
// 登入面板打開著，欄位是空的（帳號另外給）
const expectSignIn = async (account = "") => {
  await vi.waitFor(() => expect(isShown(panel().getByLabelText("帳號"))).toBe(true))
  expect(panel().getByLabelText("帳號")).toHaveValue(account)
  expect(panel().getByLabelText("密碼")).toHaveValue("")
  expect(panel().getByRole("alert")).toHaveTextContent("")
  expect(screen.queryByText("Touch to Start")).toBeNull()
}

const townStatus = () => screen.queryByRole("region", { name: "角色狀態" })

// 歡迎回來的計時器在 effect 裡設，可能比畫面晚一步；推進到真的進遊戲（城鎮）為止
const passIntoGame = async () => {
  await screen.findByText("歡迎回來")
  await vi.waitFor(() => {
    act(() => vi.advanceTimersByTime(WelcomeBackMilliseconds))
    expect(within(townStatus()!).getByText("青衣")).toBeInTheDocument()
  })
}

const signIn = async (user: ReturnType<typeof setupUser>, account = "ethan") => {
  await user.click(screen.getByText("Touch to Start"))
  await user.type(panel().getByLabelText("帳號"), account)
  await user.type(panel().getByLabelText("密碼"), "abcdefgh")
  await user.click(panel().getByRole("button", { name: "登入" }))
}

const signedInApi = () => createFakeApi({ getMyCharacter: vi.fn().mockResolvedValue(character) })

test("App_WithoutAToken_StartsWithTouchToStart", () => {
  const api = createFakeApi()

  renderApp(api)

  expect(screen.getByText("Touch to Start")).toBeInTheDocument()
  expect(api.getMyCharacter).not.toHaveBeenCalled()
})

// 進遊戲時補算完的那份交給城鎮
test("App_HandsTheTimeAwayToTheTown", async () => {
  const awayReport = makeOffline({
    character,
    summary: makeSummary({ fights: 2_400, wins: 2_400 }),
    offline: { ...makeOffline().offline, awaySeconds: 28_800 },
  })
  const catchUp = vi.fn().mockResolvedValue(awayReport)
  renderApp(createFakeApi({ getMyCharacter: vi.fn().mockResolvedValue(character), catchUp }))
  await signIn(setupUser())
  await passIntoGame()

  await act(async () => {
    await vi.advanceTimersByTimeAsync(RevealMilliseconds)
  })

  expect(screen.getByTestId("talk-card")).toHaveTextContent("8 小時")
})

// 歡迎回來結束：城鎮從正中間圓形展開，「歡迎回來」留在底下直到展開完
test("App_WelcomeBackRevealsTheTownFromTheCentre", async () => {
  const user = setupUser()
  renderApp(signedInApi())
  await signIn(user)
  await passIntoGame()

  expect(screen.getByTestId("town-world").closest(".reveal-layer")).not.toBeNull()
  expect(screen.getByText("歡迎回來")).toBeInTheDocument()

  await act(async () => {
    await vi.advanceTimersByTimeAsync(RevealMilliseconds)
  })

  expect(screen.queryByText("歡迎回來")).not.toBeInTheDocument()
  expect(screen.getByTestId("town-world").closest(".reveal-layer")).toBeNull()
})

// 規格「Leaving character creation」
test("App_LeavingCreation_ReturnsToSignInWithTheAccount", async () => {
  const user = setupUser()
  renderApp(createFakeApi())
  await signIn(user, "traveler")
  await screen.findByText("建立角色")

  await user.click(screen.getByRole("button", { name: "先離開" }))

  await expectSignIn("traveler")
})

// 規格 Opening the game with a character：進遊戲先在城門口，沒有推進請求
test("App_OpeningWithACharacterShowsTheTown", async () => {
  saveAccessToken("token")
  const api = signedInApi()
  renderApp(api)
  expect(screen.queryByText("Touch to Start")).toBeNull()

  await passIntoGame()

  expect(screen.getByTestId("town-world").dataset.segment).toBe("0")
  expect(api.advance).not.toHaveBeenCalled()
})

test("App_OpeningWithoutACharacter_OpensCharacterCreation", async () => {
  saveAccessToken("token")

  renderApp(createFakeApi())

  expect(await screen.findByText("建立角色")).toBeInTheDocument()
})

// 規格「Opening the game while signed in fails」；401 時 client 會清 token 並通知登出
test.each([401, 500])("App_OpeningFails_ShowsAnEmptySignIn (%s)", async (status) => {
  saveAccessToken("token")
  let expire = () => {}
  const api = createFakeApi({
    getMyCharacter: vi.fn().mockImplementation(() => {
      if (status === 401) expire()
      return Promise.reject(new ApiError(status))
    }),
  })
  renderApp(api, (listener) => {
    expire = listener
    return () => {}
  })

  // 登入失效馬上回登入；其他失敗重送完才回
  if (status !== 401) {
    await act(async () => {
      await vi.advanceTimersByTimeAsync(FailureRetryMilliseconds * (OpeningRequestAttempts - 1))
    })
  }
  await expectSignIn()
  expect(readAccessToken()).toBeNull()
})

test("App_SessionExpiresInTheGame_ShowsAnEmptySignIn", async () => {
  let expire = () => {}
  renderApp(signedInApi(), (listener) => {
    expire = listener
    return () => {}
  })
  await signIn(setupUser())
  await passIntoGame()

  act(() => expire())

  await expectSignIn()
})

// 登入時密碼錯（401）也會觸發 client 的登出通知，面板上的錯誤要留著
test("App_KeepsLoginError_WhenWrongPasswordTriggersSessionExpiry", async () => {
  let expire = () => {}
  const api = createFakeApi({
    login: vi.fn().mockImplementation(() => {
      expire()
      return Promise.reject(new ApiError(401, ["AUTHENTICATION_FAILED"]))
    }),
  })
  renderApp(api, (listener) => {
    expire = listener
    return () => {}
  })

  await signIn(setupUser())

  await vi.waitFor(() => expect(panel().getByRole("alert")).toHaveTextContent("帳號或密碼錯誤"))
  expect(panel().getByLabelText("帳號")).toHaveValue("ethan")
})

// 規格 character-screen「Confirm sign out」、「Signing out」：清掉登入、回登入面板
test("App_SignOutFromCharacterScreenShowsSignIn", async () => {
  const user = setupUser()
  saveAccessToken("token")
  renderApp(signedInApi())
  await passIntoGame()

  await user.click(screen.getByRole("button", { name: "角色 Lv 1" }))
  await user.click(screen.getByRole("button", { name: "登出" }))

  expect(readAccessToken()).toBeNull()
  await expectSignIn()
})

// 規格 Character created：建好角色直接進城鎮，城鎮一開始就在、暖光退掉露出來
test("App_CreatedCharacterEntersTheTownThroughTheLight", async () => {
  const user = setupUser()
  saveAccessToken("token")
  const { container } = renderApp(createFakeApi())
  await screen.findByText("建立角色")

  await user.click(screen.getByRole("button", { name: "建好了" }))

  const status = within(screen.getByRole("region", { name: "角色狀態" }))
  expect(status.getByText("新人")).toBeInTheDocument()
  expect(status.getByText("見習魔法師")).toBeInTheDocument()
  expect(status.getByText("Lv 1")).toBeInTheDocument()
  expect(screen.getByTestId("town-world").dataset.segment).toBe("0")
  expect(screen.getByTestId("town-world").closest(".reveal-layer")).toBeNull()
  expect(container.querySelector(".warm-light")).not.toBeNull()

  await act(async () => {
    await vi.advanceTimersByTimeAsync(WarmLightFadeMilliseconds)
  })

  expect(container.querySelector(".warm-light")).toBeNull()
})

// 規格 info-page「Opening the page without a session」、screen-layout「The information page scrolls as a document」；
// 有沒有登入都一樣，只讀公開的職業資料
test.each([null, "token"])("InfoPath_ShowsTheInformationPageOutsideTheGame (%s)", async (token) => {
  if (token !== null) saveAccessToken(token)
  window.history.replaceState(null, "", "/info")
  const api = createFakeApi()

  const { container } = renderApp(api)

  expect(await screen.findByRole("button", { name: "職業" })).toHaveAttribute(
    "aria-current",
    "page",
  )
  expect(window.location.pathname).toBe("/info/jobs")
  expect(screen.getByRole("link", { name: "進入遊戲" })).toHaveAttribute("href", "/")
  expect(container.querySelector(".stage-frame")).toBeNull()
  const requested = Object.entries(api)
    .filter(([, method]) => vi.mocked(method).mock.calls.length > 0)
    .map(([name]) => name)
  expect(requested).toEqual(["getInfoJobs"])
})

// 規格 screen-layout「Game screens keep the stage」
test("RootPath_StaysOnTheStage", () => {
  const { container } = renderApp(createFakeApi())

  expect(container.querySelector(".stage-frame")).not.toBeNull()
  expect(screen.queryByRole("link", { name: "進入遊戲" })).toBeNull()
})

// 規格 device-back-key「Pressing back many times」
test("App_DeviceBackInTheTown_StaysInTheTown", async () => {
  startAtTheEndOfHistory()
  saveAccessToken("token")
  renderApp(createFakeApi({ getMyCharacter: vi.fn().mockResolvedValue(character) }))
  await passIntoGame()
  await setupUser().click(townStatus()!)
  const { href } = window.location
  const { state } = window.history

  for (let count = 0; count < 5; count += 1) await pressDeviceBack()

  expect(townStatus()).toBeInTheDocument()
  expect(window.location.href).toBe(href)
  expect(window.history.state).toEqual(state)
})

// 規格 device-back-key「Title screen with nothing open」
test("App_DeviceBackOnTheTitle_LeavesLikeTheBrowser", async () => {
  startAtTheEndOfHistory()
  renderApp(createFakeApi())
  await setupUser().click(screen.getByText("Touch to Start"))

  await pressDeviceBack()

  expect(window.history.state).toEqual({ test: "before" })
})

// 規格 device-back-key「Info pages are untouched」
test("InfoPath_DeviceBackClosesTheDetailAsBefore", async () => {
  startAtTheEndOfHistory()
  window.history.pushState(null, "", "/info/jobs")
  renderApp(createFakeApi())
  const user = setupUser()
  const [job] = makeInfoJobs()
  await user.click((await screen.findAllByRole("button", { name: new RegExp(job.name) }))[0])
  expect(window.location.pathname).not.toBe("/info/jobs")

  await pressDeviceBack()

  expect(window.location.pathname).toBe("/info/jobs")
})

test("App_DeviceBackWhileSigningIn_StaysOnTheTitle", async () => {
  startAtTheEndOfHistory()
  renderApp(createFakeApi({ login: vi.fn(() => new Promise<never>(() => {})) }))
  const user = setupUser()
  await signIn(user)

  await pressDeviceBack()

  expect(window.history.state).not.toEqual({ test: "before" })
  expect(panel().getByLabelText("帳號")).toHaveValue("ethan")
})

const setVisibility = (state: DocumentVisibilityState) =>
  act(async () => {
    Object.defineProperty(document, "visibilityState", { configurable: true, get: () => state })
    document.dispatchEvent(new Event("visibilitychange"))
  })

const hideFor = async (seconds: number) => {
  await setVisibility("hidden")
  await act(() => vi.advanceTimersByTimeAsync(seconds * 1000).then(() => undefined))
  await setVisibility("visible")
}

const openForge = async () => {
  const pending = vi.fn(() => new Promise<never>(() => {}))
  const api = createFakeApi({
    getMyCharacter: vi.fn().mockResolvedValue(character),
    getInventory: pending,
    getWorld: pending,
  })
  renderApp(api)
  await signIn(setupUser())
  await passIntoGame()
  await act(() => vi.advanceTimersByTimeAsync(RevealMilliseconds).then(() => undefined))
  fireEvent.click(screen.getByRole("button", { name: "市集" }))
  fireEvent.click(screen.getByRole("button", { name: "鐵舖" }))
  await act(() => vi.advanceTimersByTimeAsync(RevealMilliseconds).then(() => undefined))
  expect(townStatus()).toBeNull()
  return api
}

// 規格 Back after twenty minutes：剛好 600 秒就算
test.each([600, 1_200])("App_HiddenFor%iSeconds_ReturnsToTheWelcome", async (seconds) => {
  const api = await openForge()
  let finish: (settled: AdventureOfflineVo) => void = () => {}
  vi.mocked(api.catchUp).mockReturnValueOnce(new Promise((resolve) => (finish = resolve)))

  await hideFor(seconds)

  // 跟已登入時打開一樣：只有城鎮遠景與墨點，沒有招牌
  await vi.waitFor(() => expect(api.catchUp).toHaveBeenCalledTimes(2))
  expect(screen.getByRole("status", { name: "讀取中" })).toBeInTheDocument()
  expect(screen.queryByRole("heading", { name: /無盡戰記/ })).toBeNull()

  await act(async () => finish(makeOffline({ character })))
  await passIntoGame()
  expect(screen.getByTestId("town-world").dataset.segment).toBe("0")
})

// 規格 Back after two minutes
test.each([120, 599])("App_HiddenFor%iSeconds_ChangesNothing", async (seconds) => {
  const api = await openForge()

  await hideFor(seconds)

  expect(townStatus()).toBeNull()
  expect(screen.queryByRole("region", { name: "標題" })).toBeNull()
  expect(api.catchUp).toHaveBeenCalledOnce()
})

test("App_HiddenForLongAtTheTitle_StaysThere", async () => {
  const api = createFakeApi()
  renderApp(api)

  await hideFor(1_200)

  expect(screen.getByText("Touch to Start")).toBeInTheDocument()
  expect(api.getMyCharacter).not.toHaveBeenCalled()
})

test("App_HiddenForLongWhileCreatingACharacter_StaysThere", async () => {
  const api = createFakeApi()
  renderApp(api)
  await signIn(setupUser())
  await screen.findByText("建立角色")

  await hideFor(1_200)

  expect(screen.getByText("建立角色")).toBeInTheDocument()
  expect(api.getMyCharacter).toHaveBeenCalledOnce()
})
