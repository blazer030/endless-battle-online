import { act, fireEvent, render, screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, beforeEach, expect, test, vi } from "vitest"
import { readAccessToken, saveAccessToken } from "../../api/authStorage"
import { ApiError } from "../../api/client"
import {
  ActionWaitDelaySeconds,
  DepartureArriveMilliseconds,
  DepartureDialogueMilliseconds,
  DepartureGuardMilliseconds,
  WarmLightCoverMilliseconds,
} from "../../motion/timings"
import { pressBack } from "../../test/deviceBack"
import { makeCharacter, makeCreationOptions, makePublicJobs } from "../../test/fixtures"
import { CreateScreen, type CreateApi } from "./CreateScreen"

beforeEach(() => vi.useFakeTimers({ shouldAdvanceTime: true }))
afterEach(() => {
  vi.useRealTimers()
  localStorage.clear()
})

type User = ReturnType<typeof userEvent.setup>
const setupUser = () => userEvent.setup({ advanceTimers: vi.advanceTimersByTime, delay: null })
const pending = () => new Promise<never>(() => {})
const advance = (milliseconds: number) =>
  act(async () => {
    await vi.advanceTimersByTimeAsync(milliseconds)
  })

const renderCreate = (api: Partial<CreateApi> = {}) => {
  const onCreated = vi.fn()
  const onLeave = vi.fn()
  const { container } = render(
    <CreateScreen
      api={{ createCharacter: vi.fn(pending), getMyCharacter: vi.fn(), ...api }}
      jobs={makePublicJobs()}
      options={makeCreationOptions()}
      onCreated={onCreated}
      onLeave={onLeave}
    />,
  )
  return { container, onCreated, onLeave }
}

const isShown = (element: Element) => element.closest("[inert]") === null
const press = (name: string) =>
  screen.getAllByRole("button", { name }).find((button) => isShown(button))!
const row = (name: RegExp) => within(card()).getByRole("button", { name })
const card = () => screen.getByRole("region", { name: "冒險者登記證" })
const nameInput = () => screen.getByRole("textbox", { name: "名字" })
const talk = () => document.querySelector(".kit-dialogue")!
const isTalking = () => isShown(talk())
const jobPanel = () => screen.getByRole("region", { name: "職業介紹" })

const enterName = async (user: User, name = "收尾者") => {
  await user.click(press("繼續"))
  await user.type(nameInput(), name)
  await user.click(press("就這樣"))
}

const answerThree = async (user: User) => {
  await enterName(user)
  await user.click(press("先生"))
  await user.click(press("中央大陸"))
}

const fillCard = async (user: User, job = "戰士") => {
  await answerThree(user)
  await user.click(press("繼續"))
  await user.click(screen.getByRole("tab", { name: job }))
  await user.click(press("就職"))
}

test("CreateScreen_AsksOneQuestionAtATime", async () => {
  const user = setupUser()
  renderCreate()
  expect(talk()).toHaveTextContent("初次見面！我是公會接待員莉瑟。")
  expect(screen.queryByRole("region", { name: "冒險者登記證" })).toBeNull()

  await user.click(press("繼續"))
  expect(talk()).toHaveTextContent("請問該怎麼稱呼您呢？")
  await user.type(nameInput(), "收尾者")
  expect(screen.getByText("3 / 12")).toBeInTheDocument()
  await user.click(press("就這樣"))

  expect(talk()).toHaveTextContent("收尾者，好名字！ 請問是先生還是小姐呢？")
  expect(row(/^名字 收尾者/)).toBeEnabled()
  expect(row(/^性別/)).toHaveAttribute("aria-current", "step")
  expect(row(/^性別/)).toBeDisabled()

  await user.click(press("小姐"))
  expect(row(/^性別 女/)).toBeEnabled()
  await user.click(press("魔法王國"))
  expect(talk()).toHaveTextContent("魔法王國來的？難怪氣質不太一樣。")

  await user.click(press("繼續"))
  expect(isShown(jobPanel())).toBe(true)
  expect(isTalking()).toBe(false)
})

// 規格「A short name is not accepted」
test("CreateScreen_AShortName_IsNotAccepted", async () => {
  const user = setupUser()
  renderCreate()
  await user.click(press("繼續"))
  expect(press("就這樣")).toBeDisabled()

  await user.type(nameInput(), "A{Enter}")

  expect(screen.getByText("2～12 個字")).toBeInTheDocument()
  expect(press("就這樣")).toBeDisabled()
  expect(row(/^名字$/)).toBeDisabled()

  await user.type(nameInput(), "B{Enter}")

  expect(row(/^名字 AB$/)).toBeInTheDocument()
})

test.each([{ isComposing: true }, { keyCode: 229 }])(
  "CreateScreen_EnterWhileComposing_DoesNotSendTheName (%o)",
  async (composing) => {
    renderCreate()
    await setupUser().click(press("繼續"))
    fireEvent.change(nameInput(), { target: { value: "收尾者" } })

    fireEvent.keyDown(nameInput(), { key: "Enter", ...composing })
    expect(nameInput()).toBeInTheDocument()

    fireEvent.keyDown(nameInput(), { key: "Enter" })
    expect(talk()).toHaveTextContent("好名字")
  },
)

// 規格「Going back to change the origin」
test("CreateScreen_ARowGoesBackToItsQuestion", async () => {
  const user = setupUser()
  renderCreate()
  await fillCard(user)

  await user.click(row(/^出身 中央大陸/))
  await user.click(press("魔法王國"))

  expect(row(/^出身 魔法王國/)).toBeInTheDocument()
  expect(press("出發")).toBeEnabled()

  await user.click(row(/^職業 戰士/))
  expect(isShown(jobPanel())).toBe(true)
  expect(within(jobPanel()).getByText("目前選的職業")).toBeInTheDocument()
})

// 規格「Stats of 戰士 at the confirmation」；莉瑟退場，換成自己的角色
test("CreateScreen_TheConfirmation_ShowsTheCharacterAndTheStats", async () => {
  const user = setupUser()
  const { container } = renderCreate()
  await fillCard(user)

  const stats = within(card()).getAllByRole("listitem")
  expect(stats.map(({ textContent }) => textContent)).toEqual([
    "HP350",
    "SP60",
    "力量15",
    "智力10",
    "敏捷10",
    "精神10",
  ])
  const hero = container.querySelector("[data-testid=creation-hero] img")!
  expect(hero).toHaveAttribute("data-asset", "portraits/job-6-male")
  expect(container.querySelector(".kit-portrait")).toBeNull()
  expect(card().querySelector("img")).toBeNull()
})

test("JobPanel_ShowsTheFirstTierJobs", async () => {
  const user = setupUser()
  renderCreate()
  await answerThree(user)
  await user.click(press("繼續"))

  const panel = within(jobPanel())
  expect(panel.getAllByRole("tab").map(({ textContent }) => textContent)).toEqual([
    "戰士",
    "術士",
    "盜賊",
    "樂手",
  ])
  expect(panel.getByText("近身前排，攻守兼備")).toBeInTheDocument()
  expect(within(panel.getByRole("region", { name: "起始能力" })).getByText("350")).toBeVisible()
  expect(within(panel.getByRole("region", { name: "每升一級" })).getByText("+40～60")).toBeVisible()
  // 規格「Bonuses of a job without any」
  expect(panel.getByRole("region", { name: "職業補正" })).toHaveTextContent("無")
  const skills = within(panel.getByRole("region", { name: "職業技能" })).getAllByRole("listitem")
  expect(skills[0]).toHaveTextContent("爆氣主動爆發體內的鬥氣")
  expect(skills[0]).not.toHaveTextContent("需要")
  expect(skills[1]).toHaveTextContent("防禦心得被動需要 爆氣 Lv3")
  expect(panel.queryByText("目前選的職業")).toBeNull()

  const before = panel.getByTestId("panel-body")
  await user.click(panel.getByRole("tab", { name: "術士" }))
  // 換分頁捲回最上面：內容整塊重建
  expect(panel.getByTestId("panel-body")).not.toBe(before)
  expect(panel.getByRole("img", { name: "術士" })).toHaveAttribute(
    "data-asset",
    "portraits/job-7-male",
  )
})

// 規格 Job introduction panel 的返回：不改登記證
test("JobPanel_GoingBack_LeavesTheCardAlone", async () => {
  const user = setupUser()
  renderCreate()
  await answerThree(user)
  await user.click(press("繼續"))

  await user.click(press("登記證"))
  expect(isShown(jobPanel())).toBe(false)
  expect(talk()).toHaveTextContent("為您介紹每一種職業吧")

  await user.click(press("繼續"))
  await user.click(press("就職"))
  await user.click(row(/^職業 戰士/))
  await user.click(screen.getByRole("tab", { name: "術士" }))
  expect(pressBack()).toBe("done")

  expect(row(/^職業 戰士/)).toBeInTheDocument()
  expect(press("出發")).toBeEnabled()
})

const depart = async (api: Partial<CreateApi>) => {
  const user = setupUser()
  const rendered = renderCreate(api)
  await fillCard(user)
  await user.click(press("出發"))
  return { user, ...rendered }
}

test("CreateScreen_WhileCreating_WaitsWithDotsAndSendsOnce", async () => {
  const createCharacter = vi.fn<CreateApi["createCharacter"]>(pending)
  await depart({ createCharacter })
  fireEvent.click(press("出發"))

  await advance(ActionWaitDelaySeconds * 1000)

  expect(screen.getByRole("status", { name: "等待中" })).toBeInTheDocument()
  expect(createCharacter).toHaveBeenCalledExactlyOnceWith({
    name: "收尾者",
    sex: 1,
    birth: 1,
    jobId: "job-6",
  })
  expect(pressBack()).toBe("blocked")
  expect(press("出發")).toBeEnabled()
})

// 等待層只擋點擊，鍵盤要另外擋
test("CreateScreen_WhileCreating_TheCardIgnoresTheKeyboard", async () => {
  const { user } = await depart({ createCharacter: vi.fn<CreateApi["createCharacter"]>(pending) })

  for (const name of [/^名字/, /^職業/]) {
    row(name).focus()
    await user.keyboard("{Enter}")
  }

  expect(press("出發")).toBeEnabled()
  expect(screen.queryByRole("textbox", { name: "名字" })).toBeNull()
  expect(isShown(jobPanel())).toBe(false)
})

// 規格「The departure ends on the closing line」
test("CreateScreen_Departing_EndsOnTheClosingLineThenEnters", async () => {
  const character = makeCharacter({ name: "收尾者" })
  const { user, container, onCreated } = await depart({
    createCharacter: vi.fn().mockResolvedValue(character),
  })
  expect(isTalking()).toBe(false)

  await advance(DepartureArriveMilliseconds)
  expect(container.querySelector(".title-town")).not.toBeNull()
  expect(isTalking()).toBe(false)

  await advance(DepartureDialogueMilliseconds)
  expect(isTalking()).toBe(true)
  expect(talk()).toHaveTextContent("登記完成")
  expect(talk()).toHaveTextContent("路上小心，收尾者！")
  expect(container.querySelector(".kit-portrait")).toBeNull()
  expect(screen.queryByRole("region", { name: "冒險者登記證" })).toBeNull()

  await advance(DepartureGuardMilliseconds)
  await user.click(press("繼續"))
  expect(onCreated).not.toHaveBeenCalled()
  await advance(WarmLightCoverMilliseconds)

  expect(onCreated).toHaveBeenCalledExactlyOnceWith(character)
})

// 規格 device-back-key「Before entering the game the back key may leave」：過場整段交給瀏覽器
test("CreateScreen_BackDuringTheDeparture_IsLeftToTheBrowser", async () => {
  const { user, onCreated } = await depart({
    createCharacter: vi.fn().mockResolvedValue(makeCharacter({ name: "收尾者" })),
  })
  // 等角色建立回應套用、過場開始後，再測試過場中的返回鍵。
  await screen.findByTestId("departure")
  expect(pressBack()).toBe("none")
  await advance(DepartureArriveMilliseconds)
  expect(pressBack()).toBe("none")

  await advance(DepartureDialogueMilliseconds + DepartureGuardMilliseconds)
  expect(isTalking()).toBe(true)
  expect(pressBack()).toBe("none")
  await advance(WarmLightCoverMilliseconds)
  expect(onCreated).not.toHaveBeenCalled()

  await user.click(press("繼續"))
  expect(pressBack()).toBe("none")
})

// 規格「An early tap does not enter the town」
test("CreateScreen_AnEarlyTap_DoesNotEnterTheTown", async () => {
  const { user, onCreated } = await depart({
    createCharacter: vi.fn().mockResolvedValue(makeCharacter({ name: "收尾者" })),
  })

  await user.click(await screen.findByTestId("departure"))
  expect(talk()).toHaveTextContent("登記完成")
  expect(isTalking()).toBe(true)

  await advance(500)
  await user.click(press("繼續"))
  await advance(WarmLightCoverMilliseconds)
  expect(onCreated).not.toHaveBeenCalled()

  await user.click(press("繼續"))
  await advance(WarmLightCoverMilliseconds)
  expect(onCreated).toHaveBeenCalledOnce()
})

// 對話框快出來時才點：1.5 秒從這一下算起
test("CreateScreen_ATapJustBeforeTheClosingLine_DoesNotEnterTheTown", async () => {
  const { user, onCreated } = await depart({
    createCharacter: vi.fn().mockResolvedValue(makeCharacter({ name: "收尾者" })),
  })
  await advance(DepartureArriveMilliseconds)
  await advance(DepartureDialogueMilliseconds - 100)

  await user.click(screen.getByTestId("departure"))
  expect(isTalking()).toBe(true)
  await advance(DepartureGuardMilliseconds - 100)
  await user.click(press("繼續"))
  await advance(WarmLightCoverMilliseconds)
  expect(onCreated).not.toHaveBeenCalled()

  await user.click(press("繼續"))
  await advance(WarmLightCoverMilliseconds)
  expect(onCreated).toHaveBeenCalledOnce()
})

// 規格「Account already has a character」
test("CreateScreen_AccountAlreadyHasACharacter_DepartsWithIt", async () => {
  const existing = makeCharacter({ name: "老朋友" })
  await depart({
    createCharacter: vi.fn().mockRejectedValue(new ApiError(409, ["ACCOUNT_HAS_CHARACTER"])),
    getMyCharacter: vi.fn().mockResolvedValue(existing),
  })

  await advance(DepartureArriveMilliseconds)
  await advance(DepartureDialogueMilliseconds)

  expect(talk()).toHaveTextContent("路上小心，老朋友！")
})

// 規格「Name taken」
test("CreateScreen_NameTaken_AsksForAnotherName", async () => {
  await depart({
    createCharacter: vi.fn().mockRejectedValue(new ApiError(409, ["CHARACTER_NAME_TAKEN"])),
  })

  expect(await screen.findByText("已被使用")).toBeInTheDocument()
  expect(nameInput()).toHaveValue("收尾者")
  expect(press("就這樣")).toBeDisabled()
  expect(talk()).toHaveTextContent("名字已被使用")
  expect(row(/^職業 戰士/)).toBeInTheDocument()
})

test("CreateScreen_NameTaken_StaysRefusedAfterChangingTheSex", async () => {
  const { user } = await depart({
    createCharacter: vi.fn().mockRejectedValue(new ApiError(409, ["CHARACTER_NAME_TAKEN"])),
  })
  await screen.findByText("已被使用")

  await user.click(row(/^性別/))
  await user.click(press("小姐"))

  expect(nameInput()).toHaveValue("收尾者")
  expect(screen.getByText("已被使用")).toBeInTheDocument()
  expect(press("就這樣")).toBeDisabled()
})

// 規格「Another conflict speaks its reason」「Network failure keeps the answers」；
// 說已經有角色卻讀不到那個角色，也當成沒有回應
test.each<[string, unknown, string, string]>([
  [
    "conflict",
    new ApiError(409, ["CONCURRENT_UPDATE"]),
    "登記失敗",
    "資料正被其他請求使用，請重試",
  ],
  ["network", new TypeError("Failed to fetch"), "連線失敗", "咦，登記簿那邊沒有回應……"],
  ["unreadable", new ApiError(409, ["ACCOUNT_HAS_CHARACTER"]), "連線失敗", "再試一次好嗎？"],
])("CreateScreen_Failure_KeepsTheAnswers (%s)", async (_, failure, heading, line) => {
  await depart({
    createCharacter: vi.fn().mockRejectedValue(failure),
    getMyCharacter: vi.fn().mockRejectedValue(new TypeError("Failed to fetch")),
  })

  await vi.waitFor(() => expect(talk()).toHaveTextContent(heading))
  expect(talk()).toHaveTextContent(line)
  expect(row(/^名字 收尾者/)).toBeInTheDocument()
  expect(press("出發")).toBeEnabled()
})

// 規格「Leaving at the greeting does not ask」
test.each<[string, (user: User) => Promise<unknown>]>([
  ["button", (user) => user.click(press("標題"))],
  ["device back", async () => pressBack()],
])("CreateScreen_AtTheGreeting_LeavesAtOnce (%s)", async (_, goBack) => {
  saveAccessToken("token")
  const { onLeave } = renderCreate()

  await goBack(setupUser())

  expect(onLeave).toHaveBeenCalledOnce()
  expect(readAccessToken()).toBeNull()
})

// 規格「Leaving signs out」；繼續填寫、裝置的返回鍵都回到原來那一題
test("CreateScreen_AfterTheGreeting_AsksBeforeLeaving", async () => {
  saveAccessToken("token")
  const user = setupUser()
  const { onLeave } = renderCreate()
  await enterName(user)

  await user.click(press("標題"))
  expect(talk()).toHaveTextContent("確定現在就要離開嗎？")
  await user.click(press("繼續填寫"))
  expect(press("先生")).toBeInTheDocument()

  expect(pressBack()).toBe("done")
  expect(talk()).toHaveTextContent("確定現在就要離開嗎？")
  expect(pressBack()).toBe("done")
  expect(press("先生")).toBeInTheDocument()

  await user.click(press("標題"))
  await user.click(press("先離開"))
  expect(onLeave).toHaveBeenCalledOnce()
  expect(readAccessToken()).toBeNull()
})
