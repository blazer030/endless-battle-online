import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { expect, test, vi } from "vitest"
import { DialogueBox } from "./DialogueBox"

test("DialogueBox_WithoutOptions_AdvancesOnceWhenTheBackgroundIsPressed", async () => {
  const onAdvance = vi.fn()
  const { container } = render(
    <DialogueBox name="葛雷" line="鐵砧空著呢。" onAdvance={onAdvance} />,
  )
  expect(screen.getByText("葛雷")).toBeInTheDocument()

  await userEvent.click(container.firstElementChild!)
  expect(onAdvance).toHaveBeenCalledTimes(1)

  // 對話框本身與右下的三角形也一樣，各算一次
  await userEvent.click(screen.getByText("鐵砧空著呢。"))
  await userEvent.click(screen.getByRole("button", { name: "繼續" }))
  expect(onAdvance).toHaveBeenCalledTimes(3)
})

test("DialogueBox_WithOptions_IgnoresTheBackgroundAndCallsTheChosenOption", async () => {
  const refine = vi.fn()
  const socket = vi.fn()
  const synthesize = vi.fn()
  const { container } = render(
    <DialogueBox
      name="葛雷"
      line="今天想做什麼？"
      options={[
        { label: "精鍊", onSelect: refine },
        { label: "鑲嵌", onSelect: socket },
        { label: "合成", onSelect: synthesize },
      ]}
    />,
  )

  await userEvent.click(container.firstElementChild!)
  await userEvent.click(screen.getByText("今天想做什麼？"))
  expect([refine, socket, synthesize].flatMap((action) => action.mock.calls)).toEqual([])
  expect(screen.queryByRole("button", { name: "繼續" })).toBeNull()

  await userEvent.click(screen.getByRole("button", { name: "鑲嵌" }))
  expect(socket).toHaveBeenCalledTimes(1)
  expect(refine).not.toHaveBeenCalled()
  expect(synthesize).not.toHaveBeenCalled()
})

test("DialogueBox_WithAFailure_ShowsItAboveTheLineAndShakes", () => {
  const { container } = render(
    <DialogueBox
      name="葛雷"
      result={{ kind: "failure", text: "精鍊失敗", serial: 1 }}
      line="唔，石頭碎了。"
      onAdvance={vi.fn()}
    />,
  )

  const result = screen.getByText("精鍊失敗")
  expect(result.closest("[data-result]")).toHaveAttribute("data-result", "failure")
  expect(
    result.compareDocumentPosition(screen.getByText("唔，石頭碎了。")) &
      Node.DOCUMENT_POSITION_FOLLOWING,
  ).toBeTruthy()
  expect(container.querySelector("[data-shaking]")).not.toBeNull()
})

test("DialogueBox_WithReducedMotion_ShowsTheFailureWithoutShaking", () => {
  vi.stubGlobal("matchMedia", () => ({ matches: true }))
  const { container } = render(
    <DialogueBox
      name="葛雷"
      result={{ kind: "failure", text: "精鍊失敗", serial: 1 }}
      line="唔，石頭碎了。"
      onAdvance={vi.fn()}
    />,
  )

  expect(screen.getByText("精鍊失敗")).toBeInTheDocument()
  expect(container.querySelector("[data-shaking]")).toBeNull()
  vi.unstubAllGlobals()
})

test("DialogueBox_WithASuccess_DoesNotShake", () => {
  const { container } = render(
    <DialogueBox
      name="葛雷"
      result={{ kind: "success", text: "精鍊成功", serial: 1 }}
      line="成了，拿好。"
      onAdvance={vi.fn()}
    />,
  )

  expect(screen.getByText("精鍊成功").closest("[data-result]")).toHaveAttribute(
    "data-result",
    "success",
  )
  expect(container.querySelector("[data-shaking]")).toBeNull()
})

// 換一次晃動，標記的值就換，CSS 動畫才會重新開始
test("DialogueBox_WithAnotherFailure_ShakesAgainButNotOnARerender", () => {
  const failed = (serial: number) => (
    <DialogueBox
      name="葛雷"
      result={{ kind: "failure", text: "精鍊失敗", serial }}
      line="唔，石頭碎了。"
      onAdvance={vi.fn()}
    />
  )
  const { container, rerender } = render(failed(1))
  const shake = () => container.querySelector("[data-shaking]")?.getAttribute("data-shaking")
  const first = shake()

  rerender(failed(1))
  expect(shake()).toBe(first)

  rerender(failed(3))
  expect(shake()).toBeDefined()
  expect(shake()).not.toBe(first)
})

test("DialogueBox_WithANote_ShowsItAfterTheResult", () => {
  const box = (note?: string) => (
    <DialogueBox
      name="葛雷"
      result={{ kind: "success", text: "精鍊成功", serial: 1, note }}
      line="成了！"
      onAdvance={vi.fn()}
    />
  )
  const { container, rerender } = render(box("第 2 次"))
  const result = () => container.querySelector("[data-result]")
  expect(result()).toHaveTextContent(/^精鍊成功\s*第 2 次$/)

  rerender(box())

  expect(result()).toHaveTextContent(/^精鍊成功$/)
})

// 規格 action-feedback「Loading and failures are announced」
test("DialogueBox_AnnouncesAFailureAsAnAlertAndOthersAsAStatus", () => {
  const box = (kind: "failure" | "success") => (
    <DialogueBox
      name="葛雷"
      result={{ kind, text: "結果", serial: 1 }}
      line="台詞"
      onAdvance={vi.fn()}
    />
  )
  const { rerender } = render(box("failure"))
  expect(screen.getByRole("alert")).toHaveTextContent("結果台詞")

  rerender(box("success"))

  expect(screen.queryByRole("alert")).toBeNull()
  expect(screen.getByRole("status")).toHaveTextContent("結果台詞")
})

// 規格 ui-kit「Dialogue subject line」
test("DialogueBox_WithASubject_NamesItAboveTheLine", () => {
  const options = [{ label: "取消", onSelect: vi.fn() }]
  const line = "床已經鋪好囉，\n要住下來嗎？"
  const { rerender } = render(
    <DialogueBox
      name="瑪莎"
      subject={{ name: "學徒閣樓", note: "經驗 ×1.10・8 小時" }}
      line={line}
      options={options}
    />,
  )
  expect(screen.getByRole("status").textContent).toBe(`學徒閣樓經驗 ×1.10・8 小時${line}`)

  rerender(<DialogueBox name="瑪莎" line={line} options={options} />)

  expect(screen.getByRole("status").textContent).toBe(line)
})

// 同一列的選項：放在同一個外框裡的按鈕
const optionRows = () => {
  const rows = new Map<Element | null, (string | null)[]>()
  for (const button of screen.getAllByRole("button")) {
    const shared = button.closest("[data-option-pair]") ?? button
    rows.set(shared, [...(rows.get(shared) ?? []), button.textContent])
  }
  return [...rows.values()]
}

test("DialogueBox_WithTwoMarkedOptions_LaysThemInOneRow", async () => {
  const equip = vi.fn()
  const sell = vi.fn()
  const cancel = vi.fn()
  render(
    <DialogueBox
      name="收尾者"
      line="我要換上這件嗎？"
      options={[
        { label: "裝備", kind: "primary", onSelect: equip },
        { label: "賣出", sharesRow: true, onSelect: sell },
        { label: "取消", sharesRow: true, onSelect: cancel },
      ]}
    />,
  )

  expect(optionRows()).toEqual([["裝備"], ["賣出", "取消"]])
  await userEvent.click(screen.getByRole("button", { name: "取消" }))
  expect(cancel).toHaveBeenCalledTimes(1)
  expect(equip).not.toHaveBeenCalled()
  expect(sell).not.toHaveBeenCalled()
})

test("DialogueBox_WithALoneMarkedOption_GivesItAWholeRow", () => {
  render(
    <DialogueBox
      name="收尾者"
      line="拿去勳章所，"
      options={[{ label: "取消", sharesRow: true, onSelect: vi.fn() }]}
    />,
  )

  expect(optionRows()).toEqual([["取消"]])
  expect(document.querySelector("[data-option-pair]")).toBeNull()
})

// 規格 ui-kit「A line nobody says」
test("DialogueBox_WithoutASpeaker_ShowsNoNamePlateButKeepsTheRest", async () => {
  const retry = vi.fn()
  const { container, rerender } = render(
    <DialogueBox
      result={{ kind: "failure", text: "讀取失敗", serial: 1 }}
      line="沒有回音……"
      options={[{ label: "重試", kind: "primary", onSelect: retry }]}
    />,
  )

  expect(container.querySelector("[data-name-plate]")).toBeNull()
  expect(screen.getByRole("alert")).toHaveTextContent("讀取失敗沒有回音……")
  await userEvent.click(screen.getByRole("button", { name: "重試" }))
  expect(retry).toHaveBeenCalledTimes(1)

  rerender(<DialogueBox name="葛雷" line="沒有回音……" onAdvance={vi.fn()} />)
  expect(container.querySelector("[data-name-plate]")).toHaveTextContent("葛雷")
})

// 規格 ui-kit「Pressing the background keeps the input」；輸入區跟選項一樣只能在裡面操作
test("DialogueBox_WithAnInputArea_KeepsTheFocusWhenTheBackgroundIsPressed", async () => {
  const accept = vi.fn()
  const { container } = render(
    <DialogueBox
      name="葛雷"
      line="要刻什麼名字？"
      input={
        <>
          <input aria-label="名字" />
          <button type="button" onClick={accept}>
            就這樣
          </button>
        </>
      }
    />,
  )
  const input = screen.getByRole("textbox", { name: "名字" })
  await userEvent.click(input)

  await userEvent.click(container.firstElementChild!)
  expect(input).toHaveFocus()
  await userEvent.click(screen.getByText("要刻什麼名字？"))
  expect(input).toHaveFocus()
  expect(screen.queryByRole("button", { name: "繼續" })).toBeNull()

  await userEvent.type(input, "斬鐵")
  expect(input).toHaveValue("斬鐵")
  await userEvent.click(screen.getByRole("button", { name: "就這樣" }))
  expect(accept).toHaveBeenCalledTimes(1)
})
