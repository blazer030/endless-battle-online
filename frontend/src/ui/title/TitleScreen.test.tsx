import { act, fireEvent, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, beforeEach, expect, test, vi } from "vitest"
import { readAccessToken, saveAccessToken } from "../../api/authStorage"
import { ApiError } from "../../api/client"
import type { AdventureOfflineVo } from "../../game/battleEvents"
import type { CharacterVo } from "../../game/character"
import { openTitle, returnToTitle, type TitleState } from "../../game/titleScreen"
import {
  ActionWaitDelaySeconds,
  FailureRetryMilliseconds,
  WarmLightCoverMilliseconds,
  WelcomeBackMilliseconds,
} from "../../motion/timings"
import { pressBack } from "../../test/deviceBack"
import {
  makeCharacter,
  makeCreationOptions,
  makeOffline,
  makePublicJobs,
} from "../../test/fixtures"
import { TitleScreen, type TitleApi } from "./TitleScreen"

beforeEach(() => vi.useFakeTimers({ shouldAdvanceTime: true }))
afterEach(() => {
  vi.useRealTimers()
  localStorage.clear()
})

const setupUser = () => userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
const pending = () => new Promise<never>(() => {})
const advance = (milliseconds: number) =>
  act(() => vi.advanceTimersByTimeAsync(milliseconds).then(() => undefined))

const character = makeCharacter({ name: "收尾者" })
// 補算完的角色比讀到的新
const settledCharacter = { ...character, money: 9_999 }
const awayReport = makeOffline({ character: settledCharacter })
const behind = makeOffline({ offline: { ...awayReport.offline, caughtUp: false } })
const isSettlingAway = () => screen.queryByText("結算離開期間的冒險") !== null

const renderTitle = (overrides: Partial<TitleApi> = {}, initial: TitleState = returnToTitle()) => {
  const api = {
    login: vi.fn().mockResolvedValue(undefined),
    register: vi.fn().mockResolvedValue(undefined),
    getMyCharacter: vi.fn(pending),
    catchUp: vi.fn().mockResolvedValue(awayReport),
    getPublicJobs: vi.fn().mockResolvedValue(makePublicJobs()),
    getCreationOptions: vi.fn().mockResolvedValue(makeCreationOptions()),
    getAccount: vi.fn().mockResolvedValue({ accountId: 1, username: "stored" }),
    ...overrides,
  }
  const onEnter = vi.fn()
  const onCreate = vi.fn()
  render(<TitleScreen api={api} initial={initial} onEnter={onEnter} onCreate={onCreate} />)
  return { api, onEnter, onCreate }
}

const press = (name: string) => screen.getByRole("button", { name })
const field = (label: string) => screen.getByLabelText(label, { exact: true })
const error = () => screen.getAllByRole("alert").find((alert) => alert.textContent !== "")
const isShown = (element: Element) => element.closest("[inert]") === null

const signIn = async (user: ReturnType<typeof setupUser>) => {
  await user.type(field("帳號"), "ethan")
  await user.type(field("密碼"), "abcdefgh")
  await user.click(press("登入"))
}

const fillRegistration = async (user: ReturnType<typeof setupUser>, confirmation = "abcdefgh") => {
  await user.click(press("我要註冊"))
  await user.type(field("帳號"), "traveler")
  await user.type(field("密碼"), "abcdefgh")
  await user.type(field("確認密碼"), confirmation)
}

test("TitleScreen_FirstVisit_ShowsTheSignAndWaitsForATap", async () => {
  const { api } = renderTitle({}, openTitle(false))
  expect(screen.getByRole("heading", { name: "無盡戰記 Endless Battle Online" })).toBeVisible()
  expect(isShown(field("帳號"))).toBe(false)
  expect(api.getMyCharacter).not.toHaveBeenCalled()

  await setupUser().click(screen.getByText("Touch to Start"))

  expect(screen.queryByText("Touch to Start")).toBeNull()
  expect(isShown(field("帳號"))).toBe(true)
  expect(field("帳號")).toHaveValue("")
  expect(field("密碼")).toHaveValue("")
})

test("TitleScreen_TheButtonWaitsForBothFields", async () => {
  const user = setupUser()
  const { api } = renderTitle()

  await user.type(field("帳號"), "ethan{Enter}")

  expect(press("登入")).toBeDisabled()
  expect(api.login).not.toHaveBeenCalled()

  await user.type(field("密碼"), "abcdefgh{Enter}")

  expect(api.login).toHaveBeenCalledExactlyOnceWith("ethan", "abcdefgh")
})

test("TitleScreen_WrongPassword_KeepsTheFieldsUntilOneChanges", async () => {
  const user = setupUser()
  const { onEnter } = renderTitle({
    login: vi.fn().mockRejectedValue(new ApiError(401, ["AUTHENTICATION_FAILED"])),
  })
  await signIn(user)

  await vi.waitFor(() => expect(error()).toHaveTextContent("帳號或密碼錯誤"))
  expect(field("帳號")).toHaveValue("ethan")
  expect(field("密碼")).toHaveValue("abcdefgh")

  await user.type(field("密碼"), "1")

  expect(error()).toBeUndefined()
  expect(onEnter).not.toHaveBeenCalled()
})

test("TitleScreen_NoAnswer_ShowsTheGenericError", async () => {
  renderTitle({ login: vi.fn().mockRejectedValue(new TypeError("Failed to fetch")) })

  await signIn(setupUser())

  await vi.waitFor(() => expect(error()).toHaveTextContent("發生錯誤，請稍後再試"))
})

// 規格「Enter while composing does not send」；第二種是 Safari：選字已經結束，只剩代碼 229
test.each([{ isComposing: true }, { keyCode: 229 }])(
  "TitleScreen_EnterWhileComposing_DoesNotSend (%o)",
  (composing) => {
    const { api } = renderTitle()
    fireEvent.change(field("帳號"), { target: { value: "ethan" } })
    fireEvent.change(field("密碼"), { target: { value: "abcdefgh" } })

    fireEvent.keyDown(field("帳號"), { key: "Enter", ...composing })
    expect(api.login).not.toHaveBeenCalled()

    fireEvent.keyDown(field("帳號"), { key: "Enter" })
    expect(api.login).toHaveBeenCalledOnce()
  },
)

test("TitleScreen_WhileSigningIn_WaitsWithDotsAndSendsOnce", async () => {
  const user = setupUser()
  const { api } = renderTitle({ login: vi.fn(pending) })
  await signIn(user)
  fireEvent.keyDown(field("密碼"), { key: "Enter" })
  fireEvent.click(press("我要註冊"))

  await advance(ActionWaitDelaySeconds * 1000)

  expect(screen.getByRole("status", { name: "等待中" })).toBeInTheDocument()
  expect(api.login).toHaveBeenCalledOnce()
  expect(press("登入")).toBeEnabled()
  expect(pressBack()).toBe("blocked")
  expect(isShown(field("帳號"))).toBe(true)
})

test("TitleScreen_Registering_ChecksThePasswordsFirst", async () => {
  const user = setupUser()
  const { api } = renderTitle()
  await user.click(press("我要註冊"))
  await user.type(field("帳號"), "traveler")
  await user.type(field("密碼"), "abcdefgh")
  expect(press("註冊")).toBeDisabled()
  await user.type(field("確認密碼"), "abcdefgx")

  await user.click(press("註冊"))

  expect(error()).toHaveTextContent("兩次密碼不一樣")
  expect(api.register).not.toHaveBeenCalled()
})

test("TitleScreen_AccountTaken_KeepsTheThreeFields", async () => {
  const user = setupUser()
  const { api } = renderTitle({
    register: vi.fn().mockRejectedValue(new ApiError(409, ["USERNAME_TAKEN"])),
  })
  await fillRegistration(user)

  await user.click(press("註冊"))

  await vi.waitFor(() => expect(error()).toHaveTextContent("帳號已被使用"))
  expect(field("帳號")).toHaveValue("traveler")
  expect(field("密碼")).toHaveValue("abcdefgh")
  expect(field("確認密碼")).toHaveValue("abcdefgh")
  expect(api.login).not.toHaveBeenCalled()
})

test("TitleScreen_RegisteredButNotSignedIn_ShowsSignInWithTheAccount", async () => {
  const user = setupUser()
  renderTitle({ login: vi.fn().mockRejectedValue(new TypeError("Failed to fetch")) })
  await fillRegistration(user)

  await user.click(press("註冊"))

  await vi.waitFor(() => expect(error()).toHaveTextContent("發生錯誤，請稍後再試"))
  expect(press("登入")).toBeInTheDocument()
  expect(field("帳號")).toHaveValue("traveler")
  expect(field("密碼")).toHaveValue("")
})

// 規格「Successful registration leads to character creation」：不停頓就讀角色，暖光蓋滿才換畫面
test("TitleScreen_Registered_GoesToCharacterCreation", async () => {
  const user = setupUser()
  const { api, onCreate } = renderTitle({ getMyCharacter: vi.fn().mockResolvedValue(null) })
  await fillRegistration(user)

  await user.click(press("註冊"))
  await vi.waitFor(() => expect(api.getCreationOptions).toHaveBeenCalled())
  await advance(WarmLightCoverMilliseconds)

  expect(api.login).toHaveBeenCalledWith("traveler", "abcdefgh")
  expect(onCreate).toHaveBeenCalledExactlyOnceWith({
    jobs: makePublicJobs(),
    options: makeCreationOptions(),
    account: "traveler",
  })
})

test("TitleScreen_DeviceBack_LeavesRegisteringOnly", async () => {
  renderTitle()
  expect(pressBack()).toBe("none")

  await setupUser().click(press("我要註冊"))

  expect(pressBack()).toBe("done")
  expect(press("登入")).toBeInTheDocument()
})

test("TitleScreen_SignedIn_WelcomesBackThenEnters", async () => {
  const { onEnter } = renderTitle({ getMyCharacter: vi.fn().mockResolvedValue(character) })
  await signIn(setupUser())

  expect(await screen.findByText("歡迎回來")).toBeInTheDocument()
  expect(screen.getByText("收尾者")).toBeInTheDocument()
  expect(isShown(field("帳號"))).toBe(false)
  expect(onEnter).not.toHaveBeenCalled()

  await advance(WelcomeBackMilliseconds)

  expect(onEnter).toHaveBeenCalledExactlyOnceWith(settledCharacter, awayReport)
})

test("TitleScreen_TappingTheWelcome_EntersEarlyAndOnce", async () => {
  const { onEnter } = renderTitle({ getMyCharacter: vi.fn().mockResolvedValue(character) })
  const user = setupUser()
  await signIn(user)

  await user.click(await screen.findByText("歡迎回來"))
  expect(onEnter).toHaveBeenCalledExactlyOnceWith(settledCharacter, awayReport)

  await advance(WelcomeBackMilliseconds)
  expect(onEnter).toHaveBeenCalledOnce()
})

test("TitleScreen_LoadFails_CanBeRetried", async () => {
  const user = setupUser()
  let finish: (loaded: CharacterVo) => void = () => {}
  const { api } = renderTitle({
    getMyCharacter: vi
      .fn()
      .mockRejectedValueOnce(new TypeError("Failed to fetch"))
      .mockReturnValueOnce(new Promise((resolve) => (finish = resolve))),
  })
  await signIn(user)

  await vi.waitFor(() => expect(error()).toHaveTextContent("讀取失敗"))
  expect(error()).toHaveTextContent("公會那邊沒有回音……")
  expect(document.querySelector("[data-name-plate]")).toBeNull()
  // 規格 device-back-key「Title load failure」：交給瀏覽器
  expect(pressBack()).toBe("none")

  await user.click(press("重試"))

  expect(api.getMyCharacter).toHaveBeenCalledTimes(2)
  expect(isShown(press("重試"))).toBe(false)

  await act(async () => finish(character))

  expect(screen.getByText("歡迎回來")).toBeInTheDocument()
})

test("TitleScreen_Unauthorized_ShowsSignInAgain", async () => {
  renderTitle({ getMyCharacter: vi.fn().mockRejectedValue(new ApiError(401)) })

  await signIn(setupUser())

  await vi.waitFor(() => expect(field("密碼")).toHaveValue(""))
  expect(isShown(field("帳號"))).toBe(true)
  expect(error()).toBeUndefined()
})

test("TitleScreen_AlreadySignedIn_StartsWithTheDotsOnly", () => {
  renderTitle({}, openTitle(true))

  expect(screen.getByRole("status", { name: "讀取中" })).toBeInTheDocument()
  expect(screen.queryByRole("heading")).toBeNull()
  expect(screen.queryByText("Touch to Start")).toBeNull()
  expect(isShown(field("帳號"))).toBe(false)
})

// 打開網頁時讀不到先重送，同一個請求最多三次；都失敗才回登入。登入失效的不重送
test.each([
  [new ApiError(500), 3],
  [new TypeError("Failed to fetch"), 3],
  [new ApiError(401), 1],
])(
  "TitleScreen_AlreadySignedInButNotLoaded_ShowsAnEmptySignIn (%s, sent %i)",
  async (failure, sent) => {
    saveAccessToken("token")
    const { api } = renderTitle(
      { getMyCharacter: vi.fn().mockRejectedValue(failure) },
      openTitle(true),
    )

    for (let retry = 1; retry < sent; retry++) {
      await advance(FailureRetryMilliseconds - 100)
      expect(api.getMyCharacter).toHaveBeenCalledTimes(retry)
      expect(screen.getByRole("status", { name: "讀取中" })).toBeInTheDocument()
      expect(isShown(field("帳號"))).toBe(false)
      expect(readAccessToken()).toBe("token")
      await advance(100)
    }

    await vi.waitFor(() => expect(isShown(field("帳號"))).toBe(true))
    await advance(FailureRetryMilliseconds * 2)
    expect(api.getMyCharacter).toHaveBeenCalledTimes(sent)
    expect(readAccessToken()).toBeNull()
    expect(field("帳號")).toHaveValue("")
    expect(error()).toBeUndefined()
    expect(screen.queryByText("Touch to Start")).toBeNull()
  },
)

test("TitleScreen_AlreadySignedIn_LoadsOnTheThirdTry", async () => {
  saveAccessToken("token")
  const getMyCharacter = vi
    .fn()
    .mockRejectedValueOnce(new TypeError("Failed to fetch"))
    .mockRejectedValueOnce(new ApiError(500))
    .mockResolvedValueOnce(character)
  renderTitle({ getMyCharacter }, openTitle(true))

  await advance(FailureRetryMilliseconds)
  await advance(FailureRetryMilliseconds)

  expect(screen.getByText("歡迎回來")).toBeInTheDocument()
  expect(getMyCharacter).toHaveBeenCalledTimes(3)
  expect(readAccessToken()).toBe("token")
})

// 每一段各自最多三次；補完的段不重來，角色也不重讀
test("TitleScreen_AlreadySignedIn_ResendsOnlyTheFailedPass", async () => {
  saveAccessToken("token")
  const lost = new TypeError("Failed to fetch")
  const catchUp = vi
    .fn()
    .mockRejectedValueOnce(lost)
    .mockRejectedValueOnce(lost)
    .mockResolvedValueOnce(behind)
    .mockRejectedValueOnce(lost)
    .mockRejectedValueOnce(lost)
    .mockResolvedValueOnce(awayReport)
  const { api } = renderTitle(
    { getMyCharacter: vi.fn().mockResolvedValue(character), catchUp },
    openTitle(true),
  )

  await advance(FailureRetryMilliseconds)
  await advance(FailureRetryMilliseconds)
  expect(isSettlingAway()).toBe(true)
  await advance(FailureRetryMilliseconds)
  expect(isSettlingAway()).toBe(true)
  await advance(FailureRetryMilliseconds)

  expect(screen.getByText("歡迎回來")).toBeInTheDocument()
  expect(catchUp).toHaveBeenCalledTimes(6)
  expect(api.getMyCharacter).toHaveBeenCalledOnce()
})

test.each([
  [new ApiError(500), 3],
  [new ApiError(401), 1],
])(
  "TitleScreen_AlreadySignedInButNotSettled_ShowsAnEmptySignIn (%s, sent %i)",
  async (failure, sent) => {
    saveAccessToken("token")
    const { api } = renderTitle(
      {
        getMyCharacter: vi.fn().mockResolvedValue(character),
        catchUp: vi.fn().mockRejectedValue(failure),
      },
      openTitle(true),
    )

    await advance(FailureRetryMilliseconds)
    await advance(FailureRetryMilliseconds)

    expect(isShown(field("帳號"))).toBe(true)
    expect(api.catchUp).toHaveBeenCalledTimes(sent)
    expect(readAccessToken()).toBeNull()
  },
)

// 已登入過、還沒有角色：帳號名稱向伺服器問，離開建立角色時才填得出來；問不到不擋
test.each([
  [vi.fn().mockResolvedValue({ accountId: 1, username: "traveler" }), "traveler"],
  [vi.fn().mockRejectedValue(new ApiError(500)), ""],
])("TitleScreen_AlreadySignedInWithoutACharacter_KnowsTheAccount", async (getAccount, account) => {
  const { onCreate } = renderTitle(
    { getMyCharacter: vi.fn().mockResolvedValue(null), getAccount },
    openTitle(true),
  )

  // 問不到的要等重送完
  await advance(FailureRetryMilliseconds)
  await advance(FailureRetryMilliseconds)
  await vi.waitFor(() =>
    expect(onCreate).toHaveBeenCalledWith(expect.objectContaining({ account })),
  )
})

// 建立角色要用的三個讀取也各自重送，成功的不重來
test("TitleScreen_AlreadySignedInWithoutACharacter_ResendsOnlyWhatFailed", async () => {
  const failingTwice = (value: unknown) =>
    vi
      .fn()
      .mockRejectedValueOnce(new TypeError("Failed to fetch"))
      .mockRejectedValueOnce(new ApiError(500))
      .mockResolvedValueOnce(value)
  const { api, onCreate } = renderTitle(
    {
      getMyCharacter: vi.fn().mockResolvedValue(null),
      getPublicJobs: failingTwice(makePublicJobs()),
      getAccount: failingTwice({ accountId: 1, username: "traveler" }),
    },
    openTitle(true),
  )

  await advance(FailureRetryMilliseconds)
  await advance(FailureRetryMilliseconds)
  await advance(WarmLightCoverMilliseconds)

  expect(onCreate).toHaveBeenCalledWith(expect.objectContaining({ account: "traveler" }))
  expect(api.getPublicJobs).toHaveBeenCalledTimes(3)
  expect(api.getAccount).toHaveBeenCalledTimes(3)
  expect(api.getCreationOptions).toHaveBeenCalledOnce()
  expect(api.getMyCharacter).toHaveBeenCalledOnce()
})

// 登入已經失效就不能建立角色：照讀取失敗處理
test("TitleScreen_AlreadySignedInButTheAccountIsUnauthorized_OpensTheSignInPanel", async () => {
  saveAccessToken("token")
  const { onCreate } = renderTitle(
    {
      getMyCharacter: vi.fn().mockResolvedValue(null),
      getAccount: vi.fn().mockRejectedValue(new ApiError(401)),
    },
    openTitle(true),
  )

  await vi.waitFor(() => expect(isShown(field("帳號"))).toBe(true))
  expect(readAccessToken()).toBeNull()
  await advance(WarmLightCoverMilliseconds)
  expect(onCreate).not.toHaveBeenCalled()
})

// 規格 The time away is settled before the welcome
test("TitleScreen_ALongAbsence_IsSettledBeforeTheWelcome", async () => {
  let finish: (settled: AdventureOfflineVo) => void = () => {}
  const catchUp = vi
    .fn()
    .mockResolvedValueOnce(behind)
    .mockReturnValueOnce(new Promise((resolve) => (finish = resolve)))
  renderTitle({ getMyCharacter: vi.fn().mockResolvedValue(character), catchUp }, openTitle(true))

  await vi.waitFor(() => expect(isSettlingAway()).toBe(true))
  expect(catchUp).toHaveBeenCalledTimes(2)
  expect(screen.getByRole("status", { name: "讀取中" })).toBeInTheDocument()
  expect(screen.queryByText("歡迎回來")).toBeNull()

  await act(async () => finish(awayReport))

  expect(isSettlingAway()).toBe(false)
  expect(screen.getByText("歡迎回來")).toBeInTheDocument()
})

// 規格 Nothing to settle
test("TitleScreen_NothingToSettle_NeverSaysSo", async () => {
  let finish: (settled: AdventureOfflineVo) => void = () => {}
  const catchUp = vi.fn(() => new Promise<AdventureOfflineVo>((resolve) => (finish = resolve)))
  renderTitle({ getMyCharacter: vi.fn().mockResolvedValue(character), catchUp }, openTitle(true))
  await vi.waitFor(() => expect(catchUp).toHaveBeenCalledOnce())
  expect(isSettlingAway()).toBe(false)

  await act(async () => finish(awayReport))

  expect(isSettlingAway()).toBe(false)
  expect(screen.getByText("歡迎回來")).toBeInTheDocument()
  expect(catchUp).toHaveBeenCalledOnce()
})

// 補算失敗照讀取失敗處理：登入後可以重試，重試再從頭讀
test("TitleScreen_SettlingTheTimeAwayFails_CanBeRetried", async () => {
  const user = setupUser()
  const catchUp = vi
    .fn()
    .mockResolvedValueOnce(behind)
    .mockRejectedValueOnce(new TypeError("Failed to fetch"))
    .mockResolvedValueOnce(awayReport)
  const { api } = renderTitle({ getMyCharacter: vi.fn().mockResolvedValue(character), catchUp })
  await signIn(user)

  await vi.waitFor(() => expect(error()).toHaveTextContent("讀取失敗"))
  expect(isSettlingAway()).toBe(false)
  await user.click(press("重試"))

  expect(await screen.findByText("歡迎回來")).toBeInTheDocument()
  expect(api.getMyCharacter).toHaveBeenCalledTimes(2)
  expect(catchUp).toHaveBeenCalledTimes(3)
})

test("TitleScreen_WithoutACharacter_SettlesNothing", async () => {
  const { api, onCreate } = renderTitle(
    { getMyCharacter: vi.fn().mockResolvedValue(null) },
    openTitle(true),
  )

  await vi.waitFor(() => expect(onCreate).toHaveBeenCalled())
  expect(api.catchUp).not.toHaveBeenCalled()
})
