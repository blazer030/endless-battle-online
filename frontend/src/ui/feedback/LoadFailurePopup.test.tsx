import { act, fireEvent, render, screen, within } from "@testing-library/react"
import { afterEach, beforeEach, expect, test, vi } from "vitest"
import { LoadFailurePopup } from "./LoadFailurePopup"

const advance = (milliseconds: number) =>
  act(async () => {
    await vi.advanceTimersByTimeAsync(milliseconds)
  })

beforeEach(() => {
  vi.useFakeTimers()
})

afterEach(() => {
  vi.useRealTimers()
})

// 規格 action-feedback「Shared load failure popup」：整頁讀取失敗是左「回城鎮」、右「再試一次」，淡出後才交給呼叫端
test("shows 讀取失敗 with retry and the town button", async () => {
  const onRetry = vi.fn()
  const onLeave = vi.fn()
  render(<LoadFailurePopup leave="town" onRetry={onRetry} onLeave={onLeave} />)

  const dialog = screen.getByRole("alertdialog", { name: "讀取失敗" })
  expect(within(dialog).getByText("讀取失敗")).toBeInTheDocument()
  expect(
    within(dialog)
      .getAllByRole("button")
      .map((button) => button.textContent),
  ).toEqual(["回城鎮", "再試一次"])

  fireEvent.click(within(dialog).getByRole("button", { name: "再試一次" }))
  await advance(149)
  expect(onRetry).not.toHaveBeenCalled()
  await advance(1)
  expect(onRetry).toHaveBeenCalledTimes(1)
  expect(onLeave).not.toHaveBeenCalled()
})

test("回城鎮 calls the leave handler", async () => {
  const onRetry = vi.fn()
  const onLeave = vi.fn()
  render(<LoadFailurePopup leave="town" onRetry={onRetry} onLeave={onLeave} />)

  fireEvent.click(screen.getByRole("button", { name: "回城鎮" }))
  await advance(150)

  expect(onLeave).toHaveBeenCalledTimes(1)
  expect(onRetry).not.toHaveBeenCalled()
})

// 離開後呼叫端還沒卸下彈窗（畫面正在收回）：停在關閉中的樣子，不重新出現
test("stays closed after leaving while the caller keeps it", async () => {
  render(<LoadFailurePopup leave="town" onRetry={vi.fn()} onLeave={vi.fn()} />)

  fireEvent.click(screen.getByRole("button", { name: "回城鎮" }))
  await advance(1000)

  expect(screen.getByRole("alertdialog", { name: "讀取失敗" })).toHaveClass("popup--closing")
})

// 頁內的局部讀取失敗：左鈕是「關閉」
test("shows 關閉 for a part of a screen", async () => {
  const onLeave = vi.fn()
  render(<LoadFailurePopup leave="close" onRetry={vi.fn()} onLeave={onLeave} />)

  const dialog = screen.getByRole("alertdialog", { name: "讀取失敗" })
  expect(
    within(dialog)
      .getAllByRole("button")
      .map((button) => button.textContent),
  ).toEqual(["關閉", "再試一次"])
  fireEvent.click(within(dialog).getByRole("button", { name: "關閉" }))
  await advance(150)

  expect(onLeave).toHaveBeenCalledTimes(1)
})

// 點遮罩不關：關掉後畫面停在讀取中又沒有重試鈕
test("pressing outside does nothing", async () => {
  const onRetry = vi.fn()
  const onLeave = vi.fn()
  const { container } = render(
    <LoadFailurePopup leave="town" onRetry={onRetry} onLeave={onLeave} />,
  )

  const scrim = container.querySelector(".popup-scrim")
  expect(scrim).not.toBeNull()
  fireEvent.click(scrim as Element)
  await advance(1000)

  expect(screen.getByRole("alertdialog", { name: "讀取失敗" })).not.toHaveClass("popup--closing")
  expect(onRetry).not.toHaveBeenCalled()
  expect(onLeave).not.toHaveBeenCalled()
})

// 規格 action-feedback「Loading and failures are announced」：讀取失敗只由彈窗宣告，裡面沒有另一個 alert
test("a load failure is announced only by the popup", () => {
  render(<LoadFailurePopup leave="town" onRetry={vi.fn()} onLeave={vi.fn()} />)

  expect(screen.getAllByRole("alertdialog")).toHaveLength(1)
  expect(screen.getByRole("alertdialog")).toHaveAccessibleName("讀取失敗")
  expect(screen.queryByRole("alert")).not.toBeInTheDocument()
})

// 重試當下又失敗、呼叫端沒卸下彈窗：彈窗回到可以再按的樣子，再按一次仍交給呼叫端
test("stays usable when the caller keeps it after a retry", async () => {
  const onRetry = vi.fn()
  render(<LoadFailurePopup leave="town" onRetry={onRetry} onLeave={vi.fn()} />)

  fireEvent.click(screen.getByRole("button", { name: "再試一次" }))
  await advance(150)
  expect(screen.getByRole("alertdialog", { name: "讀取失敗" })).not.toHaveClass("popup--closing")
  fireEvent.click(screen.getByRole("button", { name: "再試一次" }))
  await advance(150)

  expect(onRetry).toHaveBeenCalledTimes(2)
})

// 淡出途中再按另一顆鈕不算：第一次選的生效
test("ignores the other button while fading out", async () => {
  const onRetry = vi.fn()
  const onLeave = vi.fn()
  render(<LoadFailurePopup leave="town" onRetry={onRetry} onLeave={onLeave} />)

  fireEvent.click(screen.getByRole("button", { name: "回城鎮" }))
  await advance(50)
  fireEvent.click(screen.getByRole("button", { name: "再試一次" }))
  await advance(150)

  expect(onLeave).toHaveBeenCalledTimes(1)
  expect(onRetry).not.toHaveBeenCalled()
})
