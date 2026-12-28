import { render, screen, within } from "@testing-library/react"
import { expect, test, vi } from "vitest"
import { makeCreationOptions, makePublicJobs } from "../../test/fixtures"
import { user } from "../../test/user"
import { CreateScreen } from "./CreateScreen"
import { pressBack } from "../../test/deviceBack"

const renderCreate = () =>
  render(
    <CreateScreen
      api={{ createCharacter: vi.fn(), getMyCharacter: vi.fn() }}
      jobs={makePublicJobs()}
      options={makeCreationOptions()}
      account="newbie"
      onCreated={vi.fn()}
      onLeave={vi.fn()}
    />,
  )

const row = (label: string) => screen.getByRole("button", { name: new RegExp(`^${label}`) })
const answer = () => screen.getByRole("dialog", { name: "回答" })
const lise = () => screen.getByTestId("lise-line")

const fillAllRows = async () => {
  await user.click(row("名字"))
  await user.type(within(answer()).getByRole("textbox", { name: "名字" }), "艾倫")
  await user.click(within(answer()).getByRole("button", { name: "就這樣" }))
  await user.click(row("性別"))
  await user.click(within(answer()).getByRole("button", { name: "先生" }))
  await user.click(row("出身"))
  await user.click(within(answer()).getByRole("button", { name: "魔法王國" }))
  await user.click(row("職業"))
  await user.click(screen.getByRole("tab", { name: "術士" }))
  await user.click(screen.getByRole("button", { name: "就職" }))
}

test("CreateScreen_GreetsWithAnEmptyCard", () => {
  renderCreate()

  expect(lise()).toHaveTextContent("初次見面！我是公會接待員莉瑟。請填寫這張登記證吧。")
  expect(screen.queryByRole("dialog", { name: "回答" })).not.toBeInTheDocument()
  expect(screen.getByRole("button", { name: "出發" })).toBeDisabled()
})

test("CreateScreen_OpensAnswerForTappedRow", async () => {
  renderCreate()

  await user.click(row("性別"))

  expect(lise()).toHaveTextContent("請問是先生還是小姐呢？")
  expect(within(answer()).getByRole("button", { name: "先生" })).toBeInTheDocument()
  expect(within(answer()).getByRole("button", { name: "小姐" })).toBeInTheDocument()

  await user.click(row("性別"))

  expect(screen.queryByRole("dialog", { name: "回答" })).not.toBeInTheDocument()
})

test("CreateScreen_ClosesAnswerOnDimTap", async () => {
  const { container } = renderCreate()
  await user.click(row("出身"))

  await user.click(container.querySelector<HTMLElement>(".create-dim")!)

  expect(screen.queryByRole("dialog", { name: "回答" })).not.toBeInTheDocument()
  expect(row("出身")).toHaveAccessibleName("出身")
})

test("CreateScreen_RejectsAShortName", async () => {
  renderCreate()
  await user.click(row("名字"))

  await user.type(within(answer()).getByRole("textbox", { name: "名字" }), "艾{Enter}")

  expect(lise()).toHaveTextContent("名字要 2～12 個字喔。")
  expect(row("名字")).toHaveAccessibleName("名字")
})

// 規格「Fill the registry card at the guild counter」：登記證是名字、性別、出身、職業、能力五列，沒有屬性
test("CreateScreen_CardHasNoElementRow", () => {
  renderCreate()

  for (const label of ["名字", "性別", "出身", "職業"]) {
    expect(row(label)).toBeInTheDocument()
  }
  expect(screen.queryByRole("button", { name: /^屬性/ })).not.toBeInTheDocument()
  expect(screen.queryByText("屬性")).not.toBeInTheDocument()
})

const statsRow = () => screen.getByRole("group", { name: "能力" })
const statCell = (label: string) => within(statsRow()).getByText(label).parentElement!

// 規格「Ready to depart」：名字、性別、出身、職業四列填完就能出發，能力列不用填
test("CreateScreen_ReadyToDepartWhenTheFourRowsAreFilled", async () => {
  renderCreate()

  await fillAllRows()

  expect(screen.getByRole("button", { name: "出發" })).toBeEnabled()
  expect(lise()).toHaveTextContent("都寫好了，艾倫！準備好就出發吧。")
})

// 規格「Choosing a job fills the stats」：術士四項 10、智力 15 標紅，HP、SP 是術士的起始值
test("CreateScreen_ChoosingAJobFillsTheStats", async () => {
  renderCreate()
  expect(statsRow()).toHaveTextContent(/^能力力量智力敏捷精神$/)
  expect(screen.getByLabelText("HP 與 SP 上限")).toHaveTextContent(/^HPSP$/)

  await user.click(row("職業"))
  await user.click(screen.getByRole("tab", { name: "術士" }))
  await user.click(screen.getByRole("button", { name: "就職" }))

  expect(["力量", "智力", "敏捷", "精神"].map((label) => statCell(label).textContent)).toEqual([
    "力量10",
    "智力15",
    "敏捷10",
    "精神10",
  ])
  expect(statCell("智力")).toHaveClass("create-stat--main")
  expect(statCell("力量")).not.toHaveClass("create-stat--main")
  expect(screen.getByLabelText("HP 與 SP 上限")).toHaveTextContent("HP250SP120")
  expect(lise()).toHaveTextContent("那就寫上「術士」囉。智力先幫您多記一些！")
})

// 規格「The stats row cannot be opened」
test("CreateScreen_StatsRowCannotBeOpened", async () => {
  renderCreate()
  await user.click(row("性別"))
  await user.click(within(answer()).getByRole("button", { name: "先生" }))
  const before = lise().textContent

  await user.click(within(statsRow()).getByText("力量"))

  expect(screen.queryByRole("button", { name: /^能力/ })).not.toBeInTheDocument()
  expect(screen.queryByRole("dialog", { name: "回答" })).not.toBeInTheDocument()
  expect(lise().textContent).toBe(before)
})

// 規格 device-back-key「A paper on the character creation screen」，職業介紹冊也一樣
test.each(["名字", "職業"])("CreateScreen_DeviceBackAt%s_ClosesIt", async (label) => {
  renderCreate()
  const question = lise().textContent
  await user.click(row(label))
  expect(lise().textContent).not.toBe(question)

  pressBack()

  expect(lise().textContent).toBe(question)
  expect(screen.queryByRole("dialog", { name: "回答" })).not.toBeInTheDocument()
  expect(screen.queryByRole("button", { name: "就職" })).not.toBeInTheDocument()
})

test("CreateScreen_DeviceBackWithNothingOpen_AsksWhetherToLeave", async () => {
  renderCreate()

  pressBack()

  expect(within(answer()).getByRole("button", { name: "先離開" })).toBeInTheDocument()
})
